import type { ReactNode } from 'react'
import type { getDaylight } from '../../game/systems/daylight'
import { stageHeight, stageWidth } from './layout'

export function DaylightLayer({
  children,
  nightBackground,
  light,
}: {
  children: ReactNode
  nightBackground: string
  light: ReturnType<typeof getDaylight>
}) {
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
    </>
  )
}
