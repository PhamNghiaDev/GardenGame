import {
  isVine,
  needsHydroponics,
  needsLargePot,
  PLANTS,
  PLANT_IDS,
} from '../config/plants'
import type { PlantId } from '../config/plants'
import { SCENES, type SceneId } from '../config/scenes'
import type { GameSave, PlantedPot, PotId, Tool } from '../types'
import { getPlantStage, waterPlant } from './growth'

import {
  BENCH_SLOT,
  canPlantInPot,
  CURTAIN_PRICE,
  HANGING_POT_PRICE,
  HANGING_IDS,
  HYDROPONIC_PRICE,
  HYDROPONIC_SLOT,
  LARGE_POT_PRICE,
  isHanging,
  LAMP_PRICE,
  FLOOR_DECOR_PRICES,
  FLOOR_POT_IDS,
  POT_IDS,
  STARTER_PLANT,
  type FloorDecoration,
  type LampHook,
} from '../config/economy'

export function canClaimStarterSeed(save: GameSave) {
  return (
    save.starterStep === 'offer' &&
    Object.values(save.seedCounts).every((count) => count === 0) &&
    POT_IDS.every((id) => !save.pots[id])
  )
}

export function claimStarterSeed(save: GameSave): GameSave {
  if (!canClaimStarterSeed(save)) return save
  return {
    ...save,
    starterStep: 'sow',
    seedCounts: { ...save.seedCounts, [STARTER_PLANT]: 1 },
  }
}

export function starterSowSlot(save: GameSave, preferred: PotId | null) {
  if (save.starterStep !== 'sow' || (save.seedCounts[STARTER_PLANT] ?? 0) === 0)
    return undefined
  const available = FLOOR_POT_IDS.filter(
    (id) =>
      save.pots[id] === null &&
      !isPotBlockedByBench(save, id) &&
      save.giftTransfer?.potId !== id,
  )
  return available.find((id) => id === preferred) ?? available[0]
}

export function buyHangingPot(save: GameSave): GardenResult {
  const slot = HANGING_IDS.find((id) => save.pots[id] === undefined)
  if (!slot) return { kind: 'already-owned' }
  if (save.coins < HANGING_POT_PRICE) return { kind: 'low-coins' }
  return {
    kind: 'bought-pot',
    save: {
      ...save,
      coins: save.coins - HANGING_POT_PRICE,
      pots: { ...save.pots, [slot]: null },
    },
  }
}

export function buyLargePot(save: GameSave): GardenResult {
  if (save.largePot) return { kind: 'large-pot-owned' }
  if (save.coins < LARGE_POT_PRICE) return { kind: 'low-coins' }
  return {
    kind: 'bought-large-pot',
    save: { ...save, largePot: true, coins: save.coins - LARGE_POT_PRICE },
  }
}

export function buyHydroponicTube(save: GameSave): GardenResult {
  if (save.pots[HYDROPONIC_SLOT] !== undefined)
    return { kind: 'hydroponic-owned' }
  if (save.coins < HYDROPONIC_PRICE) return { kind: 'low-coins' }
  return {
    kind: 'bought-hydroponic',
    save: {
      ...save,
      coins: save.coins - HYDROPONIC_PRICE,
      pots: { ...save.pots, [HYDROPONIC_SLOT]: null },
    },
  }
}

export function buyLamp(save: GameSave, hook: LampHook): GardenResult {
  if (save.lamps.includes(hook)) return { kind: 'occupied-hook' }
  if (save.coins < LAMP_PRICE) return { kind: 'low-coins' }
  return {
    kind: 'bought-lamp',
    save: {
      ...save,
      coins: save.coins - LAMP_PRICE,
      lamps: [...save.lamps, hook],
    },
  }
}

export function buyCurtain(save: GameSave): GardenResult {
  if (save.curtain !== 'not-owned') return { kind: 'curtain-owned' }
  if (save.coins < CURTAIN_PRICE) return { kind: 'low-coins' }
  return {
    kind: 'bought-curtain',
    save: {
      ...save,
      coins: save.coins - CURTAIN_PRICE,
      curtain: 'installed',
    },
  }
}

export function setCurtainInstalled(
  save: GameSave,
  installed: boolean,
): GardenResult {
  if (save.curtain === 'not-owned') return { kind: 'curtain-not-owned' }
  const curtain = installed ? 'installed' : 'stored'
  return {
    kind: installed ? 'installed-curtain' : 'stored-curtain',
    save: save.curtain === curtain ? save : { ...save, curtain },
  }
}

export function buyFloorDecoration(
  save: GameSave,
  decoration: FloorDecoration,
): GardenResult {
  if (save[decoration] !== 'not-owned')
    return { kind: 'floor-decor-owned', decoration }
  const price = FLOOR_DECOR_PRICES[decoration]
  if (save.coins < price) return { kind: 'low-coins' }
  const state =
    decoration === 'bench' && !canPlaceBench(save) ? 'stored' : 'installed'
  return {
    kind: 'bought-floor-decor',
    decoration,
    save: { ...save, coins: save.coins - price, [decoration]: state },
  }
}

export function canPlaceBench(save: Pick<GameSave, 'pots' | 'giftTransfer'>) {
  return (
    save.pots[BENCH_SLOT] === null && save.giftTransfer?.potId !== BENCH_SLOT
  )
}

export function isPotBlockedByBench(save: Pick<GameSave, 'bench'>, id: PotId) {
  return id === BENCH_SLOT && save.bench === 'installed'
}

export function setFloorDecorationPlaced(
  save: GameSave,
  decoration: FloorDecoration,
  placed: boolean,
): GardenResult {
  if (save[decoration] === 'not-owned')
    return { kind: 'floor-decor-not-owned', decoration }
  if (decoration === 'bench' && placed && !canPlaceBench(save))
    return { kind: 'bench-needs-empty-pot' }
  const state = placed ? 'installed' : 'stored'
  return {
    kind: placed ? 'placed-floor-decor' : 'stored-floor-decor',
    decoration,
    save: save[decoration] === state ? save : { ...save, [decoration]: state },
  }
}

type Changed =
  | 'unlocked'
  | 'bought'
  | 'sold'
  | 'planted'
  | 'watered'
  | 'harvested'
  | 'uprooted'
type Rejected =
  | 'occupied-hook'
  | 'already-owned'
  | 'plant-unlocked'
  | 'curtain-owned'
  | 'curtain-not-owned'
  | 'pot-locked'
  | 'large-pot-owned'
  | 'large-pot-locked'
  | 'hydroponic-owned'
  | 'hydroponic-locked'
  | 'locked'
  | 'low-coins'
  | 'no-harvest'
  | 'no-seeds'
  | 'wrong-pot'
  | 'wrong-large-pot'
  | 'wrong-hydroponic'
  | 'hydroponic-requires-lettuce'
  | 'empty'
  | 'growing'
  | 'mature'
  | 'pot-changed'
  | 'gift-pending'
  | 'bench-needs-empty-pot'
  | 'pot-replaced-by-bench'

export type GardenResult =
  | { kind: 'bought-scene' | 'selected-scene'; save: GameSave; scene: SceneId }
  | { kind: 'bought-pot'; save: GameSave }
  | { kind: 'bought-large-pot'; save: GameSave }
  | { kind: 'bought-hydroponic'; save: GameSave }
  | { kind: 'bought-lamp'; save: GameSave }
  | { kind: 'bought-curtain'; save: GameSave }
  | { kind: 'installed-curtain'; save: GameSave }
  | { kind: 'stored-curtain'; save: GameSave }
  | {
      kind: 'bought-floor-decor' | 'placed-floor-decor' | 'stored-floor-decor'
      save: GameSave
      decoration: FloorDecoration
    }
  | {
      kind: 'floor-decor-owned' | 'floor-decor-not-owned'
      decoration: FloorDecoration
    }
  | { kind: Changed; save: GameSave; plantId: PlantId }
  | { kind: Rejected }
  | { kind: 'confirm-uproot'; pot: PlantedPot }

export function isSeedUnlocked(save: GameSave, id: PlantId) {
  if (needsHydroponics(id)) return save.pots[HYDROPONIC_SLOT] !== undefined
  if (needsLargePot(id)) return save.largePot
  return isVine(id)
    ? save.pots.hanging !== undefined
    : save.unlockedPlantIds.includes(id)
}

export function chooseScene(save: GameSave, scene: SceneId): GardenResult {
  if (save.ownedScenes.includes(scene)) {
    return {
      kind: 'selected-scene',
      scene,
      save: save.scene === scene ? save : { ...save, scene },
    }
  }
  const price = SCENES[scene].price
  if (save.coins < price) return { kind: 'low-coins' }
  return {
    kind: 'bought-scene',
    scene,
    save: {
      ...save,
      coins: save.coins - price,
      scene,
      ownedScenes: [...save.ownedScenes, scene],
    },
  }
}

export function unlockPlant(save: GameSave, plantId: PlantId): GardenResult {
  if (isSeedUnlocked(save, plantId)) return { kind: 'plant-unlocked' }
  if (needsHydroponics(plantId)) return { kind: 'hydroponic-locked' }
  if (needsLargePot(plantId)) return { kind: 'large-pot-locked' }
  if (isVine(plantId)) return { kind: 'pot-locked' }
  const price = PLANTS[plantId].unlockPrice
  if (save.coins < price) return { kind: 'low-coins' }
  return {
    kind: 'unlocked',
    plantId,
    save: {
      ...save,
      coins: save.coins - price,
      unlockedPlantIds: [...save.unlockedPlantIds, plantId],
    },
  }
}

export function seedsForPot(
  counts: GameSave['seedCounts'],
  id: PotId,
  largePot = false,
) {
  return PLANT_IDS.filter(
    (plant) => (counts[plant] ?? 0) > 0 && canPlantInPot(plant, id, largePot),
  )
}

export function buySeed(save: GameSave, plantId: PlantId): GardenResult {
  if (!isSeedUnlocked(save, plantId)) {
    if (needsHydroponics(plantId)) return { kind: 'hydroponic-locked' }
    return { kind: needsLargePot(plantId) ? 'large-pot-locked' : 'locked' }
  }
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
  if (isPotBlockedByBench(save, id)) return { kind: 'pot-replaced-by-bench' }
  if (save.giftTransfer?.potId === id) return { kind: 'gift-pending' }
  const pot = save.pots[id]
  if (pot === undefined)
    return { kind: id === HYDROPONIC_SLOT ? 'hydroponic-locked' : 'pot-locked' }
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
  const eligible = seedsForPot(save.seedCounts, id, save.largePot)
  const plantId = selectedSeed ?? eligible[0]
  if (!plantId || !eligible.includes(plantId)) {
    if (id === HYDROPONIC_SLOT) return { kind: 'hydroponic-requires-lettuce' }
    if (
      (!selectedSeed || needsHydroponics(selectedSeed)) &&
      PLANT_IDS.some(
        (seed) => needsHydroponics(seed) && (save.seedCounts[seed] ?? 0) > 0,
      )
    )
      return { kind: 'wrong-hydroponic' }
    if (
      (!selectedSeed || needsLargePot(selectedSeed)) &&
      PLANT_IDS.some(
        (seed) =>
          needsLargePot(seed) &&
          (save.seedCounts[seed] ?? 0) > 0 &&
          !canPlantInPot(seed, id, save.largePot),
      )
    )
      return { kind: 'wrong-large-pot' }
    if (
      !isHanging(id) &&
      PLANT_IDS.some((seed) => isVine(seed) && (save.seedCounts[seed] ?? 0) > 0)
    )
      return { kind: 'wrong-pot' }
    return { kind: 'no-seeds' }
  }

  return {
    kind: 'planted',
    plantId,
    save: {
      ...save,
      starterStep: 'done',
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
  if (isPotBlockedByBench(save, id)) return { kind: 'pot-replaced-by-bench' }
  if (save.giftTransfer?.potId === id) return { kind: 'gift-pending' }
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
