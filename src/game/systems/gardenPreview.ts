import { POT_IDS } from '../config/economy'
import type { GameSave } from '../types'

export type GardenPreview = Pick<GameSave, 'pots' | 'lamps' | 'daylight'>

export function makeGardenPreview({
  pots,
  lamps,
  daylight,
}: GardenPreview): GardenPreview {
  const visiblePots: GardenPreview['pots'] = {
    left: null,
    center: null,
    right: null,
  }
  for (const id of POT_IDS) {
    const pot = pots[id]
    if (pot === undefined) continue
    if (pot === null) {
      visiblePots[id] = null
      continue
    }
    const { plantId, plantedAt, wetUntil, growthCheckpoint } = pot
    visiblePots[id] = {
      plantId,
      plantedAt,
      ...(wetUntil !== undefined && { wetUntil }),
      ...(growthCheckpoint && {
        growthCheckpoint: {
          at: growthCheckpoint.at,
          elapsedMs: growthCheckpoint.elapsedMs,
        },
      }),
    }
  }
  return {
    pots: visiblePots,
    lamps: [...lamps],
    daylight: {
      enabled: daylight.enabled,
      dayMinutes: daylight.dayMinutes,
      nightMinutes: daylight.nightMinutes,
    },
  }
}
