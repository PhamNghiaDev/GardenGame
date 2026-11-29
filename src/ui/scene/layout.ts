import type { PotId } from '../../game/types'

// Original coordinates in the 1920 × 1440 scene from docs/prototype/ver2.2.html.
export const stageWidth = 1920
export const stageHeight = 1440

const centers = { left: 390, center: 930, right: 1470, hanging: 930 }

export function potLayout(id: PotId) {
  const size = id === 'hanging' ? 220 : 320
  const baseY = id === 'hanging' ? 560 : 1390
  const y = baseY - (251 / 256) * size
  return {
    x: centers[id],
    y,
    size,
    baseY,
    rootY: y + 0.1 * size,
    scale: (size / 256) * 0.62 * 1.5,
  }
}
