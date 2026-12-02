import { DEFAULT_DAYLIGHT, validMinutes } from '../game/config/daylight'
import { DEFAULT_AUDIO, validVolume } from '../game/config/audio'
import { CAT_BOND_MAX } from '../game/config/catBond'
import { isSceneId } from '../game/config/scenes'
import { DEFAULT_RESOLUTION, validResolution } from '../game/config/display'
import type { PersistStorage } from 'zustand/middleware'
import {
  BENCH_SLOT,
  canPlantInPot,
  HANGING_IDS,
  HYDROPONIC_SLOT,
  POT_IDS,
  LAMP_HOOKS,
  FLOOR_POT_IDS,
  STARTER_PLANT,
  STARTING_COINS,
} from '../game/config/economy'
import {
  isPlantId,
  needsHydroponics,
  needsLargePot,
} from '../game/config/plants'
import type { GameSave, PlantedPot, PlantQuantities, Pot } from '../game/types'

export const LEGACY_SAVE_KEY = 'balcony-garden-v1'
export const SAVE_KEY = 'balcony-garden-save'
export const SAVE_VERSION = 20

export function createInitialSave(): GameSave {
  return {
    scene: 'original',
    ownedScenes: ['original'],
    daylight: { ...DEFAULT_DAYLIGHT },
    language: 'vi',
    resolution: DEFAULT_RESOLUTION,
    lamps: [],
    curtain: 'not-owned',
    stool: 'not-owned',
    teaTable: 'not-owned',
    yarnBall: 'not-owned',
    bench: 'not-owned',
    catBond: 0,
    largePot: false,
    coins: STARTING_COINS,
    seedCounts: {},
    harvestCounts: {},
    unlockedPlantIds: [STARTER_PLANT],
    starterStep: 'offer',
    pots: { left: null, center: null, right: null },
    audio: { ...DEFAULT_AUDIO },
    audioMuted: false,
  }
}

export function writeRestartedSave(save: GameSave) {
  const storage = window.localStorage
  const legacy = storage.getItem(LEGACY_SAVE_KEY)
  const next = JSON.stringify({ state: save, version: SAVE_VERSION })

  // Replace the active save so other open tabs receive a normal save update.
  storage.removeItem(LEGACY_SAVE_KEY)
  try {
    storage.setItem(SAVE_KEY, next)
  } catch (error) {
    if (legacy !== null) storage.setItem(LEGACY_SAVE_KEY, legacy)
    throw error
  }
}

export function writeGiftSave(save: GameSave, current: GameSave) {
  const storage = window.localStorage
  const raw = storage.getItem(SAVE_KEY)
  if (
    raw !== null &&
    JSON.stringify(JSON.parse(raw).state) !== JSON.stringify(current)
  ) {
    throw new Error('Garden save changed in another tab')
  }
  storage.setItem(
    SAVE_KEY,
    JSON.stringify({ state: save, version: SAVE_VERSION }),
  )
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function giftRevisionIsCurrent(save: { giftRevision?: unknown }) {
  try {
    const raw = window.localStorage.getItem(SAVE_KEY)
    const stored = raw === null ? null : JSON.parse(raw)
    return stored?.state?.giftRevision === save.giftRevision
  } catch {
    return true
  }
}

function isNonnegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}

function isUuid(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(value)
  )
}

function validGiftTransfer(
  value: unknown,
  pots: Record<string, unknown>,
  largePot: boolean,
) {
  if (value === undefined) return true
  if (
    !isRecord(value) ||
    !isUuid(value.operationId) ||
    typeof value.accountCode !== 'string' ||
    !/^[A-F0-9]{12}$/.test(value.accountCode) ||
    !isPlantId(value.plantId)
  )
    return false

  const potId = POT_IDS.find((id) => id === value.potId)
  if (value.kind === 'send') {
    const pot = potId && pots[potId]
    return (
      isUuid(value.friendshipId) &&
      isRecord(pot) &&
      pot.plantId === value.plantId &&
      pot.plantedAt === value.plantedAt
    )
  }
  return (
    value.kind === 'claim' &&
    isUuid(value.giftId) &&
    (value.potId === null ||
      (potId !== undefined &&
        pots[potId] === null &&
        canPlantInPot(value.plantId, potId, largePot)))
  )
}

function isPlantQuantities(value: unknown): value is PlantQuantities {
  return (
    isRecord(value) &&
    Object.entries(value).every(
      ([id, count]) => isPlantId(id) && isNonnegativeInteger(count),
    )
  )
}

function isPot(value: unknown): boolean {
  if (value === null) return true
  if (
    !isRecord(value) ||
    !isPlantId(value.plantId) ||
    !isNonnegativeInteger(value.plantedAt)
  )
    return false
  if (value.wetUntil !== undefined && !isNonnegativeInteger(value.wetUntil))
    return false

  const checkpoint = value.growthCheckpoint
  return (
    checkpoint === undefined ||
    (isRecord(checkpoint) &&
      isNonnegativeInteger(checkpoint.at) &&
      checkpoint.at >= value.plantedAt &&
      typeof checkpoint.elapsedMs === 'number' &&
      Number.isFinite(checkpoint.elapsedMs) &&
      checkpoint.elapsedMs >= 0)
  )
}

function isGameSave(value: unknown): value is GameSave {
  if (!isRecord(value)) return false

  const { pots } = value
  return (
    (value.language === 'vi' || value.language === 'en') &&
    validResolution(value.resolution) &&
    isSceneId(value.scene) &&
    Array.isArray(value.ownedScenes) &&
    value.ownedScenes.every(isSceneId) &&
    value.ownedScenes.includes('original') &&
    value.ownedScenes.includes(value.scene) &&
    new Set(value.ownedScenes).size === value.ownedScenes.length &&
    isRecord(value.daylight) &&
    typeof value.daylight.enabled === 'boolean' &&
    validMinutes(value.daylight.dayMinutes) &&
    validMinutes(value.daylight.nightMinutes) &&
    isNonnegativeInteger(value.coins) &&
    isPlantQuantities(value.seedCounts) &&
    isPlantQuantities(value.harvestCounts) &&
    Array.isArray(value.unlockedPlantIds) &&
    value.unlockedPlantIds.every(isPlantId) &&
    value.unlockedPlantIds.includes(STARTER_PLANT) &&
    (value.starterStep === 'offer' ||
      value.starterStep === 'sow' ||
      value.starterStep === 'done') &&
    typeof value.largePot === 'boolean' &&
    isRecord(pots) &&
    FLOOR_POT_IDS.every((potId) => isPot(pots[potId])) &&
    HANGING_IDS.every((id) => !Object.hasOwn(pots, id) || isPot(pots[id])) &&
    (!Object.hasOwn(pots, HYDROPONIC_SLOT) || isPot(pots[HYDROPONIC_SLOT])) &&
    POT_IDS.every((id) => {
      const pot = pots[id]
      return (
        !isRecord(pot) ||
        !isPlantId(pot.plantId) ||
        (id !== HYDROPONIC_SLOT &&
          !needsHydroponics(pot.plantId) &&
          !needsLargePot(pot.plantId)) ||
        canPlantInPot(pot.plantId, id, value.largePot === true)
      )
    }) &&
    validGiftTransfer(value.giftTransfer, pots, value.largePot) &&
    (value.giftRevision === undefined ||
      typeof value.giftRevision === 'string') &&
    (value.giftTransfer === undefined ||
      (isRecord(value.giftTransfer) &&
        value.giftRevision === value.giftTransfer.operationId)) &&
    Array.isArray(value.lamps) &&
    value.lamps.every((hook) => LAMP_HOOKS.some((id) => id === hook)) &&
    new Set(value.lamps).size === value.lamps.length &&
    (value.curtain === 'not-owned' ||
      value.curtain === 'stored' ||
      value.curtain === 'installed') &&
    (value.stool === 'not-owned' ||
      value.stool === 'stored' ||
      value.stool === 'installed') &&
    (value.teaTable === 'not-owned' ||
      value.teaTable === 'stored' ||
      value.teaTable === 'installed') &&
    (value.yarnBall === 'not-owned' ||
      value.yarnBall === 'stored' ||
      value.yarnBall === 'installed') &&
    (value.bench === 'not-owned' ||
      value.bench === 'stored' ||
      (value.bench === 'installed' &&
        pots[BENCH_SLOT] === null &&
        (!isRecord(value.giftTransfer) ||
          value.giftTransfer.potId !== BENCH_SLOT))) &&
    isNonnegativeInteger(value.catBond) &&
    value.catBond <= CAT_BOND_MAX &&
    isRecord(value.audio) &&
    validVolume(value.audio.musicVolume) &&
    validVolume(value.audio.effectsVolume) &&
    typeof value.audioMuted === 'boolean'
  )
}

export function readGameSave(value: unknown): GameSave {
  if (!isGameSave(value)) throw new Error('Dữ liệu save không đúng định dạng.')
  return value
}

export function migrateSave(saved: unknown, fromVersion: number): GameSave {
  if (
    isRecord(saved) &&
    Number.isInteger(fromVersion) &&
    fromVersion >= 1 &&
    fromVersion < SAVE_VERSION
  ) {
    const next = { ...saved }
    if (fromVersion < 20 && next.starterStep === undefined)
      next.starterStep = 'done'
    if (fromVersion < 18) Object.assign(next, { bench: 'not-owned' })
    if (
      fromVersion < 17 &&
      isRecord(next.pots) &&
      Object.hasOwn(next.pots, HYDROPONIC_SLOT)
    ) {
      const pots = { ...next.pots }
      delete pots[HYDROPONIC_SLOT]
      next.pots = pots
    }
    if (fromVersion < 16) Object.assign(next, { largePot: false })
    if (fromVersion < 15) Object.assign(next, { catBond: 0 })
    if (fromVersion < 14) Object.assign(next, { yarnBall: 'not-owned' })
    if (fromVersion < 13) Object.assign(next, { teaTable: 'not-owned' })
    if (fromVersion < 12) Object.assign(next, { stool: 'not-owned' })
    if (fromVersion < 11)
      Object.assign(next, { scene: 'original', ownedScenes: ['original'] })
    if (fromVersion < 10) Object.assign(next, { curtain: 'not-owned' })
    if (fromVersion < 8) Object.assign(next, { resolution: DEFAULT_RESOLUTION })
    if (fromVersion < 7) Object.assign(next, { audio: { ...DEFAULT_AUDIO } })
    if (fromVersion < 6) Object.assign(next, { lamps: [] })
    if (fromVersion < 5) Object.assign(next, { language: 'vi' })
    if (fromVersion < 4) Object.assign(next, { daylight: DEFAULT_DAYLIGHT })
    if (fromVersion < 3 && isRecord(saved.pots)) {
      // V1 and v2 only had floor pots. A missing wetUntil means a dry plant.
      const { left, center, right } = saved.pots
      Object.assign(next, { pots: { left, center, right } })
    }
    const save = readGameSave(next)
    return fromVersion < 20 &&
      saved.starterStep === undefined &&
      isScaffoldSave(save)
      ? { ...save, starterStep: 'offer' }
      : save
  }
  throw new Error(`Phiên bản save ${fromVersion} chưa được hỗ trợ.`)
}

function migrateLegacyPot(value: unknown, now: number): Pot {
  if (value === null) return null
  if (!isRecord(value) || !isPlantId(value.type))
    throw new Error('Chậu prototype không hợp lệ.')

  const last = isNonnegativeInteger(value.last) ? value.last : undefined
  const age =
    typeof value.age === 'number' && Number.isFinite(value.age)
      ? Math.max(0, value.age)
      : undefined
  const plantedAt = isNonnegativeInteger(value.plantedAt)
    ? value.plantedAt
    : Math.max(0, (last ?? now) - Math.floor(age ?? 0))
  const pot: PlantedPot = { plantId: value.type, plantedAt }

  if (last !== undefined) {
    const at = Math.max(plantedAt, last)
    pot.growthCheckpoint = { at, elapsedMs: age ?? at - plantedAt }
    if (isNonnegativeInteger(value.wetUntil) && value.wetUntil > at)
      pot.wetUntil = value.wetUntil
  }
  return pot
}

export function migrateLegacySave(
  value: unknown,
  now: number,
  audioMuted = false,
): GameSave {
  if (
    !isRecord(value) ||
    !isNonnegativeInteger(value.coins) ||
    !Array.isArray(value.pots) ||
    value.pots.length !== FLOOR_POT_IDS.length
  ) {
    throw new Error('Save prototype không đúng định dạng.')
  }
  const seedCounts = value.seeds ?? {}
  const harvestCounts = value.flowers ?? {}
  if (!isPlantQuantities(seedCounts) || !isPlantQuantities(harvestCounts))
    throw new Error('Túi đồ prototype không đúng định dạng.')

  const save: GameSave = {
    ...createInitialSave(),
    coins: value.coins,
    seedCounts,
    harvestCounts,
    audioMuted,
    pots: {
      left: migrateLegacyPot(value.pots[0], now),
      center: migrateLegacyPot(value.pots[1], now),
      right: migrateLegacyPot(value.pots[2], now),
    },
  }
  return isScaffoldSave(save) ? save : { ...save, starterStep: 'done' }
}

function isScaffoldSave(save: GameSave): boolean {
  return (
    save.coins === STARTING_COINS &&
    save.unlockedPlantIds.length === 1 &&
    FLOOR_POT_IDS.every((id) => save.pots[id] === null) &&
    HANGING_IDS.every((id) => save.pots[id] === undefined) &&
    !save.largePot &&
    save.pots[HYDROPONIC_SLOT] === undefined &&
    save.bench === 'not-owned' &&
    Object.values(save.seedCounts).every((count) => count === 0) &&
    Object.values(save.harvestCounts).every((count) => count === 0)
  )
}

function readLegacyStorage(audioMuted?: boolean): GameSave | undefined {
  const raw = window.localStorage.getItem(LEGACY_SAVE_KEY)
  if (raw === null) return undefined

  try {
    return migrateLegacySave(JSON.parse(raw), Date.now(), audioMuted)
  } catch (error) {
    console.warn(
      'Không đọc được save prototype. Dữ liệu gốc được giữ lại.',
      error,
    )
    return undefined
  }
}

export const saveStorage: PersistStorage<unknown> = {
  getItem(name) {
    const raw = window.localStorage.getItem(name)
    if (raw === null) {
      const legacy = readLegacyStorage()
      return legacy ? { state: legacy, version: 1 } : null
    }

    const envelope: unknown = JSON.parse(raw)
    if (
      !isRecord(envelope) ||
      !isNonnegativeInteger(envelope.version) ||
      !Object.hasOwn(envelope, 'state')
    ) {
      throw new Error('Save thiếu phiên bản hoặc dữ liệu.')
    }
    const { state, version } = envelope
    if (version === 1) {
      const migrated = migrateSave(state, version)
      if (isScaffoldSave(migrated))
        return {
          state: readLegacyStorage(migrated.audioMuted) ?? migrated,
          version,
        }
    }
    return { state, version }
  },
  setItem(name, value) {
    try {
      // A tab that has not caught up yet must not write back a transferred plant.
      if (isRecord(value.state) && !giftRevisionIsCurrent(value.state)) return
      window.localStorage.setItem(name, JSON.stringify(value))
    } catch (error) {
      console.warn(
        'Không ghi được save. Thay đổi hiện chỉ có trong phiên này.',
        error,
      )
    }
  },
  removeItem(name) {
    window.localStorage.removeItem(name)
  },
}
