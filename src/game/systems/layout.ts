import { potIds, type GameSave } from '../types'
import type { PotId } from '../types'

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

export function occupied(layout: Layout, id: PotId | null, point: Point) {
  return potIds(layout).some(
    (other) =>
      other !== id &&
      Math.abs(layout[other]!.x - point.x) < potSize * 0.82 &&
      Math.abs(layout[other]!.y - point.y) < potSize * 0.55,
  )
}

export function depthOrder(layout: Layout, active?: PotId) {
  return potIds(layout).sort(
    (a, b) =>
      Number(a === active) - Number(b === active) ||
      layout[a]!.y - layout[b]!.y,
  )
}

export function controlHeight(layout: Layout, id: PotId, planted: boolean) {
  if (!planted) return potHeight
  // Leave the rear pot reachable even when the foreground plant grows.
  let height = potHeight + potSize * 1.25
  for (const other of potIds(layout)) {
    const gap = screenY(layout[id]!.y) - screenY(layout[other]!.y)
    if (
      gap > 0 &&
      Math.abs(layout[id]!.x - layout[other]!.x) < potSize * 0.82
    ) {
      height = Math.min(height, Math.max(potHeight, gap))
    }
  }
  return height
}

// Measured in scene units, relative to the top of the balcony viewport.
export const placementZones = [
  { x: 18, y: 685, width: 1884, height: 232 },
  { x: 18, y: 1167, width: 1884, height: 247 },
] as const
export function placementAt(layout: Layout, cursor: Point): Point | null {
  const zone = placementZones.find(
    (z) =>
      cursor.x >= z.x &&
      cursor.x <= z.x + z.width &&
      cursor.y >= z.y &&
      cursor.y <= z.y + z.height,
  )
  if (!zone) return null
  const point = snapPot({
    x: cursor.x,
    y:
      zone === placementZones[0]
        ? railY
        : Math.max(floorY, balconyY(cursor.y + potHeight / 2)),
  })
  if (
    Object.values(layout).some(
      (p) =>
        Math.abs(p.x - point.x) < potSize * 0.92 &&
        Math.abs(screenY(p.y) - screenY(point.y)) < potHeight * 0.62,
    )
  )
    return null
  return point
}
export function placeSpare(
  save: GameSave,
  legacy: Layout,
  cursor: Point,
): GameSave {
  if (!save.sparePots) return save
  const layout = save.positions ?? legacy
  const point = placementAt(layout, cursor)
  if (!point) return save
  let n = 1
  while (Object.hasOwn(save.pots, 'extra-' + n)) n++
  const id: PotId = `extra-${n}`
  return {
    ...save,
    sparePots: save.sparePots - 1,
    positions: { ...layout, [id]: point },
    pots: { ...save.pots, [id]: null },
  }
}
