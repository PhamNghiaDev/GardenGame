import { expect, it } from 'vitest'
import { getCatBondAfterAction, getCatBondProgress } from './catBond'

it('adds care and play points up to the maximum while the toy is available', () => {
  const installed = { catBond: 14, yarnBall: 'installed' } as const
  expect(
    getCatBondAfterAction({ ...installed, yarnBall: 'stored' }, 'yarn'),
  ).toBe(14)
  expect(getCatBondAfterAction(installed, 'pet')).toBe(16)
  expect(getCatBondAfterAction(installed, 'feed')).toBe(17)
  expect(getCatBondAfterAction(installed, 'yarn')).toBe(18)
  expect(getCatBondAfterAction({ ...installed, catBond: 99 }, 'feed')).toBe(100)
  expect(getCatBondAfterAction({ ...installed, catBond: 100 }, 'pet')).toBe(100)
})

it('reports the current and next milestone at each boundary', () => {
  for (const [points, current, next] of [
    [0, 0, 20],
    [19, 0, 20],
    [20, 20, 50],
    [49, 20, 50],
    [50, 50, 100],
    [99, 50, 100],
    [100, 100, undefined],
  ] as const) {
    const progress = getCatBondProgress(points)
    expect(progress.current.points).toBe(current)
    expect(progress.next?.points).toBe(next)
  }
})
