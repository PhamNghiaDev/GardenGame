import { isHanging, LARGE_POT_SLOT } from '../../game/config/economy'
import { BALCONY_SIZE, POT_CENTER_X } from '../../game/config/scenes'
import type { PotId } from '../../game/types'

// Original coordinates in the 1920 × 1440 scene from docs/prototype/ver2.2.html.
export const { width: stageWidth, height: stageHeight } = BALCONY_SIZE
export const leftWindowCurtain = { x: 282, y: 170, width: 276, height: 242 }

// All 384 px pot sprites place the soil at row 60 and standing feet at row 376.
export const potSoilLevel = 60 / 384

export function potLayout(id: PotId, largePot = false) {
  const isLarge = largePot && id === LARGE_POT_SLOT
  const size = isLarge ? 394 : isHanging(id) ? 220 : 320
  const baseY = isHanging(id) ? 560 : 1390
  const y = baseY - (376 / 384) * size
  return {
    x: POT_CENTER_X[id],
    y,
    size,
    baseY,
    rootY: y + (isLarge ? 110 / 384 : potSoilLevel) * size,
    scale: ((isLarge ? 320 : size) / 256) * 0.62 * 1.5,
  }
}
