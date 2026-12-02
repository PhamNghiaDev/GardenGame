interface PlantDefinition {
  name: string
  seedPrice: number
  sellPrice: number
  sproutAfterMs: number
  leafyAfterMs?: number
  matureAfterMs: number
  hangingOnly?: true
  largePotOnly?: true
  hydroponicOnly?: true
  homeOnly?: true
  harvestName?: string
  flowersAtMaturity?: true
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
    flowersAtMaturity: true,
    seedPrice: 20,
    sellPrice: 60,
    sproutAfterMs: 20_000,
    matureAfterMs: 45_000,
    unlockPrice: 0,
  },
  pothos: { ...vineDefaults, name: 'Trầu bà lá tim' },
  'string-of-pearls': { ...vineDefaults, name: 'Chuỗi ngọc' },
  'string-of-hearts': { ...vineDefaults, name: 'Dây trái tim' },
  bougainvillea: { ...vineDefaults, name: 'Hoa giấy', flowersAtMaturity: true },
  'purple-bell-vine': {
    ...vineDefaults,
    name: 'Dây chuông tím',
    flowersAtMaturity: true,
  },
  'plant-2': {
    name: 'Oải hương',
    flowersAtMaturity: true,
    seedPrice: 30,
    sellPrice: 90,
    sproutAfterMs: 30_000,
    matureAfterMs: 60_000,
    unlockPrice: 150,
  },
  'plant-3': {
    name: 'Sen đá',
    seedPrice: 45,
    sellPrice: 135,
    sproutAfterMs: 45_000,
    matureAfterMs: 90_000,
    unlockPrice: 300,
  },
  'plant-4': {
    name: 'Dâu tây',
    flowersAtMaturity: true,
    seedPrice: 60,
    sellPrice: 180,
    sproutAfterMs: 60_000,
    matureAfterMs: 120_000,
    unlockPrice: 500,
  },
  'plant-5': {
    name: 'Dương xỉ',
    seedPrice: 80,
    sellPrice: 240,
    sproutAfterMs: 75_000,
    matureAfterMs: 150_000,
    unlockPrice: 800,
  },
  'dwarf-orange': {
    name: 'Cam lùn',
    harvestName: 'Quả cam',
    largePotOnly: true,
    homeOnly: true,
    seedPrice: 30,
    sellPrice: 90,
    sproutAfterMs: 30_000,
    leafyAfterMs: 80_000,
    matureAfterMs: 150_000,
    unlockPrice: 0,
  },
  lettuce: {
    name: 'Xà lách',
    hydroponicOnly: true,
    homeOnly: true,
    seedPrice: 25,
    sellPrice: 75,
    sproutAfterMs: 18_000,
    leafyAfterMs: 42_000,
    matureAfterMs: 70_000,
    unlockPrice: 0,
  },
} as const satisfies Record<string, PlantDefinition>

export type PlantId = keyof typeof PLANTS
export type VineId = {
  [K in PlantId]: (typeof PLANTS)[K] extends { hangingOnly: true } ? K : never
}[PlantId]
export function isVine(id: PlantId): id is VineId {
  return 'hangingOnly' in PLANTS[id]
}
export function needsLargePot(id: PlantId): boolean {
  return 'largePotOnly' in PLANTS[id]
}

export function needsHydroponics(id: PlantId): boolean {
  return 'hydroponicOnly' in PLANTS[id]
}

export function isHomeOnlyPlant(id: PlantId): boolean {
  return 'homeOnly' in PLANTS[id]
}

export function harvestName(id: PlantId) {
  const plant = PLANTS[id]
  return 'harvestName' in plant ? plant.harvestName : plant.name
}
export const PLANT_IDS = Object.keys(PLANTS) as PlantId[]

export function isPlantId(value: unknown): value is PlantId {
  return typeof value === 'string' && Object.hasOwn(PLANTS, value)
}
