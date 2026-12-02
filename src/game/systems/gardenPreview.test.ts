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
    bench: 'not-owned',
    largePot: false,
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
      bench: false,
      largePot: false,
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

  it('shares placed furniture, special pots and both plants with their growth checkpoints', () => {
    const preview = makeGardenPreview({
      ...garden,
      lamps: [...garden.lamps],
      bench: 'installed',
      largePot: true,
      pots: {
        ...garden.pots,
        left: null,
        center: {
          plantId: 'dwarf-orange',
          plantedAt: 1000,
          growthCheckpoint: { at: 80_000, elapsedMs: 80_000 },
        },
        hydroponic: {
          plantId: 'lettuce',
          plantedAt: 1000,
          growthCheckpoint: { at: 80_000, elapsedMs: 68_000 },
        },
      },
    })
    expect(preview).toMatchObject({
      bench: true,
      largePot: true,
      pots: { left: null },
    })
    expect(preview.pots.center?.plantId).toBe('dwarf-orange')
    expect(getPlantStage(preview.pots.center, 80_000)).toBe('leafy')
    const lettuce = preview.pots.hydroponic
    if (!lettuce) throw new Error('Expected lettuce in the shared view')
    expect(lettuce.plantId).toBe('lettuce')
    expect(getPlantStage(lettuce, 82_000)).toBe('mature')
  })

  it('distinguishes a stored bench, an empty owned tube and an unopened tube', () => {
    const save = {
      ...garden,
      lamps: [...garden.lamps],
      bench: 'stored' as const,
    }
    expect(makeGardenPreview(save).pots.hydroponic).toBeUndefined()
    const preview = makeGardenPreview({
      ...save,
      pots: { ...save.pots, hydroponic: null },
    })
    expect(preview.bench).toBe(false)
    expect(preview.pots.left?.plantId).toBe('rosie')
    expect(preview.pots.hydroponic).toBeNull()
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
