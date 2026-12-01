import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import type { GardenPreview } from '../../game/systems/gardenPreview'
import { GardenAtmosphere } from './GardenAtmosphere'
import { getDaylight } from '../../game/systems/daylight'
import { stageHeight, stageWidth } from './layout'

const refreshMs = 500

export function DaylightLayer({
  children,
  nightBackground,
  lamp,
  sceneWindow,
  garden,
  visitCode,
}: {
  children: ReactNode
  nightBackground: string
  lamp: string
  sceneWindow: Window
  garden: GardenPreview
  visitCode?: string
}) {
  const settings = garden.daylight
  const [light, setLight] = useState(() => getDaylight(Date.now(), settings))

  useEffect(() => {
    const document = sceneWindow.document
    let timer: number

    function refresh() {
      sceneWindow.clearTimeout(timer)
      if (document.hidden) return

      const now = Date.now()
      setLight(getDaylight(now, settings))
      if (!settings.enabled) return
      timer = sceneWindow.setTimeout(refresh, refreshMs - (now % refreshMs))
    }

    refresh()
    document.addEventListener('visibilitychange', refresh)
    return () => {
      sceneWindow.clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [sceneWindow, settings])

  return (
    <>
      <image
        aria-hidden="true"
        pointerEvents="none"
        className="scene-light-tint"
        href={nightBackground}
        width={stageWidth}
        height={stageHeight}
        preserveAspectRatio="none"
        style={{ opacity: light.darkness }}
      />
      {children}
      <g
        aria-hidden="true"
        data-daylight-phase={light.phase}
        pointerEvents="none"
      >
        <rect
          className="scene-light-tint"
          width={stageWidth}
          height={stageHeight}
          fill="var(--color-garden-night-tint)"
          style={{ opacity: light.darkness * 0.16 }}
        />
        <rect
          className="scene-light-tint"
          width={stageWidth}
          height={stageHeight}
          fill={
            light.phase === 'dawn'
              ? 'var(--color-garden-dawn-tint)'
              : 'var(--color-garden-dusk-tint)'
          }
          style={{ opacity: light.glow * 0.24 }}
        />
      </g>
      <GardenAtmosphere
        lamp={lamp}
        garden={garden}
        phase={light.phase}
        sceneWindow={sceneWindow}
        visitCode={visitCode}
      />
    </>
  )
}
