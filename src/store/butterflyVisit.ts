import { ATMOSPHERE } from '../game/config/atmosphere'

const visitKey = 'balcony-garden-butterfly-visit'
let lastVisit: { day: string; end: number } | undefined

// The floating window shares the opener's visit, including its original end time.
export function visitEnd(day: string, now: number) {
  if (lastVisit?.day === day) return lastVisit.end
  try {
    const stored = JSON.parse(window.sessionStorage.getItem(visitKey) ?? 'null')
    if (stored?.day === day && Number.isFinite(stored.end)) {
      lastVisit = { day, end: stored.end as number }
      return lastVisit.end
    }
  } catch {
    /* A memory-only visit is sufficient when storage is unavailable. */
  }
  lastVisit = { day, end: now + ATMOSPHERE.butterflyVisitMs }
  try {
    window.sessionStorage.setItem(visitKey, JSON.stringify(lastVisit))
  } catch {
    /* In-memory fallback. */
  }
  return lastVisit.end
}

export function clearButterflyVisit() {
  lastVisit = undefined
  try {
    window.sessionStorage.removeItem(visitKey)
  } catch {
    /* The visit has still been cleared in memory. */
  }
}
