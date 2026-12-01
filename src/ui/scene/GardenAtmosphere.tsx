import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { HangingLantern } from '../../art/HangingLantern'
import { startBirdsong } from '../../audio/birds'
import type { CatPrey } from '../../game/systems/catChase'
import type { DaylightPhase } from '../../game/systems/daylight'
import type { GardenPreview } from '../../game/systems/gardenPreview'
import { useGameStore } from '../../store/gameStore'
import { GardenInsect } from './GardenInsect'

function Insects({ kind }: { kind: CatPrey }) {
  const [points] = useState(() =>
    Array.from({ length: kind === 'butterfly' ? 3 : 8 }, (_, i) => ({
      x: 200 + ((i * 473 + Math.random() * 320) % 1500),
      y: 520 + Math.random() * 440,
      delay: -Math.random() * 12,
      speed: 7 + Math.random() * 8,
    })),
  )
  return (
    <g data-wildlife={kind === 'butterfly' ? 'butterflies' : 'fireflies'}>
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
            <GardenInsect kind={kind} alternate={i % 2 === 1} />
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
  lamps,
  prey,
  birds,
}: {
  phase: DaylightPhase
  sceneWindow: Window
  lamps: GardenPreview['lamps']
  prey: CatPrey | null | undefined
  birds: boolean
  lamp: string
}) {
  const muted = useGameStore((state) => state.save.audioMuted)
  const effectsVolume = useGameStore((state) => state.save.audio.effectsVolume)
  const playBirds = birds && !muted && effectsVolume > 0
  useEffect(() => {
    if (playBirds) return startBirdsong(sceneWindow)
  }, [playBirds, sceneWindow])
  return (
    <g pointerEvents="none" aria-hidden="true">
      {lamps.map((hook) => (
        <HangingLantern
          src={lamp}
          key={hook}
          hook={hook}
          lit={phase === 'night' || phase === 'dusk'}
        />
      ))}
      {prey && <Insects key={prey} kind={prey} />}
    </g>
  )
}
