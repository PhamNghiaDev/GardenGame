import { useEffect, useState } from 'react'
import { DAYLIGHT_DURATION_MS, MINUTE_MS } from '../../game/config/daylight'
import { gardenWildlife } from '../../game/systems/atmosphere'
import { getDaylight } from '../../game/systems/daylight'
import type { CatPrey } from '../../game/systems/catChase'
import type { GardenPreview } from '../../game/systems/gardenPreview'
import { visitEnd } from '../../store/butterflyVisit'

const daylightRefreshMs = 500

export function useGardenAtmosphere(
  garden: GardenPreview,
  sceneWindow: Window,
  visitCode?: string,
) {
  const settings = garden.daylight
  const [clock, setClock] = useState(() => Date.now())
  useEffect(() => {
    const document = sceneWindow.document
    let timer: number
    function refresh() {
      sceneWindow.clearTimeout(timer)
      if (document.hidden) return
      const now = Date.now()
      setClock(now)
      if (settings.enabled)
        timer = sceneWindow.setTimeout(
          refresh,
          daylightRefreshMs - (now % daylightRefreshMs),
        )
    }
    refresh()
    document.addEventListener('visibilitychange', refresh)
    return () => {
      sceneWindow.clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [sceneWindow, settings])

  const now = Date.now()
  const light = getDaylight(clock, settings)
  const wildlife = gardenWildlife(
    garden.pots,
    garden.lamps.length,
    light.phase,
    now,
  )
  const cycle =
    (settings.dayMinutes + settings.nightMinutes) * MINUTE_MS +
    DAYLIGHT_DURATION_MS.dawn +
    DAYLIGHT_DURATION_MS.dusk
  // Dawn immediately precedes day; both belong to the same morning visit.
  const day = settings.enabled
    ? [cycle, Math.floor((now + DAYLIGHT_DURATION_MS.dawn) / cycle)].join('/')
    : 'daylight/' + Math.floor(now / 86400000)
  const [visit, setVisit] = useState<{ day: string; end: number } | null>(null)
  useEffect(() => {
    if (!wildlife.butterflies) return
    const time = Date.now()
    const end = visitEnd(day, time, visitCode)
    setVisit({ day, end })
    if (end <= time) return
    const timer = sceneWindow.setTimeout(
      () => setVisit({ day, end: 0 }),
      end - time,
    )
    return () => sceneWindow.clearTimeout(timer)
  }, [day, wildlife.butterflies, sceneWindow, visitCode])

  // A morning visit may still be resolving when the scene moves to Compact.
  const prey: CatPrey | null | undefined = wildlife.fireflies
    ? 'firefly'
    : wildlife.butterflies
      ? visit?.day === day
        ? now < visit.end
          ? 'butterfly'
          : null
        : undefined
      : null
  return { light, prey, birds: wildlife.birds }
}
