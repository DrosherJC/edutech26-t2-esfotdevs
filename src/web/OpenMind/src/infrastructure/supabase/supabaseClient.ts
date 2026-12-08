import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL ?? 'https://lybkdowevuaibdtgmpca.supabase.co'
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? 'sb_publishable_BW37Kq9-8okRwj3WDa1wlA_01iFwMtA'

export const supabase = createClient(url, publishableKey, {
  auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true },
})
