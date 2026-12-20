import { type CSSProperties } from 'react'
import { POT_IDS } from '../../game/config/economy'
import { skyFadeMs } from '../../game/systems/daylight'
import { PlantArtwork } from '../../art/PlantArtwork'
import { PotArtwork } from '../../art/PotArtwork'
import { Background } from './Background'
import balcony from '../../art/assets/scene/balcony.png'
import type { Layout } from './layout'
import { getPlantStage } from '../../game/systems/growth'
import type { GameSave } from '../../game/types'
import {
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
  now: number
}

export function Balcony({ pots, now, layout, order }: BalconyProps) {
  const viewBox = `0 0 ${stageWidth} ${stageHeight}`

  return (
    <div
      className="balcony"
      style={{ '--sky-fade': `${skyFadeMs}ms` } as CSSProperties}
      role="img"
      aria-label="Ban công với ba chậu cây"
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
      </svg>
      {/* Keep each plant mounted in place. Moving SVG nodes restarts CSS animations. */}
      {POT_IDS.map((id) => {
        const { x, y } = layout[id]
        const pot = pots[id]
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
