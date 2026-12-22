import { describe, expect, it } from 'vitest'
import { STARTER_PLANT, STARTING_COINS } from '../config/economy'
import { getPlantStage } from './growth'
import { PLANTS, ROSE_ID } from '../config/plants'
import type { GameSave } from '../types'
import {
  buySeed,
  buyShopCart,
  canAddProduct,
  cartTotal,
  sellFlower,
  usePot,
} from './garden'
import type { GardenResult } from './garden'

const rosie = PLANTS.rosie
const now = Date.UTC(2026, 0, 1)

function fresh(): GameSave {
  return {
    coins: STARTING_COINS,
    sparePots: 0,
    seedCounts: {},
    harvestCounts: {},
    pots: { left: null, center: null, right: null },
    unlockedPlantIds: [STARTER_PLANT],
    audioMuted: false,
  }
}

function changed(result: GardenResult): GameSave {
  if (!('save' in result))
    throw new Error(`Expected a save update, got ${result.kind}`)
  return result.save
}

describe('garden transactions', () => {
  it('checks the remaining budget per seed, including exact payment', () => {
    const total = cartTotal({ rosie: 2, [ROSE_ID]: 1 })
    const coins = total + rosie.seedPrice
    expect(canAddProduct(total, 'rosie', coins)).toBe(true)
    expect(canAddProduct(total, 'rosie', coins - 1)).toBe(false)
    expect(canAddProduct(coins, ROSE_ID, coins)).toBe(false)
    expect(canAddProduct(0, 'rosie', 0)).toBe(false)
    expect(
      canAddProduct(total - PLANTS[ROSE_ID].seedPrice, ROSE_ID, coins),
    ).toBe(true)
  })

  it('buys multiple varieties in one order without modifying the original save', () => {
    const save = fresh()
    const cart = { rosie: 2, [ROSE_ID]: 1 }
    const total = rosie.seedPrice * 2 + PLANTS[ROSE_ID].seedPrice
    expect(cartTotal(cart)).toBe(total)
    const bought = changed(buyShopCart(save, cart))
    expect(bought.coins).toBe(save.coins - total)
    expect(bought.seedCounts).toEqual({ rosie: 2, [ROSE_ID]: 1 })
    expect(bought.pots).toEqual(save.pots)
    expect(save.seedCounts).toEqual({})
  })

  it('rejects the entire cart when funds or unlock requirements are not met', () => {
    const save = fresh()
    expect(buyShopCart(save, { rosie: 100, [ROSE_ID]: 1 })).toEqual({
      kind: 'low-coins',
    })
    expect(buyShopCart(save, { rosie: 1, 'plant-3': 1 })).toEqual({
      kind: 'locked',
    })
    expect(buyShopCart(save, { rosie: -1 })).toEqual({ kind: 'locked' })
    expect(buyShopCart(save, {})).toEqual({ kind: 'empty' })
    expect(save.coins).toBe(STARTING_COINS)
    expect(save.seedCounts).toEqual({})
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
    expect(buySeed(save, 'plant-3')).toEqual({ kind: 'locked' })
    expect(buySeed({ ...save, coins: rosie.seedPrice - 1 }, 'rosie')).toEqual({
      kind: 'low-coins',
    })
    expect(usePot(save, 'right', null, now)).toEqual({ kind: 'no-seeds' })
    expect(usePot(save, 'right', 'water', now)).toEqual({ kind: 'empty' })
  })

  it('returns the matching seed immediately from a mixed inventory', () => {
    const planted = changed(
      usePot(
        { ...fresh(), seedCounts: { rosie: 2, [ROSE_ID]: 1 } },
        'left',
        null,
        now,
        ROSE_ID,
      ),
    )
    const result = changed(usePot(planted, 'left', 'shovel', now))
    expect(result.seedCounts).toEqual({ rosie: 2, [ROSE_ID]: 1 })
    expect(result.pots.left).toBeNull()
  })

  it.each([0, rosie.sproutAfterMs, rosie.matureAfterMs - 1])(
    'returns one seed directly on shovel use at %i ms',
    (elapsed) => {
      const planted = changed(
        usePot({ ...fresh(), seedCounts: { rosie: 3 } }, 'left', null, now),
      )
      const pot = planted.pots.left
      if (!pot) throw new Error('Expected a planted pot')
      const actionTime = now + elapsed

      const result = usePot(planted, 'left', 'shovel', actionTime)
      expect(result.kind).toBe('uprooted')
      const uprooted = changed(result)
      expect(uprooted.pots.left).toBeNull()
      expect(uprooted.seedCounts.rosie).toBe(3)
      expect(uprooted.coins).toBe(planted.coins)
      expect(uprooted.harvestCounts).toEqual(planted.harvestCounts)
      expect(planted.seedCounts.rosie).toBe(2)
      expect(usePot(uprooted, 'left', 'shovel', actionTime)).toEqual({
        kind: 'empty',
      })
    },
  )
})

it('selects roses from mixed seeds and sells the mature flower on an existing save', () => {
  const bought = changed(buySeed(changed(buySeed(fresh(), 'rosie')), ROSE_ID))
  expect(bought.coins).toBe(50)
  const planted = changed(usePot(bought, 'right', null, now, ROSE_ID))
  expect(planted.seedCounts).toEqual({ rosie: 1, [ROSE_ID]: 0 })
  expect(usePot(planted, 'left', null, now, ROSE_ID)).toEqual({
    kind: 'no-seeds',
  })
  const pot = planted.pots.right
  expect(pot?.plantId).toBe(ROSE_ID)
  expect(getPlantStage(pot, now + 29999)).toBe('seed')
  expect(getPlantStage(pot, now + 30000)).toBe('sprout')
  expect(getPlantStage(pot, now + 59999)).toBe('sprout')
  expect(getPlantStage(pot, now + 60000)).toBe('mature')
  const harvest = changed(usePot(planted, 'right', 'shovel', now + 60000))
  expect(harvest.harvestCounts[ROSE_ID]).toBe(1)
  const sold = changed(sellFlower(harvest, ROSE_ID))
  expect(sold.coins).toBe(140)
  expect(sold.harvestCounts[ROSE_ID]).toBe(0)
})

it('buys pots and seeds together and stacks spare pots without placing them', () => {
  const original = fresh()
  const first = changed(buyShopCart(original, { pot: 1 }))
  expect(first.sparePots).toBe(1)
  const next = changed(buyShopCart(first, { pot: 1, rosie: 2 }))
  expect(next.coins).toBe(0)
  expect(next.sparePots).toBe(2)
  expect(next.seedCounts.rosie).toBe(2)
  expect(next.pots).toEqual(original.pots)
  expect(buyShopCart(next, { pot: 1 })).toEqual({ kind: 'low-coins' })
  expect(original.sparePots).toBe(0)
})
it.each([-1, 1.5, NaN, Infinity])(
  'rejects invalid pot quantities %s',
  (pot) => {
    expect(buyShopCart(fresh(), { pot, rosie: 1 }).kind).toBe('locked')
  },
)
