import { isVine } from '../game/config/plants'
import { PothosArtwork } from './PothosArtwork'
import { vineArt } from './vineArt'
import { collectionArt } from './collectionArt'
import { dwarfOrangeArt } from './dwarfOrangeArt'
import { lettuceArt } from './lettuceArt'
import stageOne from './assets/rosie/stage-1.png'
import stageTwo from './assets/rosie/stage-2.png'
import stageThree from './assets/rosie/stage-3-soft.webp'
import type { PlantId } from '../game/config/plants'
import type { PlantStage } from '../game/types'

const rosieArtwork = {
  seed: { src: stageOne, width: 374, height: 262, rootX: 176, rootY: 252 },
  sprout: { src: stageTwo, width: 478, height: 424, rootX: 262, rootY: 336 },
  mature: { src: stageThree, width: 390, height: 383, rootX: 193, rootY: 367 },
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
  let sprite: {
    src: string
    width: number
    height: number
    rootX?: number
    rootY?: number
  }
  if (plantId === 'dwarf-orange') sprite = dwarfOrangeArt[stage]
  else if (plantId === 'lettuce') sprite = lettuceArt[stage]
  else {
    if (stage === 'leafy') return null
    sprite =
      plantId === 'rosie' ? rosieArtwork[stage] : collectionArt[plantId][stage]
  }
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
