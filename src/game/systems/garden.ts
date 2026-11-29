import { PLANTS, PLANT_IDS } from '../config/plants'
import type { PlantId } from '../config/plants'
import type { GameSave, PlantedPot, PotId, Tool } from '../types'
import { getPlantStage, waterPlant } from './growth'

import { HANGING_POT_PRICE } from '../config/economy'

export function buyHangingPot(save: GameSave): GardenResult {
  if (save.pots.hanging !== undefined) return { kind: 'already-owned' }
  if (save.coins < HANGING_POT_PRICE) return { kind: 'low-coins' }
  return {
    kind: 'bought-pot',
    save: {
      ...save,
      coins: save.coins - HANGING_POT_PRICE,
      pots: { ...save.pots, hanging: null },
    },
  }
}

type Changed =
  'bought' | 'sold' | 'planted' | 'watered' | 'harvested' | 'uprooted'
type Rejected =
  | 'already-owned'
  | 'pot-locked'
  | 'locked'
  | 'low-coins'
  | 'no-harvest'
  | 'no-seeds'
  | 'wrong-pot'
  | 'empty'
  | 'growing'
  | 'mature'
  | 'pot-changed'

export type GardenResult =
  | { kind: 'bought-pot'; save: GameSave }
  | { kind: Changed; save: GameSave; plantId: PlantId }
  | { kind: Rejected }
  | { kind: 'confirm-uproot'; pot: PlantedPot }

export function isSeedUnlocked(save: GameSave, id: PlantId) {
  return id === 'pothos'
    ? save.pots.hanging !== undefined
    : save.unlockedPlantIds.includes(id)
}

export function seedsForPot(counts: GameSave['seedCounts'], id: PotId) {
  return PLANT_IDS.filter(
    (plant) =>
      (counts[plant] ?? 0) > 0 && (plant !== 'pothos' || id === 'hanging'),
  )
}

export function buySeed(save: GameSave, plantId: PlantId): GardenResult {
  if (!isSeedUnlocked(save, plantId)) return { kind: 'locked' }
  const price = PLANTS[plantId].seedPrice
  if (save.coins < price) return { kind: 'low-coins' }

  return {
    kind: 'bought',
    plantId,
    save: {
      ...save,
      coins: save.coins - price,
      seedCounts: {
        ...save.seedCounts,
        [plantId]: (save.seedCounts[plantId] ?? 0) + 1,
      },
    },
  }
}

export function sellFlower(save: GameSave, plantId: PlantId): GardenResult {
  const count = save.harvestCounts[plantId] ?? 0
  if (count === 0) return { kind: 'no-harvest' }

  return {
    kind: 'sold',
    plantId,
    save: {
      ...save,
      coins: save.coins + PLANTS[plantId].sellPrice,
      harvestCounts: { ...save.harvestCounts, [plantId]: count - 1 },
    },
  }
}

export function usePot(
  save: GameSave,
  id: PotId,
  tool: Tool | null,
  now: number,
  selectedSeed?: PlantId,
): GardenResult {
  const pot = save.pots[id]
  if (pot === undefined) return { kind: 'pot-locked' }
  const stage = getPlantStage(pot, now)

  if (tool === 'water') {
    if (pot === null) return { kind: 'empty' }
    if (stage === 'mature') return { kind: 'mature' }

    return {
      kind: 'watered',
      plantId: pot.plantId,
      save: { ...save, pots: { ...save.pots, [id]: waterPlant(pot, now) } },
    }
  }

  if (tool === 'shovel') {
    if (pot === null) return { kind: 'empty' }
    if (stage !== 'mature') return { kind: 'confirm-uproot', pot }

    return {
      kind: 'harvested',
      plantId: pot.plantId,
      save: {
        ...save,
        pots: { ...save.pots, [id]: null },
        harvestCounts: {
          ...save.harvestCounts,
          [pot.plantId]: (save.harvestCounts[pot.plantId] ?? 0) + 1,
        },
      },
    }
  }

  if (pot !== null) return { kind: stage === 'mature' ? 'mature' : 'growing' }
  const eligible = seedsForPot(save.seedCounts, id)
  const plantId = selectedSeed ?? eligible[0]
  if (!plantId || !eligible.includes(plantId)) {
    if (id !== 'hanging' && (save.seedCounts.pothos ?? 0) > 0)
      return { kind: 'wrong-pot' }
    return { kind: 'no-seeds' }
  }

  return {
    kind: 'planted',
    plantId,
    save: {
      ...save,
      seedCounts: {
        ...save.seedCounts,
        [plantId]: (save.seedCounts[plantId] ?? 0) - 1,
      },
      pots: { ...save.pots, [id]: { plantId, plantedAt: now } },
    },
  }
}

export function uprootPlant(
  save: GameSave,
  id: PotId,
  expected: PlantedPot,
  now: number,
): GardenResult {
  const pot = save.pots[id]
  if (pot?.plantId !== expected.plantId || pot.plantedAt !== expected.plantedAt)
    return { kind: 'pot-changed' }
  if (getPlantStage(pot, now) === 'mature') return { kind: 'mature' }

  return {
    kind: 'uprooted',
    plantId: pot.plantId,
    save: {
      ...save,
      pots: { ...save.pots, [id]: null },
      seedCounts: {
        ...save.seedCounts,
        [pot.plantId]: (save.seedCounts[pot.plantId] ?? 0) + 1,
      },
    },
  }
}
