import { expect, it } from 'vitest'
import { defaults, placeSpare, railY } from '../game/systems/layout'
import { createInitialSave, migrateSave, readGameSave } from './save'

it('keeps placed pots across reloads and spends stock only on free spots', () => {
  const stock = migrateSave({ ...createInitialSave(), sparePots: 2 }, 3)
  expect(placeSpare(stock, defaults, { x: 390, y: 1300 })).toBe(stock)
  expect(placeSpare(stock, defaults, { x: 700, y: 1000 })).toBe(stock)
  const rail = placeSpare(stock, defaults, { x: 700, y: 800 })
  expect(rail.positions?.['extra-1']).toEqual({ x: 700, y: railY })
  expect(rail.sparePots).toBe(1)
  expect(placeSpare(rail, defaults, { x: 710, y: 800 })).toBe(rail)
  const floor = placeSpare(rail, defaults, { x: 1200, y: 1300 })
  expect(floor.sparePots).toBe(0)
  expect(Object.keys(floor.pots)).toHaveLength(5)
  expect(placeSpare(floor, defaults, { x: 300, y: 800 })).toBe(floor)
  expect(readGameSave(JSON.parse(JSON.stringify(floor)))).toEqual(floor)
})
