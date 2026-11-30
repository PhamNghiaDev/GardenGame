import { ATMOSPHERE } from '../config/atmosphere'
import { HANGING_IDS } from '../config/economy'
import type { GameSave } from '../types'
import type { DaylightPhase } from './daylight'
import { getPlantStage } from './growth'

export function gardenWildlife(
  pots: GameSave['pots'],
  lampCount: number,
  phase: DaylightPhase,
  now: number,
) {
  const daytime = phase === 'day' || phase === 'dawn'
  const mature = (pot: GameSave['pots']['hanging']) =>
    !!pot && getPlantStage(pot, now) === 'mature'
  return {
    butterflies:
      daytime &&
      Object.values(pots).filter(mature).length >=
        ATMOSPHERE.maturePlantsForButterflies,
    birds:
      daytime &&
      HANGING_IDS.filter(
        (id) => pots[id]?.plantId === 'pothos' && mature(pots[id]),
      ).length >= ATMOSPHERE.matureVinesForBirds,
    fireflies: phase === 'night' && lampCount < ATMOSPHERE.lampsToHideFireflies,
  }
}
