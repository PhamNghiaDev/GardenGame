import { useTranslation } from '../i18n'
import { useId } from 'react'
import { CurtainArtwork } from '../../art/CurtainArtwork'
import { PlantArtwork } from '../../art/PlantArtwork'
import { PotArtwork } from '../../art/PotArtwork'
import background from '../../art/assets/scene/background.jpg'
import balcony from '../../art/assets/scene/balcony.png'
import { POT_IDS, HANGING_IDS, isHanging } from '../../game/config/economy'
import { getPlantStage } from '../../game/systems/growth'
import type { GardenPreview } from '../../game/systems/gardenPreview'
import { DaylightLayer } from './DaylightLayer'
import { leftWindowCurtain, potLayout, stageHeight, stageWidth } from './layout'

interface BalconyProps {
  garden: GardenPreview
  sceneWindow: Window
  now: number
  visitCode?: string
}

export function Balcony({ garden, now, sceneWindow, visitCode }: BalconyProps) {
  const t = useTranslation()
  const titleId = useId()
  const { pots } = garden

  return (
    <svg
      className="balcony"
      viewBox={`0 0 ${stageWidth} ${stageHeight}`}
      role="img"
      aria-labelledby={titleId}
    >
      <title id={titleId}>
        {pots.hanging === undefined
          ? t('Ban công với ba chậu cây')
          : t(
              'Ban công với 3 chậu đặt và {0} chậu treo',
              HANGING_IDS.filter((id) => pots[id] !== undefined).length,
            )}
      </title>
      <image
        href={background}
        width={stageWidth}
        height={stageHeight}
        preserveAspectRatio="none"
      />
      <DaylightLayer
        garden={garden}
        sceneWindow={sceneWindow}
        visitCode={visitCode}
      >
        <BalconyArtwork garden={garden} now={now} />
      </DaylightLayer>
    </svg>
  )
}

export function BalconyArtwork({
  garden: { pots, curtain },
  now,
}: {
  garden: Pick<GardenPreview, 'pots' | 'curtain'>
  now: number
}) {
  return (
    <>
      {curtain && (
        <g data-curtain={curtain}>
          <CurtainArtwork {...leftWindowCurtain} />
        </g>
      )}
      <image
        href={balcony}
        width={stageWidth}
        height={stageHeight}
        preserveAspectRatio="none"
      />

      {POT_IDS.map((id) => {
        if (pots[id] === undefined) return null
        const { x, y, size } = potLayout(id)
        return (
          <g key={id}>
            {isHanging(id) && (
              <path
                d={`M ${x} 0 V ${y - size * 0.68} L ${x - size * 0.43} ${y + size * 0.17} M ${x} ${y - size * 0.68} L ${x + size * 0.43} ${y + size * 0.17}`}
                fill="none"
                stroke="var(--color-garden-ink)"
                strokeWidth="7"
                strokeLinecap="round"
              />
            )}
            <PotArtwork x={x - size / 2} y={y} size={size} />
          </g>
        )
      })}
      {POT_IDS.map((id) => {
        const pot = pots[id]
        if (!pot) return null
        const { x, rootY, scale } = potLayout(id)
        const stage = getPlantStage(pot, now)
        return (
          <g key={id} transform={`translate(${x} ${rootY})`}>
            <g className="plant-sway" data-slot={id}>
              <PlantArtwork
                plantId={pot.plantId}
                stage={stage}
                x={0}
                y={0}
                scale={scale}
              />
            </g>
          </g>
        )
      })}
    </>
  )
}
