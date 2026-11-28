import type { AuthRepository } from '@domain/repositories/AuthRepository'
import { supabase } from '@infrastructure/supabase/supabaseClient'

export class SupabaseAuthRepository implements AuthRepository {
  async sendAccessLink(email: string, redirectTo: string): Promise<void> {
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } })
    if (error) throw new Error(error.message)
  }

  async signInWithGoogle(redirectTo: string): Promise<void> {
    const { error } = await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } })
    if (error) throw new Error(error.message)
  }

  async getSessionEmail(): Promise<string | null> {
    const { data } = await supabase.auth.getSession()
    return data.session?.user.email ?? null
  }

  async getAccessToken(): Promise<string | null> {
    const { data } = await supabase.auth.getSession()
    return data.session?.access_token ?? null
  }

  onSessionChange(listener: (email: string | null) => void): () => void {
    const { data } = supabase.auth.onAuthStateChange((_event, session) => listener(session?.user.email ?? null))
    return () => data.subscription.unsubscribe()
  }

  async signOut(): Promise<void> {
    await supabase.auth.signOut()
  }
}
