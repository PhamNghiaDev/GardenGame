import {
  DEFAULT_DAYLIGHT,
  MINUTE_MS,
  DAYLIGHT_DURATION_MS,
} from '../config/daylight'

export type DaylightPhase = keyof typeof DAYLIGHT_DURATION_MS

interface Daylight {
  phase: DaylightPhase
  darkness: number
  glow: number
}

const day: Daylight = { phase: 'day', darkness: 0, glow: 0 }
const night: Daylight = { phase: 'night', darkness: 1, glow: 0 }

// Full and Compact use the same timestamp origin across reloads.
export function getDaylight(
  now: number,
  settings = DEFAULT_DAYLIGHT,
): Daylight {
  if (!settings.enabled) return day
  const duskStartsAt = settings.dayMinutes * MINUTE_MS
  const nightStartsAt = duskStartsAt + DAYLIGHT_DURATION_MS.dusk
  const dawnStartsAt = nightStartsAt + settings.nightMinutes * MINUTE_MS
  const cycle = dawnStartsAt + DAYLIGHT_DURATION_MS.dawn
  const elapsed = ((now % cycle) + cycle) % cycle

  if (elapsed < duskStartsAt) return day
  if (elapsed < nightStartsAt) {
    const progress = (elapsed - duskStartsAt) / DAYLIGHT_DURATION_MS.dusk
    return {
      phase: 'dusk',
      darkness: progress,
      glow: 4 * progress * (1 - progress),
    }
  }
  if (elapsed < dawnStartsAt) return night

  const progress = (elapsed - dawnStartsAt) / DAYLIGHT_DURATION_MS.dawn
  return {
    phase: 'dawn',
    darkness: 1 - progress,
    glow: 4 * progress * (1 - progress),
  }
}
