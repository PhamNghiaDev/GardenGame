import { isVine } from '../game/config/plants'
import { PothosArtwork } from './PothosArtwork'
import { vineArt } from './vineArt'
import { collectionArt } from './collectionArt'
import { dwarfOrangeArt } from './dwarfOrangeArt'
import stageOne from './assets/rosie/stage-1.png'
import stageTwo from './assets/rosie/stage-2.png'
import stageThree from './assets/rosie/stage-3.png'
import type { PlantId } from '../game/config/plants'
import type { PlantStage } from '../game/types'

const rosieArtwork = {
  seed: { src: stageOne, width: 374, height: 262, rootX: 176, rootY: 252 },
  sprout: { src: stageTwo, width: 478, height: 424, rootX: 262, rootY: 336 },
  mature: { src: stageThree, width: 474, height: 443, rootX: 240, rootY: 352 },
}

interface PlantArtworkProps {
  plantId: PlantId
  stage: PlantStage
  x: number
  y: number
  scale: number
}

export function PlantArtwork({
  plantId,
  stage,
  x,
  y,
  scale,
}: PlantArtworkProps) {
  if (stage === 'empty') return null
  if (plantId === 'pothos')
    return (
      <g transform={`translate(${x} ${y}) scale(${scale})`}>
        <PothosArtwork stage={stage} />
      </g>
    )
  if (isVine(plantId)) {
    const { src, width, height, rootY } = vineArt[plantId][stage]
    return (
      <image
        className="plant-art"
        data-plant-stage={stage}
        href={src}
        x={x - (width * scale) / 2}
        y={y - rootY * scale}
        width={width * scale}
        height={height * scale}
      />
    )
  }
  const sprite: {
    src: string
    width: number
    height: number
    rootX?: number
    rootY?: number
  } | null =
    plantId === 'dwarf-orange'
      ? dwarfOrangeArt[stage]
      : stage === 'leafy'
        ? null
        : plantId === 'rosie'
          ? rosieArtwork[stage]
          : collectionArt[plantId][stage]
  if (!sprite) return null
  const { src, width, height } = sprite
  const { rootX = width / 2, rootY = height - 2 } = sprite

  return (
    <image
      className="plant-art"
      data-plant-stage={stage}
      href={src}
      x={x - rootX * scale}
      y={y - rootY * scale}
      width={width * scale}
      height={height * scale}
    />
  )
}
