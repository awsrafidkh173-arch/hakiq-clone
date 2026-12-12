-- HakiQ-style schema
-- Run this in the Supabase SQL editor, then 02_rls_policies.sql, then 03_functions.sql.

create extension if not exists "pgcrypto";

create table universities (
  id uuid primary key default gen_random_uuid(),
  name_ar text not null,
  name_en text not null,
  created_at timestamptz not null default now()
);

create table courses (
  id uuid primary key default gen_random_uuid(),
  university_id uuid references universities(id) on delete cascade,
  name_ar text not null,
  name_en text not null,
  created_at timestamptz not null default now()
);

create table lectures (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references courses(id) on delete cascade,
  title_ar text not null,
  title_en text not null,
  is_public_demo boolean not null default false,
  created_at timestamptz not null default now()
);

create table questions (
  id uuid primary key default gen_random_uuid(),
  lecture_id uuid not null references lectures(id) on delete cascade,
  prompt_ar text not null,
  prompt_en text,
  choices jsonb not null,          -- e.g. ["A", "B", "C", "D"]
  answer text not null,
  position int not null default 0, -- stable ordering, used for the 20% demo cut
  created_at timestamptz not null default now()
);

-- A convenience view so the dashboard can show a question count per lecture.
create view lecture_question_counts as
  select lecture_id, count(*) as question_count
  from questions
  group by lecture_id;

create table activation_codes (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  course_id uuid not null references courses(id) on delete cascade,
  max_redemptions int not null default 1,
  redemptions_used int not null default 0,
  expires_at timestamptz,
  created_at timestamptz not null default now()
);

create table user_access (
  user_id uuid not null references auth.users(id) on delete cascade,
  course_id uuid not null references courses(id) on delete cascade,
  granted_via text not null default 'code', -- 'code' | 'admin' | 'trial'
  granted_at timestamptz not null default now(),
  primary key (user_id, course_id)
);

create index on questions (lecture_id, position);
create index on activation_codes (code);
create index on user_access (user_id);
