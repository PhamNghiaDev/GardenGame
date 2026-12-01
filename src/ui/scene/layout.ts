import { isHanging } from '../../game/config/economy'
import type { PotId } from '../../game/types'

// Original coordinates in the 1920 × 1440 scene from docs/prototype/ver2.2.html.
export const stageWidth = 1920
export const stageHeight = 1440
export const leftWindowCurtain = { x: 282, y: 170, width: 276, height: 242 }

// All 384 px pot sprites place the soil at row 60 and standing feet at row 376.
export const potSoilLevel = 60 / 384

const centers = {
  left: 390,
  center: 930,
  right: 1470,
  hanging: 930,
  hangingLeft: 450,
  hangingRight: 1430,
}

export function potLayout(id: PotId) {
  const size = isHanging(id) ? 220 : 320
  const baseY = isHanging(id) ? 560 : 1390
  const y = baseY - (376 / 384) * size
  return {
    x: centers[id],
    y,
    size,
    baseY,
    rootY: y + potSoilLevel * size,
    scale: (size / 256) * 0.62 * 1.5,
  }
}
