import { POT_IDS } from '../config/economy'
import type { GameSave } from '../types'
import type { SceneId } from '../config/scenes'

export const curtainStyle = 'sage-linen'

export type GardenPreview = Pick<GameSave, 'pots' | 'lamps' | 'daylight'> & {
  curtain?: typeof curtainStyle | null
  stool?: boolean
  teaTable?: boolean
  bench?: boolean
  largePot?: boolean
  scene?: SceneId
}

export function makeGardenPreview({
  pots,
  lamps,
  daylight,
  curtain,
  stool,
  teaTable,
  bench,
  largePot,
  scene,
}: Pick<
  GameSave,
  | 'pots'
  | 'lamps'
  | 'daylight'
  | 'curtain'
  | 'stool'
  | 'teaTable'
  | 'bench'
  | 'largePot'
  | 'scene'
>): GardenPreview {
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
    scene,
    lamps: [...lamps],
    curtain: curtain === 'installed' ? curtainStyle : null,
    stool: stool === 'installed',
    teaTable: teaTable === 'installed',
    bench: bench === 'installed',
    largePot,
    daylight: {
      enabled: daylight.enabled,
      dayMinutes: daylight.dayMinutes,
      nightMinutes: daylight.nightMinutes,
    },
  }
}
