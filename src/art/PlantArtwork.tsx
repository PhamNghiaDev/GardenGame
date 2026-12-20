import stageOne from './assets/rosie/stage-1.png'
import stageTwo from './assets/rosie/stage-2.png'
import stageThree from './assets/rosie/stage-3.png'
import roseOne from './assets/rose/stage-1.png'
import roseTwo from './assets/rose/stage-2.png'
import roseThree from './assets/rose/stage-3.png'
import { ROSE_ID } from '../game/config/plants'
import type { PlantId } from '../game/config/plants'
import type { PlantStage } from '../game/types'

const rosieArtwork = {
  seed: { src: stageOne, width: 374, height: 262, rootX: 176, rootY: 252 },
  sprout: { src: stageTwo, width: 478, height: 424, rootX: 262, rootY: 336 },
  mature: { src: stageThree, width: 474, height: 443, rootX: 240, rootY: 352 },
}

const roseArtwork = {
  seed: { src: roseOne, width: 512, height: 512, rootX: 264, rootY: 400 },
  sprout: { src: roseTwo, width: 512, height: 512, rootX: 256, rootY: 395 },
  mature: { src: roseThree, width: 512, height: 512, rootX: 256, rootY: 398 },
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
  scale: baseScale,
}: PlantArtworkProps) {
  const artwork =
    plantId === ROSE_ID
      ? roseArtwork
      : plantId === 'rosie'
        ? rosieArtwork
        : null
  if (!artwork || stage === 'empty') return null
  const { src, rootX, rootY, height, width } = artwork[stage]
  const scale = plantId === ROSE_ID ? baseScale * 1.05 : baseScale

  return (
    <g transform={`translate(${x} ${y})`}>
      <image
        className="plant-art"
        data-plant-stage={stage}
        href={src}
        x={-rootX * scale}
        y={-rootY * scale}
        width={width * scale}
        height={height * scale}
      />
    </g>
  )
}
