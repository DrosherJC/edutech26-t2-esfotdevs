import type { AuthRepository } from '@domain/repositories/AuthRepository'

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export class StudentSessionUseCase {
  private readonly authRepository: AuthRepository

  constructor(authRepository: AuthRepository) {
    this.authRepository = authRepository
  }

  async requestAccess(email: string, redirectTo: string): Promise<void> {
    const limpio = email.trim().toLowerCase()
    if (!EMAIL_VALIDO.test(limpio)) throw new Error('Escribe un correo válido, por ejemplo tu@correo.com.')
    await this.authRepository.sendAccessLink(limpio, redirectTo)
  }

  requestGoogle(redirectTo: string): Promise<void> {
    return this.authRepository.signInWithGoogle(redirectTo)
  }

  currentEmail(): Promise<string | null> {
    return this.authRepository.getSessionEmail()
  }

  watch(listener: (email: string | null) => void): () => void {
    return this.authRepository.onSessionChange(listener)
  }

  signOut(): Promise<void> {
    return this.authRepository.signOut()
  }
}
