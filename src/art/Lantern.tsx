import { useId } from 'react'

export function Lantern({ lit, src }: { lit: boolean; src: string }) {
  const halo = useId()
  const core = useId()

  return (
    <svg viewBox="0 0 120 110" overflow="visible" aria-hidden="true">
      <defs>
        <radialGradient id={halo}>
          <stop stopColor="var(--color-garden-coin)" stopOpacity=".72" />
          <stop
            offset=".42"
            stopColor="var(--color-garden-coin)"
            stopOpacity=".32"
          />
          <stop
            offset="1"
            stopColor="var(--color-garden-coin)"
            stopOpacity="0"
          />
        </radialGradient>
        <radialGradient id={core}>
          <stop stopColor="var(--color-garden-stage)" stopOpacity=".95" />
          <stop
            offset=".48"
            stopColor="var(--color-garden-coin)"
            stopOpacity=".66"
          />
          <stop
            offset="1"
            stopColor="var(--color-garden-coin)"
            stopOpacity="0"
          />
        </radialGradient>
      </defs>
      {lit && (
        <ellipse cx="60" cy="62" rx="77" ry="68" fill={`url(#${halo})`} />
      )}
      <image href={src} width="120" height="110" />
      {lit && (
        <ellipse cx="60" cy="62" rx="20" ry="18" fill={`url(#${core})`} />
      )}
    </svg>
  )
}
