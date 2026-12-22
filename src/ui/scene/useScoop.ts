import { useEffect, useRef } from 'react'
import type { PotId } from '../../game/types'
import { potHeight, potSize, type Point } from './layout'

// Local coordinates from the approved preview, relative to the pot rim.
const crumbs = [
  [0, -10, 7, -9, 18],
  [7, -12, 6, 5, 24],
  [4, -17, 5, -16, 12],
  [12, -13, 4, 11, 26],
  [-3, -6, 4, -4, 14],
  [6, -6, 3, 15, 18],
  [1, -22, 3, 0, 22],
] as const

const impactTime = 0.41

function pose(t: number, start: Point, end: Point) {
  const keys = [
    [0, start.x, start.y, 0],
    [0.15, 25, -29, 12],
    [0.32, -2, 16, 19],
    [impactTime, -13, 21, 34],
    [0.56, -24, -11, 58],
    [0.71, -21, -50, 73],
    [0.82, -12, -54, 60],
    [1.08, end.x, end.y, -4],
    [1.2, end.x, end.y, 0],
  ] as const
  const i = keys.findIndex((k) => k[0] > t)
  if (i < 1) return { ...end, angle: 0 }
  const a = keys[i - 1]!,
    b = keys[i]!,
    p = keys[i - 2] ?? a,
    q = keys[i + 1] ?? b
  const u = (t - a[0]) / (b[0] - a[0])
  function value(j: 1 | 2 | 3) {
    return (
      a[j] +
      (b[j] - a[j]) * u * u * (3 - 2 * u) +
      0.5 * u * (1 - u) * ((1 - u) * (b[j] - p[j]) - u * (q[j] - a[j]))
    )
  }
  return { x: value(1), y: value(2), angle: (value(3) * Math.PI) / 180 }
}

function soil(c: CanvasRenderingContext2D, x: number, y: number, r: number) {
  c.fillStyle = '#92502e'
  c.beginPath()
  c.ellipse(x, y, r, r * 0.78, 0, 0, Math.PI * 2)
  c.fill()
}

function draw(
  c: CanvasRenderingContext2D,
  spade: HTMLImageElement,
  t: number,
  start: Point,
  end: Point,
  ratio: number,
) {
  const { x, y, angle } = pose(t, start, end)
  c.save()
  // The front of the pot hides the blade while it digs in.
  if (t > 0.18 && t < 0.83) {
    c.beginPath()
    c.rect(-500, -500, 1000, 1000)
    c.moveTo(-42, 3)
    c.lineTo(-34, -1)
    c.quadraticCurveTo(-4, 5, 33, -1)
    c.lineTo(41, 3)
    c.lineTo(41, 60)
    c.lineTo(-42, 60)
    c.closePath()
    c.clip('evenodd')
  }
  c.save()
  c.translate(x, y)
  c.rotate(angle)
  c.scale(ratio, ratio)
  c.filter = 'brightness(125%)'
  c.shadowColor = '#62352345'
  c.shadowBlur = 5
  c.shadowOffsetY = 3
  c.drawImage(spade, -10, -92, 50, 103)
  c.restore()
  crumbs.forEach(([dx, dy, r, v, h], n) => {
    const release = 0.69 + n * 0.016
    const f = (t - release) / 0.34
    if (t <= 0.4 || f >= 1) return
    const origin = f < 0 ? { x, y, angle } : pose(release, start, end)
    const sx =
        origin.x +
        ratio * (dx * Math.cos(origin.angle) - dy * Math.sin(origin.angle)),
      sy =
        origin.y +
        ratio * (dx * Math.sin(origin.angle) + dy * Math.cos(origin.angle))
    if (f < 0) soil(c, sx, sy, r * Math.min(1, (t - 0.4) * 12))
    else
      soil(
        c,
        sx + (v - sx) * f,
        sy + (8 - sy) * f * f - 4 * h * f * (1 - f),
        r * (1 - 0.48 * f),
      )
  })
  c.restore()
}

export function useScoop(enabled: boolean) {
  const stop = useRef<(() => void) | null>(null)
  useEffect(
    () => () => {
      stop.current?.()
    },
    [enabled],
  )
  return (id: PotId, onImpact: () => void) => {
    stop.current?.()
    if (!enabled || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return onImpact()
    const pot = document.querySelector<HTMLElement>(`[data-pot-id="${id}"]`)
    const icon = document.querySelector<HTMLElement>(
      '.held-tool[data-tool="shovel"]',
    )
    const img = icon?.querySelector('img')
    if (!pot || !icon || !img?.naturalWidth) return onImpact()
    const box = pot.getBoundingClientRect()
    const scale = box.width / 87
    if (!scale) return onImpact()
    const left = box.left + box.width / 2,
      top = box.bottom - (box.width * potHeight) / potSize + 5 * scale
    const pointer = () =>
      icon.hidden
        ? { x: 15, y: -8 }
        : {
            x: (parseFloat(icon.style.left) - left) / scale,
            y: (parseFloat(icon.style.top) - top) / scale,
          }
    const start = pointer()
    const ratio = parseFloat(getComputedStyle(icon).width) / (50 * scale)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) return onImpact()
    canvas.setAttribute('aria-hidden', 'true')
    canvas.style.cssText =
      'position:fixed;inset:0;pointer-events:none;z-index:4;width:100%;height:100%'
    const dpr = Math.min(2, window.devicePixelRatio)
    canvas.width = innerWidth * dpr
    canvas.height = innerHeight * dpr
    document.body.append(canvas)
    icon.style.visibility = 'hidden'
    let frame = 0
    const finish = () => {
      cancelAnimationFrame(frame)
      canvas.remove()
      icon.style.visibility = ''
      window.removeEventListener('blur', finish)
      window.removeEventListener('resize', finish)
      stop.current = null
    }
    stop.current = finish
    window.addEventListener('blur', finish)
    window.addEventListener('resize', finish)
    const begin = performance.now()
    let hit = false
    const tick = (now: number) => {
      const t = Math.max(0, (now - begin) / 1000)
      if (!hit && t >= impactTime) {
        hit = true
        onImpact()
      }
      if (t >= 1.2) return finish()
      ctx.resetTransform()
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.scale(dpr, dpr)
      ctx.translate(left, top)
      ctx.scale(scale, scale)
      draw(ctx, img, t, start, pointer(), ratio)
      frame = requestAnimationFrame(tick)
    }
    tick(begin)
  }
}
