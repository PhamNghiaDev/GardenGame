export interface DaylightSettings {
  enabled: boolean
  dayMinutes: number
  nightMinutes: number
}

export const DEFAULT_DAYLIGHT: DaylightSettings = {
  enabled: true,
  dayMinutes: 15,
  nightMinutes: 10,
}
export const MINUTE_MS = 60_000
export const MAX_PHASE_MINUTES = 1440

export function validMinutes(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 1 &&
    value <= MAX_PHASE_MINUTES
  )
}

export const DAYLIGHT_DURATION_MS = {
  day: DEFAULT_DAYLIGHT.dayMinutes * MINUTE_MS,
  dusk: 30_000,
  night: DEFAULT_DAYLIGHT.nightMinutes * MINUTE_MS,
  dawn: 30_000,
} as const

export const DAYLIGHT_CYCLE_MS = Object.values(DAYLIGHT_DURATION_MS).reduce(
  (total, duration) => total + duration,
  0,
)
