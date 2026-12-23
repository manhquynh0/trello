// Lightweight canvas fireworks effect (zero dependencies, auto-cleanup)
const COLORS_DARK = ['#6EB594', '#F2F2F0', '#E5C07B', '#7FB3D5', '#E09F7D', '#C5B3E6']
const COLORS_LIGHT = ['#2E7D5B', '#141413', '#B8791F', '#2B6CB0', '#C25A3C', '#6B5B95']

export function launchFireworks(originX, originY) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

  const width = window.innerWidth
  const height = window.innerHeight
  const x0 = typeof originX === 'number' ? originX : width / 2
  const y0 = typeof originY === 'number' ? originY : height / 3

  const isDark = document.documentElement.getAttribute('data-mui-color-scheme') === 'dark' ||
    document.body.getAttribute('data-mui-color-scheme') === 'dark'
  const palette = isDark ? COLORS_DARK : COLORS_LIGHT

  const canvas = document.createElement('canvas')
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = width * dpr
  canvas.height = height * dpr
  canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:99999;'
  document.body.appendChild(canvas)

  const ctx = canvas.getContext('2d')
  if (!ctx) {
    canvas.remove()
    return
  }
  ctx.scale(dpr, dpr)

  const particles = []
  const spawnBurst = (cx, cy, count, speedMin, speedMax) => {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.25
      const speed = speedMin + Math.random() * (speedMax - speedMin)
      particles.push({
        x: cx,
        y: cy,
        prevX: cx,
        prevY: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.8,
        color: palette[Math.floor(Math.random() * palette.length)],
        alpha: 1,
        decay: 0.015 + Math.random() * 0.012,
        size: 2 + Math.random() * 2.2,
        gravity: 0.11,
        drag: 0.96,
        shape: Math.random() > 0.35 ? 'spark' : 'circle'
      })
    }
  }

  // Primary burst at clicked control + offset secondary burst for fireworks feel
  let burst2Pending = true
  spawnBurst(x0, y0, 32, 2.2, 5.8)
  const t1 = window.setTimeout(() => {
    burst2Pending = false
    spawnBurst(Math.max(40, Math.min(width - 40, x0 + (Math.random() > 0.5 ? 56 : -56))), Math.max(40, y0 - 28), 20, 1.8, 4.4)
  }, 110)

  let rafId = 0
  const tick = () => {
    ctx.clearRect(0, 0, width, height)

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i]
      p.prevX = p.x
      p.prevY = p.y
      p.vx *= p.drag
      p.vy = p.vy * p.drag + p.gravity
      p.x += p.vx
      p.y += p.vy
      p.alpha -= p.decay

      if (p.alpha <= 0) {
        particles.splice(i, 1)
        continue
      }

      ctx.globalAlpha = p.alpha
      if (p.shape === 'spark') {
        ctx.strokeStyle = p.color
        ctx.lineWidth = p.size
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(p.prevX, p.prevY)
        ctx.lineTo(p.x, p.y)
        ctx.stroke()
      } else {
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.size * 0.85, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    ctx.globalAlpha = 1
    if (particles.length > 0 || burst2Pending) {
      rafId = window.requestAnimationFrame(tick)
    } else {
      window.clearTimeout(t1)
      window.cancelAnimationFrame(rafId)
      canvas.remove()
    }
  }

  rafId = window.requestAnimationFrame(tick)
}
