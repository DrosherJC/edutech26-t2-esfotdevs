import type { Theme } from '@domain/entities/Theme'
import type { ThemeRepository } from '@domain/repositories/ThemeRepository'

const CLAVE = 'openmind-tema'
const COLOR_BARRA: Record<Theme, string> = { dark: '#08080d', light: '#f2f2f7' }

export class BrowserThemeRepository implements ThemeRepository {
  getSaved(): Theme | null {
    try {
      const guardado = localStorage.getItem(CLAVE)
      return guardado === 'light' || guardado === 'dark' ? guardado : null
    } catch {
      return null
    }
  }

  getSystem(): Theme {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  }

  save(theme: Theme): void {
    try {
      localStorage.setItem(CLAVE, theme)
    } catch {
      // Sin almacenamiento (modo privado): el tema dura hasta recargar.
    }
  }

  apply(theme: Theme): void {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', COLOR_BARRA[theme])
  }
}
