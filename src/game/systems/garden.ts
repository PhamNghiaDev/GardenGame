import { POT_PRICE } from '../config/economy'
import { PLANTS, PLANT_IDS, isUnlocked } from '../config/plants'
import type { PlantId } from '../config/plants'
import type { GameSave, PotId, Tool } from '../types'
import { getPlantStage, waterPlant } from './growth'

type Changed =
  'bought' | 'sold' | 'planted' | 'watered' | 'harvested' | 'uprooted'
type Rejected =
  | 'locked'
  | 'low-coins'
  | 'no-harvest'
  | 'no-seeds'
  | 'empty'
  | 'growing'
  | 'mature'

export type GardenResult =
  | { kind: 'bought'; save: GameSave; plantId: null }
  | { kind: Changed; save: GameSave; plantId: PlantId }
  | { kind: Rejected }

export function buySeed(save: GameSave, plantId: PlantId): GardenResult {
  if (!isUnlocked(plantId, save.unlockedPlantIds)) return { kind: 'locked' }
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

export type ProductId = PlantId | 'pot'
export type ShopCart = Partial<Record<ProductId, number>>

export function cartTotal(cart: ShopCart): number {
  return PLANT_IDS.reduce(
    (sum, id) => sum + (cart[id] ?? 0) * PLANTS[id].seedPrice,
    (cart.pot ?? 0) * POT_PRICE,
  )
}

export function canAddProduct(
  total: number,
  id: ProductId,
  coins: number,
): boolean {
  return total + (id === 'pot' ? POT_PRICE : PLANTS[id].seedPrice) <= coins
}

// Validate the entire order before creating a single save update.
export function buyShopCart(save: GameSave, cart: ShopCart): GardenResult {
  const ids = PLANT_IDS.filter((id) => cart[id] !== undefined && cart[id] !== 0)
  const [firstId] = ids
  const pots = cart.pot ?? 0
  if (
    !Number.isSafeInteger(pots) ||
    pots < 0 ||
    !Number.isSafeInteger(save.sparePots + pots)
  )
    return { kind: 'locked' }
  if (!firstId && !pots) return { kind: 'empty' }
  if (
    ids.some((id) => {
      const quantity = cart[id] ?? 0
      return (
        !Number.isSafeInteger(quantity) ||
        quantity < 1 ||
        !isUnlocked(id, save.unlockedPlantIds)
      )
    })
  )
    return { kind: 'locked' }

  const total = cartTotal(cart)
  if (!Number.isSafeInteger(total) || save.coins < total)
    return { kind: 'low-coins' }

  const seedCounts = { ...save.seedCounts }
  for (const id of ids) seedCounts[id] = (seedCounts[id] ?? 0) + (cart[id] ?? 0)

  return {
    kind: 'bought',
    plantId: firstId ?? null,
    save: {
      ...save,
      coins: save.coins - total,
      sparePots: save.sparePots + pots,
      seedCounts,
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
  seed?: PlantId,
): GardenResult {
  const pot = save.pots[id]
  if (pot === undefined) return { kind: 'empty' }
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
    const mature = stage === 'mature'
    const inventory = mature ? 'harvestCounts' : 'seedCounts'

    return {
      kind: mature ? 'harvested' : 'uprooted',
      plantId: pot.plantId,
      save: {
        ...save,
        pots: { ...save.pots, [id]: null },
        [inventory]: {
          ...save[inventory],
          [pot.plantId]: (save[inventory][pot.plantId] ?? 0) + 1,
        },
      },
    }
  }

  if (pot !== null) return { kind: stage === 'mature' ? 'mature' : 'growing' }
  const plantId =
    seed ?? PLANT_IDS.find((plant) => (save.seedCounts[plant] ?? 0) > 0)
  if (!plantId || !(save.seedCounts[plantId] ?? 0)) return { kind: 'no-seeds' }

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
