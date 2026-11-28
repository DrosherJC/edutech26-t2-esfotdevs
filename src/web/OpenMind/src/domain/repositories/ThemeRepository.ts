import type { Theme } from '@domain/entities/Theme'

export interface ThemeRepository {
  getSaved(): Theme | null
  getSystem(): Theme
  save(theme: Theme): void
  apply(theme: Theme): void
}
