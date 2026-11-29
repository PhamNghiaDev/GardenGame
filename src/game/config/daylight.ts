export const DAYLIGHT_DURATION_MS = {
  day: 15 * 60_000,
  dusk: 30_000,
  night: 10 * 60_000,
  dawn: 30_000,
} as const

export const DAYLIGHT_CYCLE_MS = Object.values(DAYLIGHT_DURATION_MS).reduce(
  (total, duration) => total + duration,
  0,
)
