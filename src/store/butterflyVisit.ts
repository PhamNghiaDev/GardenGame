import { ATMOSPHERE } from '../game/config/atmosphere'

const visitKey = 'balcony-garden-butterfly-visit'
const visits = new Map<string, { day: string; end: number }>()

// The floating window shares the opener's visit, including its original end time.
export function visitEnd(day: string, now: number, friendCode?: string) {
  const key = friendCode ? `${visitKey}:${friendCode}` : visitKey
  const lastVisit = visits.get(key)
  if (lastVisit?.day === day) return lastVisit.end
  try {
    const stored = JSON.parse(window.sessionStorage.getItem(key) ?? 'null')
    if (stored?.day === day && Number.isFinite(stored.end)) {
      const end = stored.end as number
      visits.set(key, { day, end })
      return end
    }
  } catch {
    /* A memory-only visit is sufficient when storage is unavailable. */
  }
  const visit = { day, end: now + ATMOSPHERE.butterflyVisitMs }
  visits.set(key, visit)
  try {
    window.sessionStorage.setItem(key, JSON.stringify(visit))
  } catch {
    /* In-memory fallback. */
  }
  return visit.end
}

export function clearButterflyVisit() {
  visits.delete(visitKey)
  try {
    window.sessionStorage.removeItem(visitKey)
  } catch {
    /* The visit has still been cleared in memory. */
  }
}
