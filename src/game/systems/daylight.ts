import { DAYLIGHT_CYCLE_MS, DAYLIGHT_DURATION_MS } from '../config/daylight'

type DaylightPhase = keyof typeof DAYLIGHT_DURATION_MS

interface Daylight {
  phase: DaylightPhase
  darkness: number
  glow: number
}

const day: Daylight = { phase: 'day', darkness: 0, glow: 0 }
const night: Daylight = { phase: 'night', darkness: 1, glow: 0 }

const duskStartsAt = DAYLIGHT_DURATION_MS.day
const nightStartsAt = duskStartsAt + DAYLIGHT_DURATION_MS.dusk
const dawnStartsAt = nightStartsAt + DAYLIGHT_DURATION_MS.night

// A shared timestamp origin keeps both views on the same cycle across reloads.
export function getDaylight(now: number): Daylight {
  const elapsed =
    ((now % DAYLIGHT_CYCLE_MS) + DAYLIGHT_CYCLE_MS) % DAYLIGHT_CYCLE_MS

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
