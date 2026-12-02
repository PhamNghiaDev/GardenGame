import { SHARED_POT_IDS } from '../config/economy'
import { isHomeOnlyPlant } from '../config/plants'
import type { GameSave } from '../types'
import type { SceneId } from '../config/scenes'

export const curtainStyle = 'sage-linen'

export type GardenPreview = Pick<GameSave, 'pots' | 'lamps' | 'daylight'> & {
  curtain?: typeof curtainStyle | null
  stool?: boolean
  teaTable?: boolean
  scene?: SceneId
}

export function makeGardenPreview({
  pots,
  lamps,
  daylight,
  curtain,
  stool,
  teaTable,
  scene,
}: Pick<
  GameSave,
  'pots' | 'lamps' | 'daylight' | 'curtain' | 'stool' | 'teaTable' | 'scene'
>): GardenPreview {
  const visiblePots: GardenPreview['pots'] = {
    left: null,
    center: null,
    right: null,
  }
  for (const id of SHARED_POT_IDS) {
    const pot = pots[id]
    if (pot === undefined) continue
    if (pot === null || isHomeOnlyPlant(pot.plantId)) {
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
    daylight: {
      enabled: daylight.enabled,
      dayMinutes: daylight.dayMinutes,
      nightMinutes: daylight.nightMinutes,
    },
  }
}
