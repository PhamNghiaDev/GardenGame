import { expect, it } from 'vitest'
import {
  screenY,
  balconyY,
  balconyOffset,
  controlHeight,
  snapPot,
  stepPot,
  railY,
  defaults,
  depthOrder,
  occupied,
  onFloor,
  potHeight,
} from './layout'

it('keeps the base on the floor without snapping to slots', () => {
  expect(onFloor({ x: -1, y: 0 })).toEqual({ x: 120, y: 1130 })
  expect(onFloor({ x: 2000, y: 1500 })).toEqual({ x: 1800, y: 1432 })
  expect(onFloor({ x: 677, y: 1241 })).toEqual({ x: 677, y: 1241 })
})

it('allows rows, but rejects a drop on another pot', () => {
  expect(occupied(defaults, 'left', defaults.center)).toBe(true)
  const layout = { ...defaults, left: { x: defaults.center.x, y: 1150 } }
  expect(occupied(layout, 'left', layout.left)).toBe(false)
  expect(controlHeight(layout, 'center', true)).toBe(potHeight)
  expect(controlHeight(layout, 'center', false)).toBe(potHeight)
  expect(depthOrder(layout)[0]).toBe('left')
  expect(depthOrder(layout, 'left')[2]).toBe('left')
})

it('snaps to the railing and returns to the floor without changing x', () => {
  const rail = snapPot({ x: 651, y: 870 })
  expect(rail).toEqual({ x: 651, y: railY })
  expect(snapPot(rail)).toEqual(rail)
  const floor = stepPot(rail, 0, 1)
  expect(floor).toEqual({ x: 651, y: 1130 })
  expect(stepPot(floor, 0, -1)).toEqual(rail)
  expect(stepPot(rail, 1, 0)).toEqual({ x: 663, y: railY })
  expect(occupied({ ...defaults, left: rail }, 'center', rail)).toBe(true)
  expect(occupied({ ...defaults, left: rail }, 'center', floor)).toBe(false)
})

it('moves the rail and rear floor with the balcony and keeps the front visible', () => {
  expect(screenY(railY)).toBe(railY + balconyOffset)
  expect(screenY(1130)).toBe(1130 + balconyOffset)
  expect(screenY(1432)).toBe(1432)
  for (const y of [railY, 1130, 1234, 1390, 1432]) {
    expect(balconyY(screenY(y))).toBeCloseTo(y)
  }
})
