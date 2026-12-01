interface PlantDefinition {
  name: string
  seedPrice: number
  sellPrice: number
  sproutAfterMs: number
  leafyAfterMs?: number
  matureAfterMs: number
  hangingOnly?: true
  unlockPrice: number
}

const vineDefaults = {
  hangingOnly: true,
  seedPrice: 30,
  sellPrice: 90,
  sproutAfterMs: 30_000,
  leafyAfterMs: 60_000,
  matureAfterMs: 90_000,
  unlockPrice: 0,
} as const

// Provisional balance for the scaffold. Rosie is the only starter plant.
export const PLANTS = {
  rosie: {
    name: 'Cúc Rosie',
    seedPrice: 20,
    sellPrice: 60,
    sproutAfterMs: 20_000,
    matureAfterMs: 45_000,
    unlockPrice: 0,
  },
  pothos: { ...vineDefaults, name: 'Trầu bà lá tim' },
  'string-of-pearls': { ...vineDefaults, name: 'Chuỗi ngọc' },
  'string-of-hearts': { ...vineDefaults, name: 'Dây trái tim' },
  bougainvillea: { ...vineDefaults, name: 'Hoa giấy' },
  'purple-bell-vine': { ...vineDefaults, name: 'Dây chuông tím' },
  'plant-2': {
    name: 'Loài cây 2 (tạm)',
    seedPrice: 30,
    sellPrice: 90,
    sproutAfterMs: 30_000,
    matureAfterMs: 60_000,
    unlockPrice: 150,
  },
  'plant-3': {
    name: 'Loài cây 3 (tạm)',
    seedPrice: 45,
    sellPrice: 135,
    sproutAfterMs: 45_000,
    matureAfterMs: 90_000,
    unlockPrice: 300,
  },
  'plant-4': {
    name: 'Loài cây 4 (tạm)',
    seedPrice: 60,
    sellPrice: 180,
    sproutAfterMs: 60_000,
    matureAfterMs: 120_000,
    unlockPrice: 500,
  },
  'plant-5': {
    name: 'Loài cây 5 (tạm)',
    seedPrice: 80,
    sellPrice: 240,
    sproutAfterMs: 75_000,
    matureAfterMs: 150_000,
    unlockPrice: 800,
  },
} as const satisfies Record<string, PlantDefinition>

export type PlantId = keyof typeof PLANTS
export type VineId = {
  [K in PlantId]: (typeof PLANTS)[K] extends { hangingOnly: true } ? K : never
}[PlantId]
export function isVine(id: PlantId): id is VineId {
  return 'hangingOnly' in PLANTS[id]
}
export const PLANT_IDS = Object.keys(PLANTS) as PlantId[]

export function isPlantId(value: unknown): value is PlantId {
  return typeof value === 'string' && Object.hasOwn(PLANTS, value)
}
