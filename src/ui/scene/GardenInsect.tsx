import type { CatPrey } from '../../game/systems/catChase'

export function GardenInsect({
  kind,
  alternate = false,
}: {
  kind: CatPrey
  alternate?: boolean
}) {
  if (kind === 'firefly') {
    return (
      <g className="firefly-glow" fill="var(--color-garden-coin)">
        <circle r="16" opacity=".13" />
        <circle r="9" opacity=".3" />
        <circle r="4.5" fill="var(--color-garden-stage)" />
      </g>
    )
  }
  return (
    <g transform={`rotate(${alternate ? 12 : -14})`}>
      <g
        className="butterfly-wings"
        fill={
          alternate
            ? 'var(--color-garden-exit-edge)'
            : 'var(--color-garden-coin)'
        }
        stroke="var(--color-garden-ink)"
        strokeWidth="2"
      >
        <path d="M0 3 C-31 -33 -40 -5 -15 8 C-30 22 -7 32 0 8 C8 27 28 18 17 7 C45 -13 19 -30 0 3Z" />
        <path d="M0 -3 Q-1 3 1 12" fill="none" strokeWidth="4" />
      </g>
    </g>
  )
}
