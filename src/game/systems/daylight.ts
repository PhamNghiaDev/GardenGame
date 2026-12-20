const minute = 60_000
const twilight = 90_000
export const skyFadeMs = 15_000
// Leave a short pause between the ambient fade and the street lights.
export const darkPauseMs = 2_000
export const windowDelayMs = 2_000
const lightDelay = skyFadeMs + darkPauseMs
export const dusk = 6 * minute
export const night = dusk + twilight
export const dawn = night + 4 * minute
export const dayLength = dawn + twilight

const phases = [
  { start: 0, sky: 'day', lamps: false, windows: false },
  { start: dusk, sky: 'dusk', lamps: false, windows: false },
  { start: night, sky: 'night', lamps: false, windows: false },
  { start: night + lightDelay, sky: 'night', lamps: true, windows: false },
  {
    start: night + lightDelay + windowDelayMs,
    sky: 'night',
    lamps: true,
    windows: true,
  },
  { start: dawn - minute, sky: 'night', lamps: true, windows: false },
  { start: dawn, sky: 'dawn', lamps: true, windows: false },
  { start: dawn + skyFadeMs + 500, sky: 'dawn', lamps: false, windows: false },
] as const

export function daylightAt(elapsedMs: number) {
  const time = Math.max(0, elapsedMs) % dayLength
  let phase: (typeof phases)[number] = phases[0]
  for (const candidate of phases) {
    if (candidate.start > time)
      return { ...phase, nextInMs: candidate.start - time }
    phase = candidate
  }
  return { ...phase, nextInMs: dayLength - time }
}
