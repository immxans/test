import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * Service-role client for server-side writes that bypass RLS
 * (used by the Stripe webhook to update subscription rows).
 * Never import this from client code.
 */
export function createAdminClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
