import { useTranslation } from '../i18n'
import { useId } from 'react'
import type { ReactNode } from 'react'
import { PlantArtwork } from '../../art/PlantArtwork'
import { PotArtwork } from '../../art/PotArtwork'
import { StoolArtwork } from '../../art/StoolArtwork'
import { TeaTableArtwork } from '../../art/TeaTableArtwork'
import deck from '../../art/assets/scene/balcony-deck.webp'
import largePotArtwork from '../../art/assets/dwarf-orange/large-pot.webp'
import tubeArtwork from '../../art/assets/lettuce/tube.webp'
import benchArtwork from '../../art/assets/furniture/cream-bench.webp'
import {
  POT_IDS,
  BENCH_SLOT,
  HANGING_IDS,
  HYDROPONIC_SLOT,
  isHanging,
  LARGE_POT_SLOT,
} from '../../game/config/economy'
import { BENCH_LAYOUT, STOOL_LAYOUT } from '../../game/config/scenes'
import { getPlantStage } from '../../game/systems/growth'
import type { GardenPreview } from '../../game/systems/gardenPreview'
import { DaylightLayer } from './DaylightLayer'
import { BalconyCat } from './BalconyCat'
import { GardenAtmosphere } from './GardenAtmosphere'
import {
  hydroponicTube,
  leftWindowCurtain,
  potLayout,
  stageHeight,
  stageWidth,
} from './layout'
import { sceneArt, type originalSceneArt } from './sceneArt'
import { useGardenAtmosphere } from './useGardenAtmosphere'

// Coordinates in the original 1920 × 1440 artwork. The posts overlap the floor lip.
const deckTop = 1094
const railingTop = 718
const railingHeight = 384

interface BalconyProps {
  garden: GardenPreview
  sceneWindow: Window
  now: number
  visitCode?: string
  largePot?: boolean
  bench?: boolean
  children?: ReactNode
  cat?: {
    toolActive: boolean
    yarnInstalled: boolean
    yarnCanPlay: boolean
  }
}

export function Balcony({
  garden,
  now,
  sceneWindow,
  visitCode,
  largePot,
  bench,
  children,
  cat,
}: BalconyProps) {
  const t = useTranslation()
  const titleId = useId()
  const { pots } = garden
  const art = sceneArt[garden.scene ?? 'original']
  const { light, prey, birds } = useGardenAtmosphere(
    garden,
    sceneWindow,
    visitCode,
  )

  return (
    <>
      <svg
        className="balcony"
        data-scene={garden.scene ?? 'original'}
        viewBox={`0 0 ${stageWidth} ${stageHeight}`}
        role="img"
        aria-labelledby={titleId}
      >
        <title id={titleId}>
          {bench
            ? t('Ban công với băng ghế gỗ')
            : pots.hanging === undefined
              ? t('Ban công với ba chậu cây')
              : t(
                  'Ban công với 3 chậu đặt và {0} chậu treo',
                  HANGING_IDS.filter((id) => pots[id] !== undefined).length,
                )}
          {pots[HYDROPONIC_SLOT] !== undefined && ` · ${t('Ống thủy canh')}`}
        </title>
        <image
          href={art.day}
          width={stageWidth}
          height={stageHeight}
          preserveAspectRatio="none"
        />
        <DaylightLayer nightBackground={art.night} light={light}>
          <BalconyArtwork
            garden={garden}
            now={now}
            art={art}
            largePot={largePot}
            bench={bench}
          />
        </DaylightLayer>
        <GardenAtmosphere
          lamp={art.lamp}
          lamps={garden.lamps}
          phase={light.phase}
          sceneWindow={sceneWindow}
          prey={prey}
          birds={birds}
        />
      </svg>
      {children}
      {cat && (
        <BalconyCat
          {...cat}
          sceneWindow={sceneWindow}
          stoolInstalled={!!garden.stool}
          benchInstalled={!!bench}
          prey={prey}
          pots={pots}
        />
      )}
    </>
  )
}

export function BalconyArtwork({
  garden: { pots, curtain, stool, teaTable, scene = 'original' },
  now,
  art,
  largePot = false,
  bench = false,
}: {
  garden: Pick<
    GardenPreview,
    'pots' | 'curtain' | 'stool' | 'teaTable' | 'scene'
  >
  now: number
  art: typeof originalSceneArt
  largePot?: boolean
  bench?: boolean
}) {
  return (
    <>
      {curtain && (
        <g data-curtain={curtain}>
          <image
            href={art.curtain}
            {...leftWindowCurtain}
            pointerEvents="none"
          />
        </g>
      )}
      <image
        href={deck}
        y={deckTop}
        width={stageWidth}
        height={stageHeight - deckTop}
        preserveAspectRatio="none"
      />
      <image
        href={art.railing}
        y={railingTop}
        width={stageWidth}
        height={railingHeight}
        preserveAspectRatio="none"
      />

      {stool && (
        <svg {...STOOL_LAYOUT}>
          <StoolArtwork scene={scene} />
        </svg>
      )}
      {teaTable && (
        <svg x={23} y={1102} width={174} height={237}>
          <TeaTableArtwork />
        </svg>
      )}
      {bench && (
        <g pointerEvents="none">
          <ellipse
            cx={BENCH_LAYOUT.x + BENCH_LAYOUT.width / 2}
            cy={BENCH_LAYOUT.y + BENCH_LAYOUT.height * 0.94}
            rx={BENCH_LAYOUT.width * 0.47}
            ry={BENCH_LAYOUT.height * 0.11}
            fill="var(--color-stool-ink)"
            opacity=".2"
          />
          <image data-bench="" href={benchArtwork} {...BENCH_LAYOUT} />
        </g>
      )}
      {POT_IDS.map((id) => {
        if (pots[id] === undefined || (bench && id === BENCH_SLOT)) return null
        if (id === HYDROPONIC_SLOT)
          return (
            <image
              key={id}
              data-hydroponic-tube=""
              href={tubeArtwork}
              {...hydroponicTube}
              preserveAspectRatio="none"
            />
          )
        const { x, y, size } = potLayout(id, largePot)
        const hanging = isHanging(id)
        return (
          <g key={id} data-pot-slot={id}>
            {hanging && (
              <path
                d={`M ${x} 0 V ${y - size * 0.68} L ${x - size * 0.43} ${y + size * 0.17} M ${x} ${y - size * 0.68} L ${x + size * 0.43} ${y + size * 0.17}`}
                fill="none"
                stroke="var(--color-garden-ink)"
                strokeWidth="7"
                strokeLinecap="round"
              />
            )}
            <PotArtwork
              src={
                largePot && id === LARGE_POT_SLOT
                  ? largePotArtwork
                  : hanging
                    ? art.hangingPot
                    : art.floorPot
              }
              x={x - size / 2}
              y={y}
              size={size}
            />
          </g>
        )
      })}
      {POT_IDS.map((id) => {
        const pot = pots[id]
        if (!pot || (bench && id === BENCH_SLOT)) return null
        const { x, rootY, scale } = potLayout(id, largePot)
        const stage = getPlantStage(pot, now)
        return (
          <g
            key={id}
            data-plant-slot={id}
            transform={`translate(${x} ${rootY})`}
          >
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
