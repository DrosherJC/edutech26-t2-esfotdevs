export interface AuthRepository {
  sendAccessLink(email: string, redirectTo: string): Promise<void>
  getSessionEmail(): Promise<string | null>
  onSessionChange(listener: (email: string | null) => void): () => void
  signOut(): Promise<void>
}
