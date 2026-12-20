import { useEffect, useRef, useState } from 'react'
import day from '../../art/assets/scene/cycle/Background.png'
import dusk from '../../art/assets/scene/cycle/BG_Dusk.png'
import night from '../../art/assets/scene/cycle/BG_Night.png'
import dawn from '../../art/assets/scene/cycle/BG_Dawn.png'
import lamps from '../../art/assets/scene/cycle/Overlay_Lamp.png'
import windows from '../../art/assets/scene/cycle/Hardlight_Window.png'
import {
  daylightAt,
  darkPauseMs,
  windowDelayMs,
} from '../../game/systems/daylight'
import { useSceneClock } from '../../store/sceneClock'
import { stageWidth, stageHeight } from './layout'

// All six source layers have the same canvas. Keep them registered as one group.
const frame = {
  x: -stageWidth * 0.13,
  y: -64,
  width: stageWidth * 1.14,
  height: stageHeight * 1.105,
  preserveAspectRatio: 'none',
}

export function BackgroundLayers({
  phase,
  instant,
}: {
  instant: boolean
  phase: ReturnType<typeof daylightAt>
}) {
  const nightLayer = useRef<SVGImageElement>(null)
  const isNight = phase.sky === 'night'
  const [dark, setDark] = useState(false)
  const [lampsReady, setLampsReady] = useState(false)

  // A background tab can start the visual transition later than the clock.
  useEffect(() => {
    if (!isNight) return
    if (instant) {
      setDark(true)
      return
    }
    let cancelled = false
    let timer: ReturnType<typeof setTimeout>
    const fades = nightLayer.current?.getAnimations() ?? []
    void Promise.allSettled(fades.map((fade) => fade.finished)).then(() => {
      if (!cancelled) timer = setTimeout(() => setDark(true), darkPauseMs)
    })
    return () => {
      cancelled = true
      clearTimeout(timer)
      setDark(false)
    }
  }, [isNight, instant])

  const lampsOn = phase.lamps && (instant || !isNight || dark)
  useEffect(() => {
    if (!lampsOn) return
    if (instant) {
      setLampsReady(true)
      return
    }
    const timer = setTimeout(() => setLampsReady(true), windowDelayMs)
    return () => {
      clearTimeout(timer)
      setLampsReady(false)
    }
  }, [lampsOn, instant])

  return (
    <g
      className="sky-layers"
      data-sky={phase.sky}
      data-seek={instant || undefined}
      style={{ isolation: 'isolate' }}
    >
      <image {...frame} href={day} />
      <image
        {...frame}
        href={dusk}
        className="sky-phase"
        opacity={phase.sky === 'dusk' ? 1 : 0}
      />
      <image
        {...frame}
        ref={nightLayer}
        href={night}
        className="sky-phase"
        opacity={phase.sky === 'night' ? 1 : 0}
      />
      <image
        {...frame}
        href={dawn}
        className="sky-phase sky-dawn"
        opacity={phase.sky === 'dawn' ? 1 : 0}
      />
      {/* Lights blend with the current sky without inheriting its fade. */}
      <image
        {...frame}
        href={lamps}
        className="street-lights"
        style={{ mixBlendMode: 'overlay' }}
        opacity={lampsOn ? 1 : 0}
      />
      <image
        {...frame}
        href={windows}
        className="window-lights"
        style={{ mixBlendMode: 'hard-light' }}
        opacity={phase.windows && (instant || lampsReady) ? 1 : 0}
      />
    </g>
  )
}

export function Background() {
  const clock = useSceneClock()
  const [snapshot, setSnapshot] = useState(() => ({
    clock,
    phase: daylightAt(clock.position),
  }))
  const { startedAt } = clock
  const phase =
    snapshot.clock === clock ? snapshot.phase : daylightAt(clock.position)
  const instant = snapshot.clock !== clock
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    function sync() {
      clearTimeout(timer)
      const current = daylightAt(Date.now() - startedAt)
      setSnapshot({ clock, phase: current })
      timer = setTimeout(sync, current.nextInMs)
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('pageshow', sync)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('pageshow', sync)
    }
  }, [startedAt, clock])
  return <BackgroundLayers phase={phase} instant={instant} />
}
