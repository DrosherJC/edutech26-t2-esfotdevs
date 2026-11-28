import { useEffect, useRef } from 'react'

const CELL_SIZE = 60
const RADIUS = 140
const HOLD_TIME = 400
const FADE_TIME = 800
const PULSE_SPEED = 600

interface Highlight {
  strength: number
  time: number
}

interface Point {
  x: number
  y: number
}

export default function CursorGrid() {
  const gridRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const grid = gridRef.current
    const canvas = canvasRef.current
    const area = grid?.parentElement
    if (!grid || !canvas || !area) return
    const context = canvas.getContext('2d')
    if (!context) {
      console.warn('No se pudo iniciar el efecto interactivo de la cuadrícula.')
      return
    }

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const highlights = new Map<string, Highlight>()
    let pointer: Point | null = null
    let pulse: (Point & { time: number }) | null = null
    let width = 0
    let height = 0
    let frame: number | null = null

    function draw(now: number) {
      frame = null
      context!.clearRect(0, 0, width, height)
      if (reducedMotion.matches || width === 0 || height === 0 || document.hidden) return

      if (pointer) {
        const glow = context!.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, RADIUS)
        glow.addColorStop(0, 'rgba(196, 168, 243, .15)')
        glow.addColorStop(1, 'rgba(196, 168, 243, 0)')
        context!.fillStyle = glow
        context!.fillRect(pointer.x - RADIUS, pointer.y - RADIUS, RADIUS * 2, RADIUS * 2)
      }

      let active = false
      const maxDistance = Math.hypot(width, height)
      const pulseRadius = pulse ? (now - pulse.time) / 1000 * PULSE_SPEED : 0
      if (pulse && pulseRadius > maxDistance + CELL_SIZE) pulse = null
      if (pulse) active = true

      for (let y = 0; y < Math.ceil(height / CELL_SIZE); y++) {
        for (let x = 0; x < Math.ceil(width / CELL_SIZE); x++) {
          const key = `${x},${y}`
          const highlight = highlights.get(key)
          let strength = 0
          if (highlight) {
            const fade = Math.max(0, 1 - Math.max(0, now - highlight.time - HOLD_TIME) / FADE_TIME)
            strength = highlight.strength * fade
            if (fade > 0) active = true
            else highlights.delete(key)
          }
          if (pulse) {
            const distance = Math.hypot((x + .5) * CELL_SIZE - pulse.x, (y + .5) * CELL_SIZE - pulse.y)
            const ring = Math.max(0, 1 - Math.abs(distance - pulseRadius) / CELL_SIZE)
            strength = Math.max(strength, ring * Math.max(0, 1 - pulseRadius / (maxDistance + CELL_SIZE)))
          }
          if (strength <= 0) continue
          context!.fillStyle = `rgba(196, 168, 243, ${strength * .15})`
          context!.strokeStyle = `rgba(203, 178, 250, ${strength * .8})`
          context!.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE)
          context!.strokeRect(x * CELL_SIZE + .5, y * CELL_SIZE + .5, CELL_SIZE, CELL_SIZE)
        }
      }
      if (active) frame = requestAnimationFrame(draw)
    }

    function wake() {
      if (frame === null && !document.hidden && !reducedMotion.matches) frame = requestAnimationFrame(draw)
    }

    function resize() {
      const bounds = grid!.getBoundingClientRect()
      if (width === bounds.width && height === bounds.height && canvas!.width > 0) return
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
      width = bounds.width
      height = bounds.height
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5)
      canvas!.width = Math.round(width * ratio)
      canvas!.height = Math.round(height * ratio)
      context!.setTransform(ratio, 0, 0, ratio, 0, 0)
      highlights.clear()
      pulse = null
      pointer = null
      draw(performance.now())
    }

    function locate(event: PointerEvent): Point {
      const bounds = area!.getBoundingClientRect()
      return { x: event.clientX - bounds.left, y: event.clientY - bounds.top }
    }

    function highlightStatic(point: Point) {
      const x = Math.floor(point.x / CELL_SIZE) * CELL_SIZE
      const y = Math.floor(point.y / CELL_SIZE) * CELL_SIZE
      context!.clearRect(0, 0, width, height)
      context!.fillStyle = 'rgba(196, 168, 243, .15)'
      context!.strokeStyle = 'rgba(203, 178, 250, .8)'
      context!.fillRect(x, y, CELL_SIZE, CELL_SIZE)
      context!.strokeRect(x + .5, y + .5, CELL_SIZE, CELL_SIZE)
    }

    function move(event: PointerEvent) {
      if (event.pointerType === 'touch') return
      if (reducedMotion.matches) {
        highlightStatic(locate(event))
        return
      }
      pointer = locate(event)
      const now = performance.now()
      const minX = Math.max(0, Math.floor((pointer.x - RADIUS) / CELL_SIZE))
      const maxX = Math.min(Math.ceil(width / CELL_SIZE) - 1, Math.floor((pointer.x + RADIUS) / CELL_SIZE))
      const minY = Math.max(0, Math.floor((pointer.y - RADIUS) / CELL_SIZE))
      const maxY = Math.min(Math.ceil(height / CELL_SIZE) - 1, Math.floor((pointer.y + RADIUS) / CELL_SIZE))
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const distance = Math.hypot((x + .5) * CELL_SIZE - pointer.x, (y + .5) * CELL_SIZE - pointer.y)
          const strength = Math.max(0, 1 - distance / RADIUS)
          if (strength > 0) highlights.set(`${x},${y}`, { strength: strength * strength * (3 - 2 * strength), time: now })
        }
      }
      wake()
    }

    function leave() {
      pointer = null
      if (reducedMotion.matches) {
        context!.clearRect(0, 0, width, height)
        return
      }
      wake()
    }

    function press(event: PointerEvent) {
      if (reducedMotion.matches) {
        highlightStatic(locate(event))
        return
      }
      pulse = { ...locate(event), time: performance.now() }
      wake()
    }

    function release(event: PointerEvent) {
      if (reducedMotion.matches && event.pointerType === 'touch') {
        context!.clearRect(0, 0, width, height)
      }
    }

    function updateMotion() {
      if (frame !== null) cancelAnimationFrame(frame)
      frame = null
      if (reducedMotion.matches || document.hidden) {
        highlights.clear()
        pulse = null
        pointer = null
        context!.clearRect(0, 0, width, height)
      } else {
        wake()
      }
    }

    const observer = new ResizeObserver(resize)
    observer.observe(grid)
    area.addEventListener('pointermove', move, { passive: true })
    area.addEventListener('pointerleave', leave)
    area.addEventListener('pointerdown', press, { passive: true })
    area.addEventListener('pointerup', release)
    area.addEventListener('pointercancel', release)
    reducedMotion.addEventListener('change', updateMotion)
    document.addEventListener('visibilitychange', updateMotion)
    resize()
    return () => {
      if (frame !== null) cancelAnimationFrame(frame)
      observer.disconnect()
      area.removeEventListener('pointermove', move)
      area.removeEventListener('pointerleave', leave)
      area.removeEventListener('pointerdown', press)
      area.removeEventListener('pointerup', release)
      area.removeEventListener('pointercancel', release)
      reducedMotion.removeEventListener('change', updateMotion)
      document.removeEventListener('visibilitychange', updateMotion)
    }
  }, [])

  return <div ref={gridRef} className="cursor-grid" aria-hidden="true"><canvas ref={canvasRef} /></div>
}
