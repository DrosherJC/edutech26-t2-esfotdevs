import type { Theme } from '@domain/entities/Theme'
import type { ThemeRepository } from '@domain/repositories/ThemeRepository'

export class ThemePreferenceUseCase {
  private readonly themeRepository: ThemeRepository

  constructor(themeRepository: ThemeRepository) {
    this.themeRepository = themeRepository
  }

  current(): Theme {
    return this.themeRepository.getSaved() ?? this.themeRepository.getSystem()
  }

  set(theme: Theme): void {
    this.themeRepository.save(theme)
    this.themeRepository.apply(theme)
  }
}
