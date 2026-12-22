import { type CSSProperties } from 'react'
import { potIds } from '../../game/types'
import { skyFadeMs } from '../../game/systems/daylight'
import { PlantArtwork } from '../../art/PlantArtwork'
import { PotArtwork } from '../../art/PotArtwork'
import { Background } from './Background'
import balcony from '../../art/assets/scene/balcony.png'
import type { Layout } from './layout'
import { getPlantStage } from '../../game/systems/growth'
import type { GameSave } from '../../game/types'
import {
  placementZones,
  balconyOffset,
  screenY,
  rootHeight,
  plantScale,
  type depthOrder,
  potHeight,
  potSize,
  stageHeight,
  stageWidth,
} from './layout'

interface BalconyProps {
  pots: GameSave['pots']
  order: ReturnType<typeof depthOrder>
  layout: Layout
  placing?: boolean
  now: number
}

export function Balcony({ placing, pots, now, layout, order }: BalconyProps) {
  const viewBox = `0 0 ${stageWidth} ${stageHeight}`

  return (
    <div
      className="balcony"
      style={{ '--sky-fade': `${skyFadeMs}ms` } as CSSProperties}
      role="img"
      aria-label={`Ban công với ${order.length} chậu cây`}
    >
      <svg viewBox={viewBox}>
        <Background />
        <image
          className="balcony-art"
          href={balcony}
          y={balconyOffset}
          width={stageWidth}
          height={stageHeight}
          preserveAspectRatio="none"
        />
        {placing && (
          <>
            <defs>
              <pattern
                id="placement-stripes"
                width="29"
                height="29"
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <rect width="13" height="29" fill="white" />
              </pattern>
              <mask id="placement-mask">
                <rect
                  width={stageWidth}
                  height={stageHeight}
                  fill="url(#placement-stripes)"
                />
              </mask>
            </defs>
            {placementZones.map((zone, i) => (
              <g key={zone.y}>
                <rect
                  {...zone}
                  rx="17"
                  fill={i === 0 ? '#31cab2' : '#87ffe9'}
                  opacity={i === 0 ? 0.3 : 0.55}
                  mask="url(#placement-mask)"
                />
                <rect
                  {...zone}
                  rx="17"
                  stroke="white"
                  strokeWidth="10.65"
                  fill="none"
                />
              </g>
            ))}
          </>
        )}
      </svg>
      {/* Keep each plant mounted in place. Moving SVG nodes restarts CSS animations. */}
      {potIds(pots).map((id) => {
        const { x, y } = layout[id]!
        const pot = pots[id] ?? null
        const stage = getPlantStage(pot, now)
        return (
          <svg key={id} viewBox={viewBox} style={{ zIndex: order.indexOf(id) }}>
            <g
              className="garden-object"
              transform={`translate(${x} ${screenY(y)})`}
            >
              <PotArtwork x={-potSize / 2} y={-potHeight} size={potSize} />
              {pot && (
                <PlantArtwork
                  key={stage}
                  plantId={pot.plantId}
                  stage={stage}
                  x={0}
                  y={-rootHeight}
                  scale={plantScale}
                />
              )}
            </g>
          </svg>
        )
      })}
    </div>
  )
}
