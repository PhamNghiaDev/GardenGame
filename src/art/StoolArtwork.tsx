import type { SceneId } from '../game/config/scenes'

const cushionColors = {
  original: 'var(--color-stool-sage)',
  'lakeside-village': 'var(--color-stool-lake)',
  'misty-tea-hills': 'var(--color-stool-tea)',
  'lantern-river': 'var(--color-stool-clay)',
  'seabreeze-lighthouse': 'var(--color-stool-sea)',
} satisfies Record<SceneId, string>

export function StoolArtwork({ scene }: { scene: SceneId }) {
  return (
    <svg
      viewBox="0 0 120 100"
      aria-hidden="true"
      data-stool=""
      pointerEvents="none"
    >
      <ellipse
        cx="62"
        cy="91"
        rx="48"
        ry="7"
        fill="var(--color-stool-ink)"
        opacity=".22"
      />
      <g
        stroke="var(--color-stool-ink)"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path
          d="m42 35 7 1-5 42q-4 4-9 1l2-44m37 1 8-1 7 42q-3 5-9 2l-8-42"
          fill="var(--color-stool-wood-shade)"
        />
        <path d="m30 66 58 1 1 6-60 1z" fill="var(--color-stool-wood-shade)" />
        <path
          d="M32 40 22 88q-3 5-10 2l10-51m64 1 11 48q4 5 11 1L97 38"
          fill="var(--color-stool-wood)"
        />
        <path
          d="M8 29c0-9 26-15 53-15 31 0 51 7 51 16l-1 10c-2 9-27 14-52 14-29 0-48-7-50-15Z"
          fill="var(--color-stool-wood)"
        />
        <path
          d="M9 28c3-8 26-14 52-14 29 0 50 6 51 15-1 10-22 16-51 16S11 38 9 28Z"
          fill="var(--color-stool-wood-light)"
        />
        <path
          d="M17 24c2-9 18-16 43-16 26 0 43 5 44 14l-1 5c-2 8-18 13-43 13-26 0-43-6-43-13Z"
          fill={cushionColors[scene]}
        />
      </g>
      <path
        d="M23 25c10 6 39 11 65 4m-54-9q19-7 44-4"
        fill="none"
        stroke="var(--color-stool-thread)"
        strokeWidth="2"
        strokeLinecap="round"
        opacity=".76"
      />
      <path
        d="M23 52 17 82m78-31 7 32M24 43l8 2m49 1 10-2"
        fill="none"
        stroke="var(--color-stool-wood-light)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}
