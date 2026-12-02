import { isVine, needsHydroponics, needsLargePot } from './plants'
import type { PlantId } from './plants'

export const STARTING_COINS = 100 // Provisional value from the prototype.
export const STARTER_PLANT = 'rosie'
export const FLOOR_POT_IDS = ['left', 'center', 'right'] as const
export const LARGE_POT_SLOT = 'center'
export const LARGE_POT_PRICE = 100
export const HYDROPONIC_SLOT = 'hydroponic'
export const HYDROPONIC_PRICE = 120

export const HANGING_IDS = ['hanging', 'hangingLeft', 'hangingRight'] as const
export const SHARED_POT_IDS = [...FLOOR_POT_IDS, ...HANGING_IDS] as const
export const POT_IDS = [...SHARED_POT_IDS, HYDROPONIC_SLOT] as const
export function isHanging(
  id: (typeof POT_IDS)[number],
): id is (typeof HANGING_IDS)[number] {
  return HANGING_IDS.some((slot) => slot === id)
}
export const LAMP_PRICE = 40
export const CURTAIN_PRICE = 120
export const FLOOR_DECOR_PRICES = {
  stool: 100,
  teaTable: 140,
  yarnBall: 40,
  bench: 180,
} as const
export const BENCH_SLOT = 'left'
export type FloorDecoration = keyof typeof FLOOR_DECOR_PRICES
export function canPlantInPot(
  plantId: PlantId,
  potId: (typeof POT_IDS)[number],
  largePot = false,
) {
  const hydroponic = needsHydroponics(plantId)
  if (potId === HYDROPONIC_SLOT || hydroponic)
    return potId === HYDROPONIC_SLOT && hydroponic
  if (needsLargePot(plantId)) return largePot && potId === LARGE_POT_SLOT
  return !isVine(plantId) || isHanging(potId)
}
export const LAMP_HOOKS = ['left', 'center', 'right'] as const
export type LampHook = (typeof LAMP_HOOKS)[number]
export const HANGING_POT_PRICE = 60
