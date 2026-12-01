import { Lantern } from './Lantern'
import type { LampHook } from '../game/config/economy'

export const hookX = { left: 210, center: 1195, right: 1695 }

export function HangingLantern({
  src,
  hook,
  lit,
}: {
  hook: LampHook
  src: string
  lit: boolean
}) {
  return (
    <g data-lamp={hook} transform={`translate(${hookX[hook]} 0)`}>
      <path
        d="M0 0V360"
        fill="none"
        stroke="var(--color-garden-ink)"
        strokeWidth="5"
      />
      <svg
        x="-84"
        y="350"
        width="168"
        height="154"
        viewBox="0 0 120 110"
        overflow="visible"
      >
        <Lantern src={src} lit={lit} />
      </svg>
    </g>
  )
}
