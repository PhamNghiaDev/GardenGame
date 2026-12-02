import { describe, expect, it } from 'vitest'
import { getPlantStage } from './growth'
import { curtainStyle, makeGardenPreview } from './gardenPreview'

describe('garden previews', () => {
  const garden = {
    pots: {
      left: {
        plantId: 'rosie',
        plantedAt: 1000,
        growthCheckpoint: {
          at: 20_000,
          elapsedMs: 19_000,
          privateField: 'local',
        },
        wetUntil: 50_000,
        privateField: 'local',
      },
      center: null,
      right: null,
      hanging: null,
    },
    lamps: ['center'],
    daylight: {
      enabled: false,
      dayMinutes: 15,
      nightMinutes: 10,
      privateField: 'local',
    },
    scene: 'misty-tea-hills',
    ownedScenes: ['original', 'misty-tea-hills'],
    coins: 247,
    seedCounts: { pothos: 3 },
    audioMuted: true,
    curtain: 'not-owned',
    stool: 'not-owned',
    teaTable: 'not-owned',
    yarnBall: 'not-owned',
    catBond: 0,
  } as const

  it('copies the visible layout and omits inventory, preferences, and unknown nested fields', () => {
    const preview = makeGardenPreview({ ...garden, lamps: [...garden.lamps] })
    expect(preview).toEqual({
      scene: 'misty-tea-hills',
      pots: {
        left: {
          plantId: 'rosie',
          plantedAt: 1000,
          growthCheckpoint: { at: 20_000, elapsedMs: 19_000 },
          wetUntil: 50_000,
        },
        center: null,
        right: null,
        hanging: null,
      },
      lamps: ['center'],
      daylight: { enabled: false, dayMinutes: 15, nightMinutes: 10 },
      curtain: null,
      stool: false,
      teaTable: false,
    })
    expect(preview.pots.hangingLeft).toBeUndefined()
    expect(preview.pots).not.toBe(garden.pots)
  })

  it('lets the visitor derive the same stage over time, including with a growth checkpoint', () => {
    const preview = makeGardenPreview({ ...garden, lamps: [...garden.lamps] })
    for (const now of [15_000, 35_000, 80_000]) {
      expect(getPlantStage(preview.pots.left, now)).toBe(
        getPlantStage(garden.pots.left, now),
      )
    }
    expect(getPlantStage(preview.pots.left, 80_000)).toBe('mature')
  })

  it('keeps the preview compatible with the deployed plant list when dwarf orange is planted', () => {
    const preview = makeGardenPreview({
      ...garden,
      lamps: [...garden.lamps],
      pots: {
        ...garden.pots,
        center: { plantId: 'dwarf-orange', plantedAt: 1000 },
        hydroponic: { plantId: 'lettuce', plantedAt: 1000 },
      },
    })
    expect(preview.pots.center).toBeNull()
    expect(preview.pots.hydroponic).toBeUndefined()
    expect(preview.pots.left?.plantId).toBe('rosie')
  })

  it('shares only the installed curtain and removes it from the view when stored', () => {
    const save = { ...garden, lamps: [...garden.lamps] }
    expect(makeGardenPreview({ ...save, curtain: 'installed' }).curtain).toBe(
      curtainStyle,
    )
    expect(makeGardenPreview({ ...save, curtain: 'stored' })).toEqual(
      makeGardenPreview({ ...save, curtain: 'not-owned' }),
    )
  })

  it('shares whether the stool is placed without revealing ownership', () => {
    const save = { ...garden, lamps: [...garden.lamps] }
    expect(makeGardenPreview({ ...save, stool: 'installed' }).stool).toBe(true)
    expect(makeGardenPreview({ ...save, stool: 'stored' })).toEqual(
      makeGardenPreview(save),
    )
  })

  it('shares the table placement independently of the stool', () => {
    const save = { ...garden, lamps: [...garden.lamps] }
    expect(makeGardenPreview({ ...save, teaTable: 'installed' })).toMatchObject(
      {
        teaTable: true,
        stool: false,
      },
    )
    expect(makeGardenPreview({ ...save, teaTable: 'stored' })).toEqual(
      makeGardenPreview(save),
    )
  })
})
