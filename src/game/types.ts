import type { DaylightSettings } from './config/daylight'
import type { AudioSettings } from './config/audio'
import type { Resolution } from './config/display'
import type { SceneId } from './config/scenes'
import type {
  FLOOR_POT_IDS,
  POT_IDS,
  HANGING_IDS,
  HYDROPONIC_SLOT,
  LampHook,
} from './config/economy'
import type { PlantId } from './config/plants'

export type PotId = (typeof POT_IDS)[number]
export type Tool = 'water' | 'shovel'
export type PlantStage = 'empty' | 'seed' | 'sprout' | 'leafy' | 'mature'

export interface GrowthCheckpoint {
  at: number
  elapsedMs: number
}

export interface PlantedPot {
  plantId: PlantId
  plantedAt: number
  growthCheckpoint?: GrowthCheckpoint
  wetUntil?: number
}

export type Pot = PlantedPot | null
export type PlantQuantities = Partial<Record<PlantId, number>>

export type Language = 'vi' | 'en'
export type DecorationState = 'not-owned' | 'stored' | 'installed'

export type GiftTransfer = {
  operationId: string
  accountCode: string
  plantId: PlantId
} & (
  | { kind: 'send'; friendshipId: string; potId: PotId; plantedAt: number }
  | { kind: 'claim'; giftId: string; potId: PotId | null }
)

export interface GameSave {
  scene: SceneId
  ownedScenes: SceneId[]
  language: Language
  resolution: Resolution
  daylight: DaylightSettings
  coins: number
  seedCounts: PlantQuantities
  harvestCounts: PlantQuantities
  unlockedPlantIds: PlantId[]
  starterStep: 'offer' | 'sow' | 'done'
  pots: Record<(typeof FLOOR_POT_IDS)[number], Pot> &
    Partial<Record<(typeof HANGING_IDS)[number] | typeof HYDROPONIC_SLOT, Pot>>
  lamps: LampHook[]
  curtain: DecorationState
  stool: DecorationState
  teaTable: DecorationState
  yarnBall: DecorationState
  bench: DecorationState
  catBond: number
  largePot: boolean
  audio: AudioSettings
  audioMuted: boolean
  giftTransfer?: GiftTransfer
  giftRevision?: string
}
