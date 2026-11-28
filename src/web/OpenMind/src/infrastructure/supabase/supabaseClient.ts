import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL ?? 'https://sxiooanldoifxvdjddsy.supabase.co'
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? 'sb_publishable_g1_BUZ22uYcfLiXlM0PTGA_UDaODBi6'

export const supabase = createClient(url, publishableKey, {
  auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true },
})
