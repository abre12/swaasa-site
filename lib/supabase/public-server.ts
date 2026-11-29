import { createClient } from '@supabase/supabase-js'

/** Anonymous, cookie-free client for published content on public pages. */
export const supaPublicServer = () => createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } },
)
