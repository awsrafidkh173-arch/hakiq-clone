import { createBrowserClient } from "@supabase/ssr";

// These two values are safe to expose publicly: the anon key only works
// through the Row Level Security policies defined in sql/rls_policies.sql.
// Never put your service_role key in client-side code.
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}
