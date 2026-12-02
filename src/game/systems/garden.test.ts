import { DEFAULT_DAYLIGHT } from '../config/daylight'
import { DEFAULT_AUDIO } from '../config/audio'
import { DEFAULT_RESOLUTION } from '../config/display'
import { describe, expect, it } from 'vitest'
import {
  CURTAIN_PRICE,
  HANGING_POT_PRICE,
  LARGE_POT_PRICE,
  HYDROPONIC_PRICE,
  HYDROPONIC_SLOT,
  STARTER_PLANT,
  STARTING_COINS,
  FLOOR_DECOR_PRICES,
} from '../config/economy'
import { PLANTS } from '../config/plants'
import { SCENE_IDS, SCENES } from '../config/scenes'
import type { GameSave } from '../types'
import {
  buyCurtain,
  buyFloorDecoration,
  setFloorDecorationPlaced,
  chooseScene,
  buyLamp,
  buyHangingPot,
  buyLargePot,
  buyHydroponicTube,
  canPlaceBench,
  buySeed,
  claimStarterSeed,
  starterSowSlot,
  seedsForPot,
  unlockPlant,
  sellFlower,
  setCurtainInstalled,
  uprootPlant,
  usePot,
} from './garden'
import type { GardenResult } from './garden'
import { getPlantStage } from './growth'

const rosie = PLANTS.rosie
const now = Date.UTC(2026, 0, 1)

function fresh(): GameSave {
  return {
    scene: 'original',
    ownedScenes: ['original'],
    coins: STARTING_COINS,
    seedCounts: {},
    harvestCounts: {},
    pots: { left: null, center: null, right: null },
    unlockedPlantIds: [STARTER_PLANT],
    starterStep: 'offer',
    daylight: DEFAULT_DAYLIGHT,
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
    audio: DEFAULT_AUDIO,
    audioMuted: false,
  }
}

function changed(result: GardenResult): GameSave {
  if (!('save' in result))
    throw new Error(`Expected a save update, got ${result.kind}`)
  return result.save
}

describe('garden transactions', () => {
  it('grants one Rosie seed and finishes the guide after sowing it without charging gold', () => {
    const start = fresh()
    const granted = claimStarterSeed(start)
    expect(granted).toEqual({
      ...start,
      seedCounts: { rosie: 1 },
      starterStep: 'sow',
    })
    expect(claimStarterSeed(granted)).toBe(granted)
    expect(starterSowSlot(granted, 'right')).toBe('right')
    expect(starterSowSlot(granted, null)).toBe('left')
    const planted = changed(usePot(granted, 'right', null, now))
    expect(planted.starterStep).toBe('done')
    expect(planted.pots.right?.plantId).toBe('rosie')
    expect(starterSowSlot(planted, 'right')).toBeUndefined()
    const harvested = changed(
      usePot(planted, 'right', 'shovel', now + rosie.matureAfterMs),
    )
    expect(claimStarterSeed(harvested)).toBe(harvested)
  })

  it('leaves the shop path available if a player buys a seed before planting', () => {
    const purchased = changed(buySeed(fresh(), 'rosie'))
    expect(claimStarterSeed(purchased)).toBe(purchased)
    expect(changed(usePot(purchased, 'left', null, now)).starterStep).toBe(
      'done',
    )
  })

  it('stores a purchased bench while the left pot is occupied and returns the empty slot for free', () => {
    const price = FLOOR_DECOR_PRICES.bench
    const start = { ...fresh(), coins: price, seedCounts: { rosie: 2 } }
    const planted = changed(usePot(start, 'left', null, now, 'rosie'))
    expect(canPlaceBench(planted)).toBe(false)
    expect(
      buyFloorDecoration({ ...planted, coins: price - 1 }, 'bench').kind,
    ).toBe('low-coins')
    const bought = changed(buyFloorDecoration(planted, 'bench'))
    expect(bought.bench).toBe('stored')
    expect(bought.coins).toBe(0)
    expect(bought.pots).toBe(planted.pots)
    expect(buyFloorDecoration(bought, 'bench').kind).toBe('floor-decor-owned')
    expect(setFloorDecorationPlaced(bought, 'bench', true).kind).toBe(
      'bench-needs-empty-pot',
    )

    const ripe = now + rosie.matureAfterMs
    const harvested = changed(usePot(bought, 'left', 'shovel', ripe))
    const placed = changed(setFloorDecorationPlaced(harvested, 'bench', true))
    expect(placed.bench).toBe('installed')
    expect(placed.coins).toBe(0)
    expect(usePot(placed, 'left', null, ripe).kind).toBe(
      'pot-replaced-by-bench',
    )
    const stored = changed(setFloorDecorationPlaced(placed, 'bench', false))
    expect(stored).toEqual(harvested)
    expect(usePot(stored, 'left', null, ripe).kind).toBe('planted')
  })

  it('buys one hydroponic tube and grows lettuce through harvest without changing existing pots', () => {
    const id = 'lettuce'
    const slot = HYDROPONIC_SLOT
    const plant = PLANTS[id]
    const start = { ...fresh(), coins: HYDROPONIC_PRICE + plant.seedPrice }
    start.pots.center = { plantId: 'rosie', plantedAt: now }
    expect(buySeed(start, id).kind).toBe('hydroponic-locked')
    expect(
      buyHydroponicTube({ ...start, coins: HYDROPONIC_PRICE - 1 }).kind,
    ).toBe('low-coins')
    expect(usePot(start, slot, null, now).kind).toBe('hydroponic-locked')

    const equipped = changed(buyHydroponicTube(start))
    expect(equipped.coins).toBe(plant.seedPrice)
    expect(equipped.pots).toEqual({ ...start.pots, [slot]: null })
    expect(buyHydroponicTube(equipped).kind).toBe('hydroponic-owned')
    const seeds = changed(buySeed(equipped, id))
    expect(seeds.coins).toBe(0)
    expect(seedsForPot({ ...seeds.seedCounts, rosie: 1 }, slot)).toEqual([id])
    expect(usePot(seeds, slot, null, now, 'rosie').kind).toBe(
      'hydroponic-requires-lettuce',
    )
    expect(usePot(seeds, 'left', null, now, id).kind).toBe('wrong-hydroponic')

    const planted = changed(usePot(seeds, slot, null, now))
    const lettuce = planted.pots[slot]
    if (!lettuce) throw new Error('Expected lettuce in the tube')
    expect(lettuce.plantId).toBe(id)
    expect(planted.seedCounts[id]).toBe(0)
    expect(getPlantStage(lettuce, now + plant.sproutAfterMs - 1)).toBe('seed')
    expect(getPlantStage(lettuce, now + plant.sproutAfterMs)).toBe('sprout')
    expect(getPlantStage(lettuce, now + plant.leafyAfterMs)).toBe('leafy')
    expect(
      usePot(planted, slot, 'shovel', now + plant.matureAfterMs - 1).kind,
    ).toBe('confirm-uproot')
    const harvested = changed(
      usePot(planted, slot, 'shovel', now + plant.matureAfterMs),
    )
    expect(harvested.harvestCounts[id]).toBe(1)
    expect(harvested.pots[slot]).toBeNull()
    expect(changed(sellFlower(harvested, id)).coins).toBe(plant.sellPrice)
  })

  it('upgrades the center pot once and keeps the plant already in it', () => {
    const start = fresh()
    start.pots.center = { plantId: 'rosie', plantedAt: now }
    expect(buyLargePot({ ...start, coins: LARGE_POT_PRICE - 1 })).toEqual({
      kind: 'low-coins',
    })
    const upgraded = changed(buyLargePot(start))
    expect(upgraded.largePot).toBe(true)
    expect(upgraded.coins).toBe(start.coins - LARGE_POT_PRICE)
    expect(upgraded.pots).toBe(start.pots)
    expect(buyLargePot(upgraded)).toEqual({ kind: 'large-pot-owned' })
  })

  it('unlocks, grows, harvests and sells dwarf oranges from the large pot', () => {
    const id = 'dwarf-orange'
    const plant = PLANTS[id]
    const start = { ...fresh(), coins: LARGE_POT_PRICE + plant.seedPrice }
    expect(buySeed(start, id)).toEqual({ kind: 'large-pot-locked' })

    const bought = changed(buySeed(changed(buyLargePot(start)), id))
    expect(bought.coins).toBe(0)
    expect(seedsForPot(bought.seedCounts, 'center')).toEqual([])
    expect(seedsForPot(bought.seedCounts, 'center', bought.largePot)).toEqual([
      id,
    ])
    expect(usePot(bought, 'left', null, now, id)).toEqual({
      kind: 'wrong-large-pot',
    })

    const planted = changed(usePot(bought, 'center', null, now, id))
    expect(planted.seedCounts[id]).toBe(0)
    expect(getPlantStage(planted.pots.center, now)).toBe('seed')
    expect(getPlantStage(planted.pots.center, now + plant.sproutAfterMs)).toBe(
      'sprout',
    )
    expect(getPlantStage(planted.pots.center, now + plant.leafyAfterMs)).toBe(
      'leafy',
    )
    const ripe = now + plant.matureAfterMs
    expect(usePot(planted, 'center', 'shovel', ripe - 1).kind).toBe(
      'confirm-uproot',
    )
    expect(getPlantStage(planted.pots.center, ripe)).toBe('mature')
    const harvested = changed(usePot(planted, 'center', 'shovel', ripe))
    expect(harvested.pots.center).toBeNull()
    expect(harvested.largePot).toBe(true)
    expect(harvested.harvestCounts[id]).toBe(1)
    const sold = changed(sellFlower(harvested, id))
    expect(sold.harvestCounts[id]).toBe(0)
    expect(sold.coins).toBe(plant.sellPrice)
  })

  it.each(['stool', 'teaTable', 'yarnBall', 'bench'] as const)(
    'charges once for %s and keeps ownership when stored',
    (decoration) => {
      const price = FLOOR_DECOR_PRICES[decoration]
      const start = { ...fresh(), coins: price }
      expect(
        buyFloorDecoration({ ...start, coins: price - 1 }, decoration),
      ).toEqual({ kind: 'low-coins' })
      expect(setFloorDecorationPlaced(start, decoration, true)).toEqual({
        kind: 'floor-decor-not-owned',
        decoration,
      })
      const bought = changed(buyFloorDecoration(start, decoration))
      expect(bought).toEqual({ ...start, coins: 0, [decoration]: 'installed' })
      const stored = changed(
        setFloorDecorationPlaced(bought, decoration, false),
      )
      expect(stored).toEqual({ ...bought, [decoration]: 'stored' })
      expect(buyFloorDecoration(stored, decoration)).toEqual({
        kind: 'floor-decor-owned',
        decoration,
      })
      expect(
        changed(setFloorDecorationPlaced(stored, decoration, true)),
      ).toEqual(bought)
    },
  )
  it.each(SCENE_IDS.filter((id) => id !== 'original'))(
    'buys %s once and changes owned scenes without charging again',
    (id) => {
      const price = SCENES[id].price
      const start = { ...fresh(), coins: price }
      expect(chooseScene({ ...start, coins: price - 1 }, id)).toEqual({
        kind: 'low-coins',
      })
      const purchased = changed(chooseScene(start, id))
      expect(purchased).toEqual({
        ...start,
        coins: 0,
        scene: id,
        ownedScenes: ['original', id],
      })
      expect(changed(chooseScene(purchased, id))).toBe(purchased)
      const original = changed(chooseScene(purchased, 'original'))
      expect(original.scene).toBe('original')
      expect(changed(chooseScene(original, id))).toEqual(purchased)
    },
  )
  it.each(['plant-2', 'plant-3', 'plant-4', 'plant-5'] as const)(
    'unlocks %s exactly once, then buys and plants its seed',
    (id) => {
      const { unlockPrice, seedPrice } = PLANTS[id]
      const start = { ...fresh(), coins: unlockPrice }
      expect(buySeed(start, id).kind).toBe('locked')
      expect(unlockPlant({ ...start, coins: unlockPrice - 1 }, id)).toEqual({
        kind: 'low-coins',
      })
      const unlocked = changed(unlockPlant(start, id))
      expect(unlocked).toEqual({
        ...start,
        coins: 0,
        unlockedPlantIds: [...start.unlockedPlantIds, id],
      })
      expect(unlockPlant(unlocked, id)).toEqual({ kind: 'plant-unlocked' })
      expect(buySeed(unlocked, id).kind).toBe('low-coins')
      const bought = changed(buySeed({ ...unlocked, coins: seedPrice }, id))
      expect(bought.coins).toBe(0)
      expect(bought.seedCounts[id]).toBe(1)
      const planted = changed(usePot(bought, 'left', null, now, id))
      expect(planted.pots.left).toEqual({ plantId: id, plantedAt: now })
      expect(planted.seedCounts[id]).toBe(0)
    },
  )

  it('keeps starter seeds free to access and vine seeds tied to hanging pot ownership', () => {
    expect(unlockPlant(fresh(), 'rosie').kind).toBe('plant-unlocked')
    expect(unlockPlant(fresh(), 'string-of-hearts').kind).toBe('pot-locked')
  })

  it('buys and installs the curtain once, then stores and reinstalls it for free', () => {
    const start = { ...fresh(), coins: CURTAIN_PRICE }
    const purchase = buyCurtain(start)
    expect(purchase.kind).toBe('bought-curtain')
    const installed = changed(purchase)
    expect(installed).toEqual({ ...start, coins: 0, curtain: 'installed' })
    expect(buyCurtain(installed).kind).toBe('curtain-owned')

    const stored = changed(setCurtainInstalled(installed, false))
    expect(stored).toEqual({ ...installed, curtain: 'stored' })
    expect(buyCurtain(stored).kind).toBe('curtain-owned')
    expect(changed(setCurtainInstalled(stored, false))).toBe(stored)
    expect(changed(setCurtainInstalled(stored, true))).toEqual(installed)
  })

  it('rejects curtain purchases without enough gold and installs without ownership', () => {
    const start = { ...fresh(), coins: CURTAIN_PRICE - 1 }
    expect(buyCurtain(start).kind).toBe('low-coins')
    expect(setCurtainInstalled(start, true).kind).toBe('curtain-not-owned')
    expect(setCurtainInstalled(start, false).kind).toBe('curtain-not-owned')
  })

  it('buys, plants, waits, harvests and sells one Rosie without changing other pots', () => {
    const start = fresh()
    const bought = changed(buySeed(start, 'rosie'))
    const planted = changed(usePot(bought, 'left', null, now))
    const harvest = changed(
      usePot(planted, 'left', 'shovel', now + rosie.matureAfterMs),
    )
    const sold = changed(sellFlower(harvest, 'rosie'))

    expect(start.coins).toBe(STARTING_COINS)
    expect(bought.seedCounts.rosie).toBe(1)
    expect(planted.seedCounts.rosie).toBe(0)
    expect(planted.pots.left).toEqual({ plantId: 'rosie', plantedAt: now })
    expect(harvest.harvestCounts.rosie).toBe(1)
    expect(sold.harvestCounts.rosie).toBe(0)
    expect(sold.pots).toEqual(start.pots)
    expect(sold.coins).toBe(STARTING_COINS - rosie.seedPrice + rosie.sellPrice)
    expect(sellFlower(sold, 'rosie')).toEqual({ kind: 'no-harvest' })
  })

  it('rejects locked seeds, unaffordable seeds, planting without stock and watering empty pots', () => {
    const save = fresh()
    expect(buySeed(save, 'plant-2')).toEqual({ kind: 'locked' })
    expect(buySeed({ ...save, coins: rosie.seedPrice - 1 }, 'rosie')).toEqual({
      kind: 'low-coins',
    })
    expect(usePot(save, 'right', null, now)).toEqual({ kind: 'no-seeds' })
    expect(usePot(save, 'right', 'water', now)).toEqual({ kind: 'empty' })
  })

  it('asks before removing an immature plant and rechecks maturity and pot identity on confirmation', () => {
    const planted = changed(
      usePot({ ...fresh(), seedCounts: { rosie: 1 } }, 'left', null, now),
    )
    const pot = planted.pots.left
    if (!pot) throw new Error('Expected a planted pot')

    expect(usePot(planted, 'left', 'shovel', now)).toEqual({
      kind: 'confirm-uproot',
      pot,
    })
    expect(
      uprootPlant(planted, 'left', pot, now + rosie.matureAfterMs),
    ).toEqual({ kind: 'mature' })
    expect(uprootPlant(fresh(), 'left', pot, now)).toEqual({
      kind: 'pot-changed',
    })
    expect(planted.pots.left).toBe(pot)
    expect(planted.seedCounts.rosie).toBe(0)
  })

  it.each([0, rosie.sproutAfterMs])(
    'returns one seed after confirmed uprooting at %i ms',
    (elapsed) => {
      const planted = changed(
        usePot({ ...fresh(), seedCounts: { rosie: 3 } }, 'left', null, now),
      )
      const pot = planted.pots.left
      if (!pot) throw new Error('Expected a planted pot')
      const actionTime = now + elapsed

      const result = uprootPlant(planted, 'left', pot, actionTime)
      expect(result.kind).toBe('uprooted')
      const uprooted = changed(result)
      expect(uprooted.pots.left).toBeNull()
      expect(uprooted.seedCounts.rosie).toBe(3)
      expect(uprooted.coins).toBe(planted.coins)
      expect(uprooted.harvestCounts).toEqual(planted.harvestCounts)
      expect(planted.seedCounts.rosie).toBe(2)
      expect(uprootPlant(uprooted, 'left', pot, actionTime)).toEqual({
        kind: 'pot-changed',
      })
    },
  )
})

describe('trailing vine transactions', () => {
  it.each([
    'pothos',
    'string-of-pearls',
    'string-of-hearts',
    'bougainvillea',
    'purple-bell-vine',
  ] as const)(
    'unlocks %s with a hanging pot and sells the final stage',
    (vine) => {
      expect(buySeed(fresh(), vine).kind).toBe('locked')
      const owned = changed(buyHangingPot(fresh()))
      const bought = changed(buySeed(owned, vine))
      expect(bought.coins).toBe(owned.coins - 30)
      expect(usePot(bought, 'left', null, now).kind).toBe('wrong-pot')
      const mixed = {
        ...bought,
        seedCounts: { ...bought.seedCounts, rosie: 2 },
      }
      const planted = changed(usePot(mixed, 'hanging', null, now, vine))
      expect(planted.seedCounts.rosie).toBe(2)
      expect(usePot(planted, 'hanging', 'shovel', now + 89_999).kind).toBe(
        'confirm-uproot',
      )
      const harvested = changed(
        usePot(planted, 'hanging', 'shovel', now + 90_000),
      )
      expect(harvested.pots.hanging).toBeNull()
      expect(changed(sellFlower(harvested, vine)).coins).toBe(bought.coins + 90)
    },
  )
})

describe('balcony expansion', () => {
  it('opens each hanging slot once, retains the center plant, and accepts vines in all three', () => {
    let save = { ...fresh(), coins: 300, seedCounts: { pothos: 3 } } as GameSave
    for (const id of ['hanging', 'hangingLeft', 'hangingRight'] as const) {
      save = changed(buyHangingPot(save))
      save = changed(usePot(save, id, null, now, 'pothos'))
    }
    expect(save.coins).toBe(120)
    expect(
      Object.values(save.pots).filter((p) => p?.plantId === 'pothos'),
    ).toHaveLength(3)
    expect(buyHangingPot(save).kind).toBe('already-owned')
  })
  it('charges exactly once per chosen hook and rejects unaffordable lamps', () => {
    const bought = changed(buyLamp(fresh(), 'right'))
    expect(bought.lamps).toEqual(['right'])
    expect(bought.coins).toBe(60)
    expect(buyLamp(bought, 'right').kind).toBe('occupied-hook')
    expect(buyLamp({ ...bought, coins: 39 }, 'left').kind).toBe('low-coins')
  })
})
describe('hanging pot', () => {
  it('opens one plantable slot for the exact price and charges only once', () => {
    const initial = {
      ...fresh(),
      coins: HANGING_POT_PRICE,
      seedCounts: { rosie: 1 },
    }
    expect(usePot(initial, 'hanging', null, now).kind).toBe('pot-locked')
    const purchased = changed(buyHangingPot(initial))
    expect(purchased.coins).toBe(0)
    expect(purchased.pots).toEqual({ ...initial.pots, hanging: null })
    expect(buyHangingPot(purchased)).toEqual({ kind: 'low-coins' })
    const planted = changed(usePot(purchased, 'hanging', null, now))
    const harvested = changed(
      usePot(planted, 'hanging', 'shovel', now + rosie.matureAfterMs),
    )
    expect(harvested.pots.hanging).toBeNull()
    expect(harvested.harvestCounts.rosie).toBe(1)
  })
  it('rejects a purchase with insufficient coins', () => {
    expect(buyHangingPot({ ...fresh(), coins: HANGING_POT_PRICE - 1 })).toEqual(
      { kind: 'low-coins' },
    )
  })
})
