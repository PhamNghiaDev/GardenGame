import { POT_IDS } from '../config/economy'
import { CAT_FLOWER_SNIFF, CAT_REST_SPOTS } from '../config/pets'
import { PLANTS, type PlantId } from '../config/plants'
import { BALCONY_SIZE, POT_CENTER_X } from '../config/scenes'
import type { GameSave, PlantedPot, PotId } from '../types'
import { getPlantStage } from './growth'

export interface CatFlower {
  slot: PotId
  plantId: PlantId
  plantedAt: number
}

function blooms(
  pot: PlantedPot | null | undefined,
  now: number,
): pot is PlantedPot {
  return (
    !!pot &&
    'flowersAtMaturity' in PLANTS[pot.plantId] &&
    getPlantStage(pot, now) === 'mature'
  )
}

export function isCatFlowerAvailable(
  flower: CatFlower,
  pots: GameSave['pots'] | undefined,
  now: number,
) {
  const pot = pots?.[flower.slot]
  return (
    blooms(pot, now) &&
    pot.plantId === flower.plantId &&
    pot.plantedAt === flower.plantedAt
  )
}

export function chooseCatFlower(
  pots: GameSave['pots'],
  now: number,
  visit: number,
) {
  const flowers = POT_IDS.flatMap((slot) => {
    const pot = pots[slot]
    return blooms(pot, now)
      ? [{ slot, plantId: pot.plantId, plantedAt: pot.plantedAt }]
      : []
  })
  if (!flowers.length) return undefined
  return flowers[((visit % flowers.length) + flowers.length) % flowers.length]
}

export function catFlowerApproach(slot: PotId) {
  const center = (POT_CENTER_X[slot] * 100) / BALCONY_SIZE.width
  const facing = center > CAT_REST_SPOTS.right ? 'right' : 'left'
  const toward = facing === 'left' ? 1 : -1
  const x = center + toward * CAT_FLOWER_SNIFF.standOffset
  return {
    facing,
    x: Math.max(
      CAT_REST_SPOTS.left + CAT_FLOWER_SNIFF.endClearance,
      Math.min(CAT_REST_SPOTS.right - CAT_FLOWER_SNIFF.endClearance, x),
    ),
  } as const
}
