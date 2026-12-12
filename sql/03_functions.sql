-- These functions run as SECURITY DEFINER: they execute with the
-- permissions of the function owner (not the calling user), which is what
-- lets them read the otherwise-locked activation_codes table and write to
-- user_access, while RLS still protects those tables from direct access.

-- 1. Check whether a code is valid, without exposing which course it maps to
--    or leaking anything else about the activation_codes table.
create or replace function check_activation_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row activation_codes%rowtype;
begin
  select * into v_row from activation_codes where code = p_code;

  if not found then
    return jsonb_build_object('valid', false, 'reason', 'not_found');
  end if;

  if v_row.expires_at is not null and v_row.expires_at < now() then
    return jsonb_build_object('valid', false, 'reason', 'expired');
  end if;

  if v_row.redemptions_used >= v_row.max_redemptions then
    return jsonb_build_object('valid', false, 'reason', 'exhausted');
  end if;

  return jsonb_build_object('valid', true);
end;
$$;

-- 2. Redeem a code for the currently authenticated user: grants access and
--    increments the usage counter atomically.
create or replace function redeem_activation_code(p_code text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_row activation_codes%rowtype;
begin
  if auth.uid() is null then
    return jsonb_build_object('ok', false, 'reason', 'not_authenticated');
  end if;

  select * into v_row from activation_codes where code = p_code for update;

  if not found
     or (v_row.expires_at is not null and v_row.expires_at < now())
     or v_row.redemptions_used >= v_row.max_redemptions then
    return jsonb_build_object('ok', false, 'reason', 'invalid_code');
  end if;

  insert into user_access (user_id, course_id, granted_via)
  values (auth.uid(), v_row.course_id, 'code')
  on conflict (user_id, course_id) do nothing;

  update activation_codes
    set redemptions_used = redemptions_used + 1
    where id = v_row.id;

  return jsonb_build_object('ok', true, 'course_id', v_row.course_id);
end;
$$;

-- 3. Fetch questions for a lecture, enforcing the "first 20% for demo users"
--    rule server-side. This is the function the frontend actually calls —
--    it never queries the `questions` table directly for this purpose.
create or replace function get_lecture_questions(p_lecture_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_has_access boolean;
  v_is_public_demo boolean;
  v_total int;
  v_limit int;
  v_questions jsonb;
begin
  select l.is_public_demo into v_is_public_demo
  from lectures l where l.id = p_lecture_id;

  if v_is_public_demo is null then
    return jsonb_build_object('error', 'lecture_not_found');
  end if;

  select exists (
    select 1 from lectures l
    join user_access ua on ua.course_id = l.course_id
    where l.id = p_lecture_id and ua.user_id = auth.uid()
  ) into v_has_access;

  select count(*) into v_total from questions where lecture_id = p_lecture_id;

  if v_has_access then
    v_limit := v_total;
  else
    -- First 20%, at least 1 question so an empty lecture doesn't divide oddly.
    v_limit := greatest(1, ceil(v_total * 0.2)::int);
  end if;

  select coalesce(jsonb_agg(to_jsonb(q) order by q.position), '[]'::jsonb)
  into v_questions
  from (
    select id, prompt_ar, prompt_en, choices, answer, position
    from questions
    where lecture_id = p_lecture_id
    order by position
    limit v_limit
  ) q;

  return jsonb_build_object(
    'questions', v_questions,
    'total_count', v_total,
    'is_demo', not v_has_access
  );
end;
$$;

-- Lock down who can even call these — authenticated and anon both need
-- execute rights since check_activation_code/get_lecture_questions run
-- pre-login and for the public demo too.
grant execute on function check_activation_code(text) to anon, authenticated;
grant execute on function redeem_activation_code(text) to authenticated;
grant execute on function get_lecture_questions(uuid) to anon, authenticated;
