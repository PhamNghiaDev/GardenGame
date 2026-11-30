import { describe, expect, it } from 'vitest'
import { PLANTS } from '../game/config/plants'
import { getGrowthElapsed, getPlantStage } from '../game/systems/growth'
import {
  createInitialSave,
  readGameSave,
  migrateLegacySave,
  migrateSave,
} from './save'

const now = Date.UTC(2026, 0, 1)

describe('save migrations', () => {
  it('keeps v1 game data and audio settings', () => {
    const save = { ...createInitialSave(), coins: 140, audioMuted: true }
    expect(migrateSave(save, 1)).toEqual(save)
    expect(() => migrateSave(save, 99)).toThrow()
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
  const old = {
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
  expect(migrated).toEqual(old)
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
    lamps: [],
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
  expect(migrateSave(v4, 4)).toEqual({ ...v4, lamps: [], language: 'vi' })
  expect(
    readGameSave(
      JSON.parse(JSON.stringify({ ...v4, lamps: [], language: 'en' })),
    ),
  ).toEqual({ ...v4, lamps: [], language: 'en' })
})

it('preserves the v5 hanging plant and restores expanded slots and selected lamps', () => {
  const vine = { plantId: 'pothos', plantedAt: 0 } as const
  const pots = {
    ...createInitialSave().pots,
    hanging: vine,
    hangingLeft: vine,
    hangingRight: vine,
  }
  const old = {
    ...createInitialSave(),
    pots: { ...createInitialSave().pots, hanging: vine },
    language: 'en',
  }
  const v5 = Object.fromEntries(
    Object.entries(old).filter(([key]) => key !== 'lamps'),
  )
  expect(migrateSave(v5, 5)).toEqual({ ...v5, lamps: [] })
  const expanded = { ...old, pots, lamps: ['right', 'left', 'center'] }
  expect(readGameSave(JSON.parse(JSON.stringify(expanded)))).toEqual(expanded)
  expect(() =>
    readGameSave({ ...expanded, lamps: ['right', 'right'] }),
  ).toThrow()
})
