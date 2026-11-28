import type { Theme } from '@domain/entities/Theme'

// Misma regla que theme.css: en modo claro se invierte la luminosidad y se conserva el tono.
export function themeColor(hex: string, theme: Theme): string {
  if (theme === 'dark') return hex
  let h = hex.replace('#', '').toLowerCase()
  if (h.length <= 4) h = [...h].map((c) => c + c).join('')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  const alpha = h.slice(6, 8)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === 0) return `#000000${alpha ? Math.max(1, Math.floor(parseInt(alpha, 16) / 3)).toString(16).padStart(2, '0') : '55'}`
  const d = max - min
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  let hue = 0
  if (d !== 0) {
    if (max === r) hue = ((g - b) / d) % 6
    else if (max === g) hue = (b - r) / d + 2
    else hue = (r - g) / d + 4
  }
  hue = ((hue % 6) + 6) % 6
  let l2 = 1 - l
  if (s > 0.35 && l > 0.25 && l < 0.92) l2 = Math.min(Math.max(l2, 0.32), 0.5)
  const c = (1 - Math.abs(2 * l2 - 1)) * s
  const x = c * (1 - Math.abs((hue % 2) - 1))
  const m = l2 - c / 2
  const sector = Math.floor(hue)
  const [r1, g1, b1] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][sector]
  const aHex = (v: number) => Math.round((v + m) * 255).toString(16).padStart(2, '0')
  return `#${aHex(r1)}${aHex(g1)}${aHex(b1)}${alpha}`
}
