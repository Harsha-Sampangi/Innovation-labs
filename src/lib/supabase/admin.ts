import { createClient } from '@supabase/supabase-js';

import { Database } from '@/types/database';

// WARNING: This client bypasses Row Level Security (RLS).
// NEVER expose this client to the browser or use it in client components.
// Only use it in secure server environments (server actions, route handlers).

export function createAdminClient(): import('@supabase/supabase-js').SupabaseClient<Database> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL is not set.');
  }
  
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY is not set. Admin client requires this to bypass RLS.');
  }

  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
