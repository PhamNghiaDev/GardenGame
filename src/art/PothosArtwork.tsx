import type { PlantStage } from '../game/types'

function Leaf({
  x,
  y,
  angle,
  size = 1,
}: {
  x: number
  y: number
  angle: number
  size?: number
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}>
      <path
        d="M0 0 C-15 -18 -33 -6 -29 12 Q-26 32 -3 53 Q22 39 29 15 C38 -5 17 -18 0 0Z"
        fill="var(--color-vine-leaf)"
        stroke="var(--color-vine-stem)"
        strokeWidth="3"
      />
      <path
        d="M1 3 Q-7 19 -4 44 Q-17 25 -17 16 Q-10 20 -8 20 Q-7 11 1 3Z"
        fill="var(--color-vine-vein)"
      />
    </g>
  )
}

export function PothosIcon() {
  return (
    <svg className="pothos-icon" viewBox="-36 -19 76 78" aria-hidden="true">
      <Leaf x={0} y={0} angle={-10} />
    </svg>
  )
}

const vines: { path: string; leaves: [number, number, number][] }[] = [
  {
    path: 'M0 0 Q-106 -76 -128 24 C-165 92 -97 161 -125 234 Q-141 295 -111 348',
    leaves: [
      [-124, 16, 42],
      [-138, 59, -36],
      [-136, 100, 50],
      [-122, 146, -45],
      [-117, 186, 43],
      [-124, 236, -22],
      [-132, 275, 38],
      [-125, 319, -34],
      [-111, 346, 10],
    ],
  },
  {
    path: 'M0 0 Q100 -86 116 8 C141 60 90 112 108 163 Q121 216 91 245',
    leaves: [
      [110, -4, -48],
      [124, 37, 30],
      [117, 79, -48],
      [104, 120, 42],
      [107, 161, -39],
      [112, 201, 26],
      [94, 239, -20],
    ],
  },
  {
    path: 'M0 0 Q45 -42 53 10 Q35 65 56 117',
    leaves: [
      [51, 9, -45],
      [47, 46, 47],
      [46, 80, -40],
      [55, 112, 6],
    ],
  },
]

export function PothosArtwork({
  stage,
}: {
  stage: Exclude<PlantStage, 'empty'>
}) {
  const small = stage === 'seed'
  const full = stage === 'leafy' || stage === 'mature'
  return (
    <svg
      x={-180}
      y={-125}
      width={360}
      height={540}
      viewBox="-180 -125 360 540"
      data-plant-stage={stage}
      data-plant="pothos"
      overflow="visible"
    >
      {stage === 'mature' &&
        vines.map(({ path, leaves }) => (
          <g key={path}>
            <path
              d={path}
              stroke="var(--color-vine-stem)"
              strokeWidth="7"
              strokeLinecap="round"
              fill="none"
            />
            {leaves.map(([x, y, angle], index) => (
              <Leaf
                key={y}
                x={x}
                y={y}
                angle={angle}
                size={0.92 - 0.038 * index}
              />
            ))}
          </g>
        ))}
      <g transform={small ? 'scale(.4)' : full ? undefined : 'scale(.72)'}>
        <path
          d="M0 6 Q-8 -24 -44 -39 M0 6 Q4 -27 32 -58"
          stroke="var(--color-vine-stem)"
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
        <Leaf x={-42} y={-38} angle={106} />
        <Leaf x={31} y={-56} angle={-142} />
        {!small && <Leaf x={-4} y={-16} angle={157} size={0.82} />}
        {full && (
          <>
            <Leaf x={-37} y={-34} angle={48} />
            <Leaf x={24} y={-39} angle={-70} size={1.2} />
            <Leaf x={0} y={-10} angle={-18} size={0.84} />
          </>
        )}
      </g>
    </svg>
  )
}
