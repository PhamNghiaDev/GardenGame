import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { HangingLantern } from '../../art/HangingLantern'
import { startBirdsong } from '../../audio/birds'
import { DAYLIGHT_DURATION_MS, MINUTE_MS } from '../../game/config/daylight'
import { gardenWildlife } from '../../game/systems/atmosphere'
import type { DaylightPhase } from '../../game/systems/daylight'
import type { GardenPreview } from '../../game/systems/gardenPreview'
import { useGameStore } from '../../store/gameStore'
import { visitEnd } from '../../store/butterflyVisit'

function Insects({ butterfly }: { butterfly: boolean }) {
  const [points] = useState(() =>
    Array.from({ length: butterfly ? 3 : 8 }, (_, i) => ({
      x: 200 + ((i * 473 + Math.random() * 320) % 1500),
      y: 520 + Math.random() * 440,
      delay: -Math.random() * 12,
      speed: 7 + Math.random() * 8,
    })),
  )
  return (
    <g data-wildlife={butterfly ? 'butterflies' : 'fireflies'}>
      {points.map(({ x, y, delay, speed }, i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <g
            className="insect-flight"
            style={
              {
                '--flight-duration': speed + 's',
                '--flight-delay': delay + 's',
              } as CSSProperties
            }
          >
            {butterfly ? (
              <g transform={`rotate(${i % 2 ? 12 : -14})`}>
                <g
                  className="butterfly-wings"
                  fill={
                    i % 2
                      ? 'var(--color-garden-exit-edge)'
                      : 'var(--color-garden-coin)'
                  }
                  stroke="var(--color-garden-ink)"
                  strokeWidth="2"
                >
                  <path d="M0 3 C-31 -33 -40 -5 -15 8 C-30 22 -7 32 0 8 C8 27 28 18 17 7 C45 -13 19 -30 0 3Z" />
                  <path d="M0 -3 Q-1 3 1 12" fill="none" strokeWidth="4" />
                </g>
              </g>
            ) : (
              <g className="firefly-glow" fill="var(--color-garden-coin)">
                <circle r="16" opacity=".13" />
                <circle r="9" opacity=".3" />
                <circle r="4.5" fill="var(--color-garden-stage)" />
              </g>
            )}
          </g>
        </g>
      ))}
    </g>
  )
}

export function GardenAtmosphere({
  lamp,
  phase,
  sceneWindow,
  garden,
  visitCode,
}: {
  phase: DaylightPhase
  sceneWindow: Window
  garden: GardenPreview
  visitCode?: string
  lamp: string
}) {
  const muted = useGameStore((state) => state.save.audioMuted)
  const effectsVolume = useGameStore((state) => state.save.audio.effectsVolume)
  const now = Date.now()
  const wildlife = gardenWildlife(garden.pots, garden.lamps.length, phase, now)
  const cycle =
    (garden.daylight.dayMinutes + garden.daylight.nightMinutes) * MINUTE_MS +
    DAYLIGHT_DURATION_MS.dawn +
    DAYLIGHT_DURATION_MS.dusk
  // Dawn immediately precedes day; both belong to the same morning visit.
  const day = garden.daylight.enabled
    ? [cycle, Math.floor((now + DAYLIGHT_DURATION_MS.dawn) / cycle)].join('/')
    : 'daylight/' + Math.floor(now / 86400000)
  const [visit, setVisit] = useState<string | null>(null)
  useEffect(() => {
    if (!wildlife.butterflies) return
    const time = Date.now()
    const remaining = visitEnd(day, time, visitCode) - time
    if (remaining <= 0) {
      setVisit(null)
      return
    }
    setVisit(day)
    const timer = sceneWindow.setTimeout(() => setVisit(null), remaining)
    return () => sceneWindow.clearTimeout(timer)
  }, [day, wildlife.butterflies, sceneWindow, visitCode])
  const playBirds = wildlife.birds && !muted && effectsVolume > 0
  useEffect(() => {
    if (playBirds) return startBirdsong(sceneWindow)
  }, [playBirds, sceneWindow])
  return (
    <g pointerEvents="none" aria-hidden="true">
      {garden.lamps.map((hook) => (
        <HangingLantern
          src={lamp}
          key={hook}
          hook={hook}
          lit={phase === 'night' || phase === 'dusk'}
        />
      ))}
      {wildlife.butterflies && visit === day && <Insects butterfly />}
      {wildlife.fireflies && <Insects butterfly={false} />}
    </g>
  )
}
