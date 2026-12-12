# HakiQ Clone — starter

A bilingual (AR/EN), lecture-anchored question-bank app: activation-code
onboarding, a limited public demo, and per-course access control, built on
Next.js (App Router) + Supabase.

This is a working **scaffold**, not a finished product — enough structure and
real security patterns to build on, trimmed down from a full production app.

## Stack

- **Next.js 14** (App Router), plain JS, Tailwind for styling
- **Supabase**: Postgres + Auth + Row Level Security
- Arabic/English toggle with RTL support (`lib/i18n.js`)

## Setup

1. Create a free project at [supabase.com](https://supabase.com).
2. In the SQL editor, run the files in `sql/` **in order**:
   - `01_schema.sql` — tables
   - `02_rls_policies.sql` — row-level security
   - `03_functions.sql` — the functions the app actually calls
   - `04_seed.sql` — sample data (optional, for local testing)
3. Copy `.env.local.example` to `.env.local` and fill in your project URL and
   **anon** public key (Project Settings → API). Never put the `service_role`
   key in this file or in any client-side code.
4. Install and run:
   ```bash
   npm install
   npm run dev
   ```
5. Visit `http://localhost:3000`. Try the seeded code `DEMO-1234` after
   creating an account, or visit `/demo` without logging in.

## How the security model works

The reference site exposes a Supabase `anon` key in its HTML — that's normal
and expected, **but only if your RLS policies and functions are solid**,
since that key is the only thing standing between the public and your
database. This scaffold follows a few rules worth keeping if you extend it:

- **RLS is on for every table** (`02_rls_policies.sql`). Nothing is
  readable/writable by default; each table gets an explicit policy.
- **`activation_codes` is never directly queryable.** The policy returns
  `false` for all selects. Codes are checked and redeemed only through
  `SECURITY DEFINER` functions, so a client can never list, enumerate, or
  brute-force codes through the REST API.
- **The "first 20% of questions" rule lives in SQL, not in the frontend.**
  `get_lecture_questions()` decides server-side how many rows to return.
  A naive implementation that fetches all questions and slices them in
  JavaScript would leak the full answer set to anyone who opens devtools —
  this scaffold never does that.
- **`user_access` rows are only ever written by `redeem_activation_code()`**,
  which runs as the function owner and uses `auth.uid()` internally — a user
  can't insert a row granting themselves access to a course they didn't pay
  for.

## Suggested next steps

- Rate-limit `check_activation_code` / `redeem_activation_code` (e.g. with
  Supabase Edge Functions + a request log table) so codes can't be brute-forced.
- Generate codes as random, non-sequential strings (e.g. `gen_random_uuid()`
  truncated, or a dedicated nanoid) rather than anything guessable.
- Add an admin area (a separate, role-gated set of pages) for issuing codes
  and uploading questions in bulk, rather than inserting SQL by hand.
- Add real app icons to `public/manifest.json` and an `apple-touch-icon` for
  a proper "Add to Home Screen" experience.

## Project structure

```
app/
  login/page.js                        activation code -> signup/login
  demo/page.js                         public, unauthenticated preview
  dashboard/page.js                    list of unlocked courses/lectures
  course/[courseId]/lecture/[lectureId]/page.js   question view (demo-limited)
lib/
  i18n.js                              AR/EN dictionary + context
  supabaseClient.js                    browser client
  supabaseServer.js                    server-component client
middleware.js                          protects /dashboard and /course
sql/
  01_schema.sql
  02_rls_policies.sql
  03_functions.sql
  04_seed.sql
```
