import yarnBall from './assets/pets/yarn-ball.webp'
import { CAT_YARN } from '../game/config/pets'
import { BALCONY_SIZE } from '../game/config/scenes'

const size = (BALCONY_SIZE.width * CAT_YARN.ballWidth) / 100
const floor = BALCONY_SIZE.height * (1 - CAT_YARN.ballBottom / 100)
const centerY = floor - size / 2

export function YarnBallArtwork({
  x = CAT_YARN.rightX,
  rotation = 0,
}: {
  x?: number
  rotation?: number
}) {
  const centerX = (BALCONY_SIZE.width * x) / 100
  return (
    <g data-yarn-ball="" transform={`translate(${centerX} ${centerY})`}>
      <ellipse
        cy={size * 0.4}
        rx={size * 0.36}
        ry={size * 0.085}
        fill="var(--color-garden-ink)"
        opacity={0.26}
      />
      <image
        href={yarnBall}
        x={-size / 2}
        y={-size / 2}
        width={size}
        height={size}
        transform={`rotate(${rotation})`}
      />
    </g>
  )
}
