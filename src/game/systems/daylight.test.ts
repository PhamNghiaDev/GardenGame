import { expect, it } from 'vitest'
import { daylightAt, dayLength } from './daylight'

it.each([
  [0, 'day', false, false, 360000],
  [359999, 'day', false, false, 1],
  [360000, 'dusk', false, false, 90000],
  [449999, 'dusk', false, false, 1],
  [450000, 'night', false, false, 17000],
  [465000, 'night', false, false, 2000],
  [466999, 'night', false, false, 1],
  [467000, 'night', true, false, 2000],
  [468999, 'night', true, false, 1],
  [469000, 'night', true, true, 161000],
  [629999, 'night', true, true, 1],
  [630000, 'night', true, false, 60000],
  [689999, 'night', true, false, 1],
  [690000, 'dawn', true, false, 15500],
  [705000, 'dawn', true, false, 500],
  [705500, 'dawn', false, false, 74500],
  [779999, 'dawn', false, false, 1],
  [780000, 'day', false, false, 360000],
] as const)(
  'sets the sky and lights at %i ms',
  (time, sky, lamps, windows, nextInMs) => {
    expect(dayLength).toBe(780000)
    expect(daylightAt(time)).toMatchObject({ sky, lamps, windows, nextInMs })
    expect(daylightAt(time + 4 * dayLength)).toEqual(daylightAt(time))
  },
)
