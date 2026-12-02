import { describe, expect, it, vi } from 'vitest'
import { DEFAULT_AUDIO } from '../game/config/audio'
import { DEFAULT_RESOLUTION, FULL_RESOLUTIONS } from '../game/config/display'
import { PLANTS } from '../game/config/plants'
import { getGrowthElapsed, getPlantStage } from '../game/systems/growth'
import {
  createInitialSave,
  readGameSave,
  migrateLegacySave,
  migrateSave,
  LEGACY_SAVE_KEY,
  SAVE_KEY,
  SAVE_VERSION,
  saveStorage,
  writeGiftSave,
  writeRestartedSave,
} from './save'

const now = Date.UTC(2026, 0, 1)

describe('restart save', () => {
  it.each([false, true])(
    'replaces only game data and rolls back a failed write (%s)',
    (writeFails) => {
      const previous = JSON.stringify({
        version: SAVE_VERSION,
        state: { ...createInitialSave(), coins: 250 },
      })
      const data = new Map([
        [SAVE_KEY, previous],
        [LEGACY_SAVE_KEY, 'old prototype progress'],
        ['unrelated', 'keep'],
      ])
      vi.stubGlobal('window', {
        localStorage: {
          getItem: (key: string) => data.get(key) ?? null,
          removeItem: (key: string) => data.delete(key),
          setItem: (key: string, value: string) => {
            if (writeFails && key === SAVE_KEY) throw new Error('Storage full')
            data.set(key, value)
          },
        },
      })
      const fresh = createInitialSave()
      try {
        if (writeFails) {
          expect(() => writeRestartedSave(fresh)).toThrow('Storage full')
          expect(data.get(SAVE_KEY)).toBe(previous)
          expect(data.get(LEGACY_SAVE_KEY)).toBe('old prototype progress')
        } else {
          writeRestartedSave(fresh)
          expect(data.get(SAVE_KEY)).toBe(
            JSON.stringify({ state: fresh, version: SAVE_VERSION }),
          )
          expect(data.has(LEGACY_SAVE_KEY)).toBe(false)
        }
        expect(data.get('unrelated')).toBe('keep')
      } finally {
        vi.unstubAllGlobals()
      }
    },
  )
})

describe('save migrations', () => {
  it('keeps v1 game data and audio settings', () => {
    const { audio, resolution, ...v1 } = {
      ...createInitialSave(),
      coins: 140,
      audioMuted: true,
    }
    expect(migrateSave(v1, 1)).toEqual({ ...v1, audio, resolution })
    expect(() => migrateSave(v1, 99)).toThrow()
  })

  it('imports legacy balances, inventories, wet progress and plantedAt-only pots', () => {
    const save = migrateLegacySave(
      {
        coins: 35,
        seeds: { rosie: 2 },
        flowers: { rosie: 3 },
        pots: [
          { type: 'rosie', age: 12_000.5, last: now, wetUntil: now + 5_000 },
          { type: 'rosie', plantedAt: now - PLANTS.rosie.matureAfterMs },
          null,
        ],
      },
      now,
      true,
    )

    expect(save.coins).toBe(35)
    expect(save.seedCounts.rosie).toBe(2)
    expect(save.harvestCounts.rosie).toBe(3)
    expect(save.audioMuted).toBe(true)
    expect(save.audio).toEqual(DEFAULT_AUDIO)
    expect(save.resolution).toBe(DEFAULT_RESOLUTION)
    expect(save.pots.right).toBeNull()
    const wet = save.pots.left
    if (!wet) throw new Error('Missing migrated plant')
    expect(getGrowthElapsed(wet, now + 1_000)).toBeCloseTo(13_300.5)
    expect(getPlantStage(save.pots.center, now)).toBe('mature')
  })

  it('rejects incomplete or invalid prototype data', () => {
    expect(() => migrateLegacySave({ coins: 35, pots: [null] }, now)).toThrow()
    expect(() =>
      migrateLegacySave(
        { coins: 35, seeds: { rosie: -1 }, pots: [null, null, null] },
        now,
      ),
    ).toThrow()
  })
})

it('migrates a v2 garden with its original three slots and preserves purchased slots on v3 reload', () => {
  const { audio, resolution, ...old } = {
    ...createInitialSave(),
    coins: 87,
    seedCounts: { rosie: 3 },
    harvestCounts: { rosie: 1 },
    audioMuted: true,
    pots: {
      left: {
        plantId: 'rosie',
        plantedAt: now,
        growthCheckpoint: { at: now, elapsedMs: 10 },
      },
      center: null,
      right: null,
    },
  }
  const migrated = migrateSave(old, 2)
  expect(migrated).toEqual({ ...old, audio, resolution })
  expect(migrated.pots.hanging).toBeUndefined()
  for (const hanging of [null, old.pots.left]) {
    const purchased = { ...migrated, pots: { ...migrated.pots, hanging } }
    expect(readGameSave(JSON.parse(JSON.stringify(purchased)))).toEqual(
      purchased,
    )
  }
})

it('upgrades v3 without losing hanging plants and round-trips disabled custom lighting', () => {
  const v3 = {
    coins: 10,
    seedCounts: { rosie: 1 },
    harvestCounts: {},
    unlockedPlantIds: ['rosie'],
    audioMuted: true,
    pots: {
      left: null,
      center: null,
      right: null,
      hanging: { plantId: 'pothos', plantedAt: now },
    },
  }
  const migrated = migrateSave(v3, 3)
  expect(migrated).toEqual({
    ...v3,
    scene: 'original',
    ownedScenes: ['original'],
    lamps: [],
    curtain: 'not-owned',
    stool: 'not-owned',
    teaTable: 'not-owned',
    yarnBall: 'not-owned',
    bench: 'not-owned',
    catBond: 0,
    largePot: false,
    starterStep: 'done',
    audio: DEFAULT_AUDIO,
    resolution: DEFAULT_RESOLUTION,
    language: 'vi',
    daylight: { enabled: true, dayMinutes: 15, nightMinutes: 10 },
  })
  const custom = {
    ...migrated,
    daylight: { enabled: false, dayMinutes: 2, nightMinutes: 5 },
  }
  expect(readGameSave(JSON.parse(JSON.stringify(custom)))).toEqual(custom)
  expect(() =>
    readGameSave({
      ...custom,
      daylight: { ...custom.daylight, nightMinutes: 0 },
    }),
  ).toThrow()
})

it('defaults a v4 garden to Vietnamese and restores English without changing progress', () => {
  const v4 = {
    coins: 12,
    daylight: { enabled: false, dayMinutes: 2, nightMinutes: 7 },
    seedCounts: { rosie: 3 },
    harvestCounts: { pothos: 1 },
    unlockedPlantIds: ['rosie'],
    pots: {
      left: null,
      center: null,
      right: null,
      hanging: { plantId: 'pothos', plantedAt: now },
    },
    audioMuted: true,
  }
  const migrated = {
    ...v4,
    scene: 'original',
    ownedScenes: ['original'],
    lamps: [],
    curtain: 'not-owned',
    stool: 'not-owned',
    teaTable: 'not-owned',
    yarnBall: 'not-owned',
    bench: 'not-owned',
    catBond: 0,
    largePot: false,
    starterStep: 'done',
    language: 'vi',
    audio: DEFAULT_AUDIO,
    resolution: DEFAULT_RESOLUTION,
  }
  expect(migrateSave(v4, 4)).toEqual(migrated)
  expect(
    readGameSave(JSON.parse(JSON.stringify({ ...migrated, language: 'en' }))),
  ).toEqual({ ...migrated, language: 'en' })
})

it('preserves the v5 hanging plant and restores expanded slots and selected lamps', () => {
  const vine = { plantId: 'pothos', plantedAt: 0 } as const
  const pots = {
    ...createInitialSave().pots,
    hanging: vine,
    hangingLeft: vine,
    hangingRight: vine,
  }
  const { audio, lamps, resolution, ...v5 } = {
    ...createInitialSave(),
    pots: { ...createInitialSave().pots, hanging: vine },
    language: 'en',
  }
  expect(migrateSave(v5, 5)).toEqual({ ...v5, lamps, audio, resolution })
  const expanded = {
    ...v5,
    audio,
    resolution,
    pots,
    lamps: ['right', 'left', 'center'],
  }
  expect(readGameSave(JSON.parse(JSON.stringify(expanded)))).toEqual(expanded)
  expect(() =>
    readGameSave({ ...expanded, lamps: ['right', 'right'] }),
  ).toThrow()
})

it('adds independent audio defaults to v6 without changing mute or garden progress', () => {
  const { audio, resolution, ...defaults } = createInitialSave()
  const v6 = {
    ...defaults,
    coins: 247,
    audioMuted: true,
    language: 'en',
    daylight: { enabled: false, dayMinutes: 2, nightMinutes: 4 },
    pots: {
      ...defaults.pots,
      hanging: {
        plantId: 'pothos',
        plantedAt: now,
        growthCheckpoint: { at: now + 1000, elapsedMs: 1000 },
      },
    },
    lamps: ['right'],
    seedCounts: { rosie: 2 },
    harvestCounts: { pothos: 1 },
    unlockedPlantIds: ['rosie', 'pothos'],
  }
  const migrated = migrateSave(v6, 6)
  expect(migrated).toEqual({ ...v6, audio, resolution })
  const custom = { ...migrated, audio: { musicVolume: 0, effectsVolume: 100 } }
  expect(readGameSave(JSON.parse(JSON.stringify(custom)))).toEqual(custom)
})

it.each([-1, 101, 12.5, NaN, '65'])(
  'rejects invalid audio settings (%s)',
  (volume) => {
    const save = createInitialSave()
    for (const channel of ['musicVolume', 'effectsVolume'] as const) {
      expect(() =>
        readGameSave({ ...save, audio: { ...save.audio, [channel]: volume } }),
      ).toThrow()
    }
  },
)

it('adds Auto to a v7 save and preserves progress when saving any Full resolution', () => {
  const { resolution, ...defaults } = createInitialSave()
  const v7 = {
    ...defaults,
    coins: 247,
    language: 'en',
    daylight: { enabled: false, dayMinutes: 2, nightMinutes: 4 },
    audio: { musicVolume: 0, effectsVolume: 42 },
    audioMuted: true,
    pots: {
      ...defaults.pots,
      hanging: {
        plantId: 'pothos',
        plantedAt: now,
        growthCheckpoint: { at: now + 1000, elapsedMs: 1000 },
      },
    },
    lamps: ['right'],
    seedCounts: { rosie: 2 },
    harvestCounts: { pothos: 1 },
    unlockedPlantIds: ['rosie', 'pothos'],
  }
  const migrated = migrateSave(v7, 7)
  expect(migrated).toEqual({ ...v7, resolution })
  expect(migrated.resolution).toBe(DEFAULT_RESOLUTION)
  for (const { width } of FULL_RESOLUTIONS) {
    const custom = { ...migrated, resolution: width }
    expect(readGameSave(JSON.parse(JSON.stringify(custom)))).toEqual(custom)
  }
})

it.each([1920, '640', '720p', null])(
  'rejects unsupported resolutions (%s)',
  (resolution) => {
    expect(() => readGameSave({ ...createInitialSave(), resolution })).toThrow()
  },
)

it('preserves the v8 resolution, garden, and audio when adding gift transfers', () => {
  const v8 = {
    ...createInitialSave(),
    resolution: 640,
    coins: 280,
    language: 'en',
    audio: { musicVolume: 0, effectsVolume: 12 },
    pots: { left: null, center: null, right: null, hanging: null },
    lamps: ['right'],
    harvestCounts: { rosie: 3 },
  }
  expect(migrateSave(v8, 8)).toEqual(v8)
})

it('restores a pending gift with its operation ID', () => {
  const pending = {
    ...createInitialSave(),
    giftRevision: '10000000-0000-4000-8000-000000000001',
    giftTransfer: {
      kind: 'claim',
      operationId: '10000000-0000-4000-8000-000000000001',
      accountCode: 'AAAAAAAAAAAA',
      giftId: '20000000-0000-4000-8000-000000000001',
      plantId: 'pothos',
      potId: null,
    },
  }
  expect(readGameSave(JSON.parse(JSON.stringify(pending)))).toEqual(pending)
  expect(() =>
    readGameSave({
      ...pending,
      giftTransfer: { ...pending.giftTransfer, potId: 'hanging' },
    }),
  ).toThrow()
})

it('migrates a v9 garden and pending gift without changing its plants, lamps, gold, or settings', () => {
  const { curtain, ...defaults } = createInitialSave()
  const operationId = '10000000-0000-4000-8000-000000000001'
  const v9 = {
    ...defaults,
    lamps: ['center', 'right'],
    coins: 462,
    language: 'en',
    resolution: 640,
    harvestCounts: { rosie: 4 },
    pots: {
      ...defaults.pots,
      hanging: { plantId: 'pothos', plantedAt: now },
    },
    giftRevision: operationId,
    giftTransfer: {
      kind: 'claim',
      operationId,
      accountCode: 'AAAAAAAAAAAA',
      giftId: '20000000-0000-4000-8000-000000000001',
      plantId: 'pothos',
      potId: null,
    },
  }
  const migrated = migrateSave(v9, 9)
  expect(curtain).toBe('not-owned')
  expect(migrated).toEqual({ ...v9, curtain })
  for (const state of ['installed', 'stored']) {
    const saved = { ...migrated, curtain: state }
    expect(readGameSave(JSON.parse(JSON.stringify(saved)))).toEqual(saved)
  }
  expect(() => readGameSave({ ...migrated, curtain: 'unknown' })).toThrow()
})

it('keeps a gift reservation when a stale tab tries to save', () => {
  const initial = createInitialSave()
  const values = new Map<string, string>()
  vi.stubGlobal('window', {
    localStorage: {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    },
  })
  try {
    const revision = '10000000-0000-4000-8000-000000000001'
    const pending = {
      ...initial,
      giftRevision: revision,
      giftTransfer: {
        kind: 'claim',
        operationId: revision,
        giftId: '20000000-0000-4000-8000-000000000001',
        accountCode: 'AAAAAAAAAAAA',
        plantId: 'rosie',
        potId: null,
      } as const,
    }
    writeGiftSave(pending, initial)
    saveStorage.setItem(SAVE_KEY, { state: initial, version: SAVE_VERSION })
    expect(saveStorage.getItem(SAVE_KEY)).toEqual({
      state: pending,
      version: SAVE_VERSION,
    })
    expect(() => writeGiftSave(initial, initial)).toThrow('Garden save changed')
  } finally {
    vi.unstubAllGlobals()
  }
})
it('upgrades v10 with only the original scene and persists ownership independently of the equipped scene', () => {
  const { scene, ownedScenes, ...previous } = createInitialSave()
  const v10 = {
    ...previous,
    coins: 317,
    unlockedPlantIds: ['rosie', 'plant-2'],
    pots: { ...previous.pots, left: { plantId: 'plant-2', plantedAt: now } },
  }
  const migrated = migrateSave(v10, 10)
  expect(migrated).toEqual({ ...v10, scene, ownedScenes })
  const equipped = {
    ...migrated,
    scene: 'lantern-river',
    ownedScenes: ['original', 'lantern-river'],
  }
  expect(readGameSave(JSON.parse(JSON.stringify(equipped)))).toEqual(equipped)
  expect(() =>
    readGameSave({ ...equipped, ownedScenes: ['original'] }),
  ).toThrow()
  expect(() =>
    readGameSave({
      ...equipped,
      ownedScenes: ['original', 'lantern-river', 'unknown'],
    }),
  ).toThrow()
})
it('migrates a v11 save with its equipped scene, plants and gold and restores the stool', () => {
  const { stool, ...v11 } = {
    ...createInitialSave(),
    scene: 'lakeside-village',
    ownedScenes: ['original', 'lakeside-village'],
    coins: 321,
    pots: {
      left: { plantId: 'rosie', plantedAt: now },
      center: null,
      right: null,
    },
  }
  const migrated = migrateSave(v11, 11)
  expect(migrated).toEqual({ ...v11, stool })
  for (const state of ['installed', 'stored']) {
    const saved = { ...migrated, stool: state }
    expect(readGameSave(JSON.parse(JSON.stringify(saved)))).toEqual(saved)
  }
  expect(() => readGameSave({ ...migrated, stool: true })).toThrow()
})
it('upgrades a v12 save with an existing stool and restores the tea table independently', () => {
  const { teaTable, ...v12 } = {
    ...createInitialSave(),
    stool: 'installed',
    coins: 240,
  }
  const migrated = migrateSave(v12, 12)
  expect(migrated).toEqual({ ...v12, teaTable })
  for (const state of ['installed', 'stored']) {
    const saved = { ...migrated, teaTable: state }
    expect(readGameSave(JSON.parse(JSON.stringify(saved)))).toEqual(saved)
  }
  expect(() => readGameSave({ ...migrated, teaTable: true })).toThrow()
})

it('adds a yarn ball to a v13 save without changing the garden and restores placement', () => {
  const { yarnBall, ...v13 } = {
    ...createInitialSave(),
    coins: 123,
    stool: 'installed',
    teaTable: 'stored',
    seedCounts: { rosie: 3 },
    pots: {
      left: { plantId: 'rosie', plantedAt: now },
      center: null,
      right: null,
    },
  }
  const migrated = migrateSave(v13, 13)
  expect(migrated).toEqual({ ...v13, yarnBall })
  for (const state of ['installed', 'stored']) {
    const saved = { ...migrated, yarnBall: state }
    expect(readGameSave(JSON.parse(JSON.stringify(saved)))).toEqual(saved)
  }
  expect(() => readGameSave({ ...migrated, yarnBall: true })).toThrow()
})

it('adds Bond to a v14 garden and preserves scores across reload', () => {
  const { catBond, ...v14 } = {
    ...createInitialSave(),
    coins: 87,
    yarnBall: 'installed',
    teaTable: 'stored',
    seedCounts: { rosie: 3 },
    pots: {
      left: { plantId: 'rosie', plantedAt: now },
      center: null,
      right: null,
    },
  }
  const migrated = migrateSave(v14, 14)
  expect(migrated).toEqual({ ...v14, catBond })
  const saved = { ...migrated, catBond: 55 }
  expect(readGameSave(JSON.parse(JSON.stringify(saved)))).toEqual(saved)
  for (const invalid of [-1, 2.5, 101, '12'])
    expect(() => readGameSave({ ...migrated, catBond: invalid })).toThrow()
})

it('offers a starter seed to a pristine v19 garden and keeps existing progress', () => {
  const { starterStep, ...v19 } = createInitialSave()
  expect(migrateSave(v19, 19)).toEqual({ ...v19, starterStep })
  const progressed = { ...v19, seedCounts: { rosie: 1 }, coins: 80 }
  expect(migrateSave(progressed, 19)).toEqual({
    ...progressed,
    starterStep: 'done',
  })
  const granted = { ...v19, starterStep: 'sow', seedCounts: { rosie: 1 } }
  expect(readGameSave(JSON.parse(JSON.stringify(granted)))).toEqual(granted)
})

it('keeps a v18 garden and restores pending special gifts for the correct pots', () => {
  const before = {
    ...createInitialSave(),
    coins: 184,
    largePot: true,
    bench: 'installed' as const,
  }
  const upgraded = migrateSave(before, 18)
  expect(upgraded).toEqual(before)
  const operationId = '10000000-0000-4000-8000-000000000001'
  const save = {
    ...upgraded,
    pots: { ...upgraded.pots, hydroponic: null },
    giftRevision: operationId,
  }
  for (const [plantId, potId] of [
    ['dwarf-orange', 'center'],
    ['lettuce', 'hydroponic'],
  ] as const) {
    const giftTransfer = {
      kind: 'claim',
      giftId: '20000000-0000-4000-8000-000000000002',
      operationId,
      accountCode: 'ABCABCABCABC',
      plantId,
      potId,
    }
    const pending = { ...save, giftTransfer }
    expect(readGameSave(JSON.parse(JSON.stringify(pending)))).toEqual(pending)
    expect(() =>
      readGameSave({
        ...pending,
        giftTransfer: { ...giftTransfer, potId: 'right' },
      }),
    ).toThrow()
    const unowned =
      potId === 'center'
        ? { ...pending, largePot: false }
        : { ...pending, pots: upgraded.pots }
    expect(() => readGameSave(unowned)).toThrow()
    const sending = {
      ...save,
      pots: { ...save.pots, [potId]: { plantId, plantedAt: now } },
      giftTransfer: {
        operationId,
        accountCode: giftTransfer.accountCode,
        kind: 'send',
        friendshipId: giftTransfer.giftId,
        plantId,
        potId,
        plantedAt: now,
      },
    }
    expect(readGameSave(JSON.parse(JSON.stringify(sending)))).toEqual(sending)
  }
})

it('adds the bench to a v17 garden without replacing its left plant and saves both bench states', () => {
  const { bench, ...old } = createInitialSave()
  const left = { plantId: 'rosie', plantedAt: now }
  const before = { ...old, coins: 240, pots: { ...old.pots, left } }
  const migrated = migrateSave(before, 17)
  expect(migrated).toEqual({ ...before, bench })
  const stored = { ...migrated, bench: 'stored' }
  expect(readGameSave(JSON.parse(JSON.stringify(stored)))).toEqual(stored)
  expect(() => readGameSave({ ...migrated, bench: 'installed' })).toThrow()
  const placed = {
    ...migrated,
    bench: 'installed',
    pots: { ...migrated.pots, left: null },
  }
  expect(readGameSave(JSON.parse(JSON.stringify(placed)))).toEqual(placed)
})

it('upgrades a v16 garden and persists ownership and ongoing lettuce growth', () => {
  const before = {
    ...createInitialSave(),
    largePot: true,
    coins: 140,
    catBond: 54,
    pots: {
      left: null,
      center: { plantId: 'dwarf-orange', plantedAt: now },
      right: null,
    },
  }
  const migrated = migrateSave(before, 16)
  expect(migrated).toEqual(before)
  expect(migrated.pots.hydroponic).toBeUndefined()
  const installed = {
    ...migrated,
    pots: { ...migrated.pots, hydroponic: null },
  }
  expect(readGameSave(JSON.parse(JSON.stringify(installed)))).toEqual(installed)
  const lettuce = {
    plantId: 'lettuce',
    plantedAt: now,
    growthCheckpoint: { at: now + 30_000, elapsedMs: 30_000 },
  }
  const planted = {
    ...installed,
    pots: { ...installed.pots, hydroponic: lettuce },
  }
  expect(readGameSave(JSON.parse(JSON.stringify(planted)))).toEqual(planted)
  expect(() =>
    readGameSave({ ...planted, pots: { ...planted.pots, left: lettuce } }),
  ).toThrow()
  expect(() =>
    readGameSave({
      ...planted,
      pots: { ...planted.pots, hydroponic: before.pots.center },
    }),
  ).toThrow()
})

it('migrates v15 gardens and restores a planted dwarf orange in the large pot', () => {
  const { largePot, ...v15 } = {
    ...createInitialSave(),
    coins: 170,
    catBond: 55,
    yarnBall: 'installed',
    pots: {
      left: null,
      center: { plantId: 'rosie', plantedAt: now },
      right: null,
    },
  }
  const migrated = migrateSave(v15, 15)
  expect(migrated).toEqual({ ...v15, largePot: false })
  const orange = { plantId: 'dwarf-orange', plantedAt: now }
  const saved = {
    ...migrated,
    largePot: true,
    pots: { ...migrated.pots, center: orange },
  }
  expect(largePot).toBe(false)
  expect(readGameSave(JSON.parse(JSON.stringify(saved)))).toEqual(saved)
  expect(() => readGameSave({ ...saved, largePot: false })).toThrow()
  expect(() =>
    readGameSave({ ...saved, pots: { ...v15.pots, left: orange } }),
  ).toThrow()
})
