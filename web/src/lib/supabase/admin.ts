import { createClient } from '@supabase/supabase-js';

/**
 * Admin Supabase client using the service role key.
 * IMPORTANT: This client bypasses Row Level Security.
 * Only use in server-side API routes and webhook handlers.
 * NEVER expose to the client or import in Client Components.
 */
export function createAdminSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url) throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL');
  if (!serviceRoleKey) throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY');

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
