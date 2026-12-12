-- Enable RLS on every table that holds user-scoped or paid content.
-- Without this, the public anon key exposed in the frontend could read everything.

alter table universities enable row level security;
alter table courses enable row level security;
alter table lectures enable row level security;
alter table questions enable row level security;
alter table activation_codes enable row level security;
alter table user_access enable row level security;

-- Universities & courses: metadata only, fine to expose publicly for browsing.
create policy "universities are publicly readable"
  on universities for select
  using (true);

create policy "courses are publicly readable"
  on courses for select
  using (true);

-- Lectures: titles are public (for the dashboard/demo listing), but the
-- *questions* table below is what actually gates the content.
create policy "lectures are publicly readable"
  on lectures for select
  using (true);

-- Questions: this is the sensitive table.
-- A row is visible only if either:
--   (a) its lecture is flagged as a public demo lecture, or
--   (b) the signed-in user has redeemed access to the parent course.
-- NOTE: even with this policy, the app still calls get_lecture_questions()
-- (see 03_functions.sql) to enforce the "first 20%" cut for demo users,
-- because RLS alone can show/hide whole rows but can't easily say
-- "only the first N rows per lecture" — that logic lives server-side in SQL,
-- never trust a client to only request a slice.
create policy "questions visible to entitled users or public demo lectures"
  on questions for select
  using (
    exists (
      select 1 from lectures l
      where l.id = questions.lecture_id
        and l.is_public_demo = true
    )
    or
    exists (
      select 1
      from lectures l
      join user_access ua on ua.course_id = l.course_id
      where l.id = questions.lecture_id
        and ua.user_id = auth.uid()
    )
  );

-- Activation codes: never readable directly by clients. All validation and
-- redemption happens through SECURITY DEFINER functions (see 03_functions.sql)
-- so a user can't list or brute-force codes via the REST API.
create policy "activation codes are never directly selectable"
  on activation_codes for select
  using (false);

-- user_access: a user can see only their own access rows.
create policy "users see their own access rows"
  on user_access for select
  using (user_id = auth.uid());

-- Nobody inserts/updates user_access directly from the client; it's only
-- ever written by redeem_activation_code(), which runs with elevated rights.
create policy "no direct inserts into user_access"
  on user_access for insert
  with check (false);
