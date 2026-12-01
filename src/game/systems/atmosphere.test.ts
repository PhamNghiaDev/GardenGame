import { expect, it } from 'vitest'
import { gardenWildlife } from './atmosphere'
import type { PlantedPot } from '../types'
const vine: PlantedPot = { plantId: 'pothos', plantedAt: 0 }
const pots = {
  left: null,
  center: null,
  right: null,
  hanging: vine,
  hangingLeft: { ...vine, plantId: 'string-of-pearls' as const },
  hangingRight: { ...vine, plantId: 'purple-bell-vine' as const },
}
it('only counts mature vines in hanging pots for birds, and any three mature plants for butterflies', () => {
  expect(gardenWildlife(pots, 0, 'day', 89999).birds).toBe(false)
  expect(gardenWildlife(pots, 0, 'dawn', 90000)).toEqual({
    birds: true,
    butterflies: true,
    fireflies: false,
  })
  const mixed = {
    ...pots,
    hangingRight: null,
    left: { ...vine, plantId: 'rosie' as const },
  }
  expect(gardenWildlife(mixed, 0, 'day', 90000)).toEqual({
    birds: false,
    butterflies: true,
    fireflies: false,
  })
  expect(
    gardenWildlife({ ...mixed, left: null }, 0, 'day', 90000).butterflies,
  ).toBe(false)
  expect(gardenWildlife(pots, 0, 'dusk', 90000)).toEqual({
    birds: false,
    butterflies: false,
    fireflies: false,
  })
})
it('shows fireflies at night through two installed lamps', () => {
  for (const lights of [0, 1, 2, 3])
    expect(gardenWildlife(pots, lights, 'night', 90000)).toEqual({
      birds: false,
      butterflies: false,
      fireflies: lights < 3,
    })
})
