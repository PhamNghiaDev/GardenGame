import { useEffect, useEffectEvent, useRef, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { useGameStore } from '../../store/gameStore'
import type { PotId } from '../../game/types'
import { stageWidth, stageHeight, type Point } from './layout'

// Preview coordinates relative to the middle stream's landing point.
const scale = 0.78
const topPadding = 360
const width = Math.ceil(stageWidth * scale) + 340
const height = Math.ceil(stageHeight * scale) + topPadding + 60
const enlargement = 1.5625
const canScale = (174 * enlargement) / 283
const angle = -0.865
const holes = [
  [22, 51],
  [34, 69],
  [21, 88],
] as const
const outline = '#51a6c6'
const stream = '#bdf7ff'
const highlight = '#ffffff'
type Context = CanvasRenderingContext2D
type Drop = {
  x: number
  y: number
  travelX: number
  travelY: number
  lane: number
  born: number
  large: boolean
  splash: boolean
}

function launch(
  pivot: Point,
  lane: number,
  born: number,
  large: boolean,
  splash: boolean,
): Drop {
  const [u, v] = holes[lane]!
  const dx = (u - 170) * canScale,
    dy = (v - 100) * canScale
  const x = dx * Math.cos(angle) - dy * Math.sin(angle)
  const y = dx * Math.sin(angle) + dy * Math.cos(angle)
  // Keep the original landing points as the enlarged nozzle moves closer.
  return {
    x: pivot.x + x,
    y: pivot.y + y,
    travelX: 149 - lane * 32 + x - x / enlargement,
    travelY: 115 + lane * 9 - y + y / enlargement,
    lane,
    born,
    large,
    splash,
  }
}

function bead(ctx: Context, x: number, y: number, radius: number) {
  function oval(dx: number, dy: number, rx: number, ry: number, color: string) {
    ctx.fillStyle = color
    ctx.beginPath()
    ctx.ellipse(x + dx, y + dy, radius * rx, radius * ry, 0, 0, Math.PI * 2)
    ctx.fill()
  }
  oval(0, 0, 1, 1.22, outline)
  oval(0, -0.1 * radius, 0.77, 0.96, '#cbfaff')
  oval(-0.22 * radius, -0.43 * radius, 0.26, 0.33, highlight)
}

function drawCan(
  ctx: Context,
  can: HTMLImageElement,
  pivot: Point,
  tilt: number,
) {
  ctx.save()
  ctx.translate(pivot.x, pivot.y)
  ctx.rotate((angle * (1 - Math.cos(Math.PI * tilt))) / 2)
  ctx.filter = 'brightness(1.25)'
  ctx.scale(canScale, canScale)
  ctx.drawImage(can, -170, -100, 283, 199)
  ctx.restore()
}

function drawDrop(ctx: Context, d: Drop, now: number) {
  const elapsed = now - d.born
  const age = elapsed / 320
  const path = (p: number) => ({
    x: d.x - d.travelX * p,
    y: d.y + d.travelY * p - (68 + d.lane * 9) * p * (1 - p),
  })
  const point = path(Math.min(1, age))
  if (age > 1) {
    if (d.large && d.splash) {
      const p = (elapsed - 320) / 145
      for (const side of [-1, 1])
        bead(
          ctx,
          point.x + side * 17 * p,
          point.y - 47 * p * (1 - p) + p * 6,
          3.8 * (1 - p),
        )
    }
    return
  }
  const tail = Math.max(0, age - (d.large ? 0.27 : 0.072) / (1 + age * 0.95))
  const from = path(tail),
    mid = path((tail + age) / 2)
  ctx.beginPath()
  ctx.moveTo(from.x, from.y)
  ctx.quadraticCurveTo(
    mid.x,
    2 * mid.y - (from.y + point.y) / 2,
    point.x,
    point.y,
  )
  for (const [size, color] of [
    [7, outline],
    [4.8, stream],
    [1.5, highlight],
  ] as const) {
    ctx.strokeStyle = color
    ctx.lineWidth = size
    ctx.stroke()
  }
  bead(ctx, point.x, point.y, d.large ? 5.6 : 4.5)
}

export function Watering({
  stageRef,
  onPot,
}: {
  stageRef: RefObject<HTMLDivElement | null>
  onPot: (id: PotId) => void
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const water = useEffectEvent(onPot)
  useEffect(() => {
    const stage = stageRef.current,
      surface = canvas.current
    const ctx = surface?.getContext('2d')
    if (!stage || !surface || !ctx) return
    const can = new Image()
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let active: number | null = null
    let frame = 0,
      last = 0,
      tilt = 0,
      visible = false,
      overPlant = false
    const pivot = { x: 0, y: 0 }
    const visited = new Set<PotId>()
    const lanes = holes.map(() => ({ next: 0, large: true }))
    let drops: Drop[] = []
    ctx.lineCap = 'round'
    const render = (now: number) => {
      frame = 0
      const pouring = active !== null && visible
      const dt = Math.max(0, now - last)
      last = now
      const previous = tilt
      tilt = reduced.matches
        ? 0
        : Math.min(1, Math.max(0, tilt + (pouring ? dt / 220 : -dt / 200)))
      ctx.clearRect(0, 0, width, height)
      if (visible && can.naturalWidth) {
        drawCan(ctx, can, pivot, tilt)
        if (pouring && tilt === 1) {
          lanes.forEach((lane, i) => {
            if (previous < 1) lane.next = now + i * 20
            if (now < lane.next) return
            // Start at the actual nozzle even after a slow frame. The drop
            // keeps its own origin when the cursor moves or the can rises.
            drops.push(launch(pivot, i, now, lane.large, overPlant))
            lane.large = !lane.large
            lane.next = now + 100
          })
        }
      }
      drops = drops.filter((d) => now - d.born < 465)
      for (const d of drops) drawDrop(ctx, d, now)
      if (drops.length || (!reduced.matches && (pouring || tilt > 0)))
        frame = requestAnimationFrame(render)
    }
    const update = () => {
      if (!frame) {
        last = performance.now()
        frame = requestAnimationFrame(render)
      }
    }
    can.onload = update
    can.src = '/ui/hud/watering_can.webp'
    const release = () => {
      const id = active
      active = null
      visited.clear()
      if (id !== null && stage.hasPointerCapture(id))
        stage.releasePointerCapture(id)
      update()
    }
    const reset = () => {
      release()
      cancelAnimationFrame(frame)
      frame = 0
      tilt = 0
      visible = false
      drops = []
      ctx.clearRect(0, 0, width, height)
    }
    const leave = () => {
      visible = false
      update()
    }
    const move = (e: PointerEvent) => {
      if (!e.isPrimary || (active !== null && e.pointerId !== active)) return
      if (active !== null && !(e.buttons & 1)) release()
      const hit = document.elementFromPoint(e.clientX, e.clientY)
      if (!stage.contains(hit)) return leave()
      const rect = stage.getBoundingClientRect()
      const ratio = rect.width / (stageWidth * scale)
      surface.style.left = rect.left + 'px'
      surface.style.top = rect.top - topPadding * ratio + 'px'
      surface.style.width = width * ratio + 'px'
      pivot.x = (e.clientX - rect.left) / ratio + 186
      pivot.y = (e.clientY - rect.top) / ratio + topPadding - 175
      visible = true
      const target = hit?.closest('[data-pot-id]')?.getAttribute('data-pot-id')
      const id =
        target && Object.hasOwn(useGameStore.getState().save.pots, target)
          ? (target as PotId)
          : null
      overPlant = !!id
      if (id && active !== null && !visited.has(id)) {
        visited.add(id)
        water(id)
      }
      update()
    }
    const down = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0 || active !== null) return
      active = e.pointerId
      stage.setPointerCapture(active)
      move(e)
    }
    const end = (e: PointerEvent) => {
      if (active !== e.pointerId) return
      if (e.type === 'pointercancel') return reset()
      if (e.pointerType === 'touch') visible = false
      release()
    }
    stage.addEventListener('pointerdown', down)
    stage.addEventListener('pointermove', move)
    stage.addEventListener('pointerleave', leave)
    stage.addEventListener('pointerup', end)
    stage.addEventListener('pointercancel', end)
    stage.addEventListener('lostpointercapture', end)
    window.addEventListener('blur', reset)
    window.addEventListener('resize', reset)
    document.addEventListener('visibilitychange', reset)
    return () => {
      can.onload = null
      reset()
      stage.removeEventListener('pointerdown', down)
      stage.removeEventListener('pointermove', move)
      stage.removeEventListener('pointerleave', leave)
      stage.removeEventListener('pointerup', end)
      stage.removeEventListener('pointercancel', end)
      stage.removeEventListener('lostpointercapture', end)
      window.removeEventListener('blur', reset)
      window.removeEventListener('resize', reset)
      document.removeEventListener('visibilitychange', reset)
    }
  }, [stageRef])
  return createPortal(
    <canvas
      ref={canvas}
      className="watering"
      aria-hidden="true"
      width={width}
      height={height}
    />,
    document.body,
  )
}
