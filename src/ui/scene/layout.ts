import { POT_IDS } from '../../game/config/economy'
import type { PotId } from '../../game/types'

export const stageWidth = 1920
export const stageHeight = 1440
export const potSize = 240
export const potHeight = (251 / 256) * potSize
export const rootHeight = potHeight - 0.1 * potSize
export const plantScale = (potSize / 256) * 0.62 * 1.5

// Coordinates refer to the middle of the pot's base on either surface.
export type Point = { x: number; y: number }
export type Layout = Record<PotId, Point>
export const defaults: Layout = {
  left: { x: 390, y: 1390 },
  center: { x: 930, y: 1390 },
  right: { x: 1470, y: 1390 },
}

export const railY = 738
const floorY = 1130
const frontY = stageHeight - 8
export const balconyOffset = stageHeight * 0.125

// Saves use the original balcony coordinates. Fit the floor to its visible depth
// so even pots at the front edge stay inside the frame.
const floorScale = (frontY - floorY - balconyOffset) / (frontY - floorY)
export function screenY(y: number) {
  return y <= floorY ? y + balconyOffset : frontY - (frontY - y) * floorScale
}

export function balconyY(y: number) {
  return y <= floorY + balconyOffset
    ? y - balconyOffset
    : frontY - (frontY - y) / floorScale
}

export function snapPot(point: Point): Point {
  const floor = onFloor(point)
  return point.y < (railY + floorY) / 2 ? { x: floor.x, y: railY } : floor
}

export function stepPot({ x, y }: Point, dx: number, dy: number) {
  if (dy > 0 && y === railY) return { x, y: floorY }
  if (dy < 0 && y === floorY) return { x, y: railY }
  return snapPot({ x: x + dx * 12, y: y + dy * 12 })
}

export function onFloor({ x, y }: Point): Point {
  return {
    x: Math.max(potSize / 2, Math.min(stageWidth - potSize / 2, x)),
    y: Math.max(floorY, Math.min(frontY, y)),
  }
}

export function occupied(layout: Layout, id: PotId, point: Point) {
  return POT_IDS.some(
    (other) =>
      other !== id &&
      Math.abs(layout[other].x - point.x) < potSize * 0.82 &&
      Math.abs(layout[other].y - point.y) < potSize * 0.55,
  )
}

export function depthOrder(layout: Layout, active?: PotId) {
  return [...POT_IDS].sort(
    (a, b) =>
      Number(a === active) - Number(b === active) || layout[a].y - layout[b].y,
  )
}

export const layoutKey = 'balcony-garden:pot-layout:v1'
export function readLayout(): Layout {
  try {
    const data = JSON.parse(localStorage.getItem(layoutKey) ?? 'null')
    const layout = { ...defaults }
    for (const id of POT_IDS) {
      const point = data?.[id]
      if (!Number.isFinite(point?.x) || !Number.isFinite(point?.y))
        return defaults
      layout[id] = snapPot(point)
    }
    return POT_IDS.some((id) => occupied(layout, id, layout[id]))
      ? defaults
      : layout
  } catch {
    return defaults
  }
}

export function controlHeight(layout: Layout, id: PotId, planted: boolean) {
  if (!planted) return potHeight
  // Leave the rear pot reachable even when the foreground plant grows.
  let height = potHeight + potSize * 1.25
  for (const other of POT_IDS) {
    const gap = screenY(layout[id].y) - screenY(layout[other].y)
    if (gap > 0 && Math.abs(layout[id].x - layout[other].x) < potSize * 0.82) {
      height = Math.min(height, Math.max(potHeight, gap))
    }
  }
  return height
}
