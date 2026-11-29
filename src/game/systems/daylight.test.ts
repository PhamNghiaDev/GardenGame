import { describe, expect, it } from 'vitest'
import { DAYLIGHT_CYCLE_MS } from '../config/daylight'
import { getDaylight } from './daylight'

const minute = 60_000
const dusk = 15 * minute
const night = dusk + 30_000
const dawn = night + 10 * minute
const nextDay = dawn + 30_000

describe('daylight cycle', () => {
  it.each([
    [0, 'day'],
    [dusk - 1, 'day'],
    [dusk, 'dusk'],
    [night - 1, 'dusk'],
    [night, 'night'],
    [dawn - 1, 'night'],
    [dawn, 'dawn'],
    [nextDay - 1, 'dawn'],
    [nextDay, 'day'],
  ])('selects the phase at %i ms', (time, phase) => {
    expect(getDaylight(time).phase).toBe(phase)
  })

  it('fades from day through a warm dusk into night', () => {
    expect(getDaylight(dusk)).toEqual({ phase: 'dusk', darkness: 0, glow: 0 })
    expect(getDaylight(dusk + 15_000)).toEqual({
      phase: 'dusk',
      darkness: 0.5,
      glow: 1,
    })
    expect(getDaylight(night)).toEqual({ phase: 'night', darkness: 1, glow: 0 })
  })

  it('fades from night through a soft dawn into day', () => {
    expect(getDaylight(dawn)).toEqual({ phase: 'dawn', darkness: 1, glow: 0 })
    expect(getDaylight(dawn + 15_000)).toEqual({
      phase: 'dawn',
      darkness: 0.5,
      glow: 1,
    })
    expect(getDaylight(nextDay)).toEqual({ phase: 'day', darkness: 0, glow: 0 })
  })

  it('repeats every 26 minutes regardless of how often the scene was updated', () => {
    expect(DAYLIGHT_CYCLE_MS).toBe(26 * minute)
    const sample = dawn + 17_000
    expect(getDaylight(DAYLIGHT_CYCLE_MS * 1_000 + sample)).toEqual(
      getDaylight(sample),
    )
    expect(getDaylight(-1)).toEqual(getDaylight(DAYLIGHT_CYCLE_MS - 1))
  })
})

it('uses custom durations with fixed dawn and dusk, and daylight when switched off', () => {
  const settings = { enabled: true, dayMinutes: 2, nightMinutes: 3 }
  expect(
    [119999, 120000, 150000, 329999, 330000, 360000].map(
      (t) => getDaylight(t, settings).phase,
    ),
  ).toEqual(['day', 'dusk', 'night', 'night', 'dawn', 'day'])
  expect(getDaylight(150000, { ...settings, enabled: false })).toEqual({
    phase: 'day',
    darkness: 0,
    glow: 0,
  })
})
