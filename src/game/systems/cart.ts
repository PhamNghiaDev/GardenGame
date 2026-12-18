import {
  CURTAIN_PRICE,
  FLOOR_DECOR_PRICES,
  HANGING_IDS,
  HANGING_POT_PRICE,
  HYDROPONIC_PRICE,
  HYDROPONIC_SLOT,
  LAMP_PRICE,
  LARGE_POT_PRICE,
  type FloorDecoration,
  type LampHook,
} from '../config/economy'
import { PLANTS, type PlantId } from '../config/plants'
import { SCENES, type SceneId } from '../config/scenes'
import type { GameSave } from '../types'
import {
  buyCurtain,
  buyFloorDecoration,
  buyHangingPot,
  buyHydroponicTube,
  buyLamp,
  buyLargePot,
  buySeed,
  chooseScene,
  isSeedUnlocked,
  unlockPlant,
  type GardenResult,
} from './garden'

export const MAX_SEEDS_PER_ORDER = 99

export type CartItem =
  | { kind: 'seed'; id: PlantId }
  | { kind: 'unlock'; id: PlantId }
  | { kind: 'hanging-pot' }
  | { kind: 'large-pot' }
  | { kind: 'hydroponic' }
  | { kind: 'curtain' }
  | { kind: 'lamp'; hook: LampHook }
  | { kind: 'decor'; id: FloorDecoration }
  | { kind: 'scene'; id: SceneId }

export interface CartLine {
  item: CartItem
  quantity: number
}

export type CheckoutResult =
  | { kind: 'paid'; save: GameSave }
  | { kind: 'low-coins' }
  | { kind: 'unavailable' }

export function cartKey(item: CartItem) {
  if ('id' in item) return `${item.kind}:${item.id}`
  return item.kind === 'lamp' ? `lamp:${item.hook}` : item.kind
}

export function itemPrice(item: CartItem): number {
  switch (item.kind) {
    case 'seed':
      return PLANTS[item.id].seedPrice
    case 'unlock':
      return PLANTS[item.id].unlockPrice
    case 'hanging-pot':
      return HANGING_POT_PRICE
    case 'large-pot':
      return LARGE_POT_PRICE
    case 'hydroponic':
      return HYDROPONIC_PRICE
    case 'curtain':
      return CURTAIN_PRICE
    case 'lamp':
      return LAMP_PRICE
    case 'decor':
      return FLOOR_DECOR_PRICES[item.id]
    case 'scene':
      return SCENES[item.id].price
  }
}

/** How many of an item the shop can still sell to this garden. */
export function availableQuantity(save: GameSave, item: CartItem): number {
  switch (item.kind) {
    case 'seed':
      return isSeedUnlocked(save, item.id) ? MAX_SEEDS_PER_ORDER : 0
    case 'unlock':
      // Seeds gated by a pot unlock with that pot, never on their own.
      return !isSeedUnlocked(save, item.id) && PLANTS[item.id].unlockPrice > 0
        ? 1
        : 0
    case 'hanging-pot':
      return HANGING_IDS.filter((id) => save.pots[id] === undefined).length
    case 'large-pot':
      return save.largePot ? 0 : 1
    case 'hydroponic':
      return save.pots[HYDROPONIC_SLOT] === undefined ? 1 : 0
    case 'curtain':
      return save.curtain === 'not-owned' ? 1 : 0
    case 'lamp':
      return save.lamps.includes(item.hook) ? 0 : 1
    case 'decor':
      return save[item.id] === 'not-owned' ? 1 : 0
    case 'scene':
      return save.ownedScenes.includes(item.id) ? 0 : 1
  }
}

export function addToCart(
  save: GameSave,
  cart: readonly CartLine[],
  item: CartItem,
): CartLine[] {
  const key = cartKey(item)
  const line = cart.find((entry) => cartKey(entry.item) === key)
  if ((line?.quantity ?? 0) >= availableQuantity(save, item)) return [...cart]
  if (!line) return [...cart, { item, quantity: 1 }]
  return cart.map((entry) =>
    entry === line ? { item, quantity: entry.quantity + 1 } : entry,
  )
}

export function removeFromCart(
  cart: readonly CartLine[],
  item: CartItem,
): CartLine[] {
  const key = cartKey(item)
  return cart.flatMap((line) => {
    if (cartKey(line.item) !== key) return [line]
    return line.quantity > 1
      ? [{ item: line.item, quantity: line.quantity - 1 }]
      : []
  })
}

export function cartTotal(cart: readonly CartLine[]) {
  return cart.reduce(
    (total, { item, quantity }) => total + itemPrice(item) * quantity,
    0,
  )
}

function buyOne(save: GameSave, item: CartItem): GardenResult {
  switch (item.kind) {
    case 'seed':
      return buySeed(save, item.id)
    case 'unlock':
      return unlockPlant(save, item.id)
    case 'hanging-pot':
      return buyHangingPot(save)
    case 'large-pot':
      return buyLargePot(save)
    case 'hydroponic':
      return buyHydroponicTube(save)
    case 'curtain':
      return buyCurtain(save)
    case 'lamp':
      return buyLamp(save, item.hook)
    case 'decor':
      return buyFloorDecoration(save, item.id)
    case 'scene':
      return chooseScene(save, item.id)
  }
}

/** Buys the whole cart, or nothing at all. */
export function checkout(
  save: GameSave,
  cart: readonly CartLine[],
): CheckoutResult {
  if (cart.length === 0) return { kind: 'unavailable' }
  if (cartTotal(cart) > save.coins) return { kind: 'low-coins' }
  let next = save
  for (const { item, quantity } of cart) {
    if (quantity > availableQuantity(next, item)) return { kind: 'unavailable' }
    for (let count = 0; count < quantity; count++) {
      const result = buyOne(next, item)
      if (!('save' in result)) return { kind: 'unavailable' }
      next = result.save
    }
  }
  return { kind: 'paid', save: next }
}
