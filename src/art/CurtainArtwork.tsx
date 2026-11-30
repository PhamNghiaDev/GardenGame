export function CurtainArtwork({
  x,
  y,
  width,
  height,
}: {
  x?: number
  y?: number
  width?: number
  height?: number
}) {
  return (
    <svg
      x={x}
      y={y}
      width={width}
      height={height}
      viewBox="0 0 132 116"
      fill="none"
      aria-hidden="true"
      pointerEvents="none"
    >
      <g stroke="var(--color-garden-frame)" strokeLinecap="round">
        <path d="M8 9Q65 7.8 124 9" strokeWidth="3.3" />
        <circle cx="6.5" cy="9" r="3" fill="var(--color-curtain-thread)" />
        <circle cx="125.5" cy="9" r="3" fill="var(--color-curtain-thread)" />
      </g>
      <g strokeLinejoin="round">
        <path
          d="M13 13q19-3 41 0c-3 27-10 46-23 61 7 7 15 17 16 28-10 7-25 7-37 6C15 92 19 82 21 73 14 55 11 33 13 13Zm106 0q-21-3-42 0c4 26 11 45 24 61-8 7-13 18-16 29 11 6 24 7 36 4-5-12-8-23-10-34 7-18 10-40 8-60Z"
          fill="var(--color-curtain-linen)"
          stroke="var(--color-vine-stem)"
          strokeWidth="2"
        />
        <path
          d="M15 15l8-1c-1 21-1 41 2 59-1 12-4 24-8 33l-5 1c4-13 8-25 9-34-6-18-8-37-6-58Zm25 0 12-1C48 44 41 60 29 73c9 10 14 19 16 28l-7 3c-2-10-7-24-14-30Q39 54 40 15Zm77 0-8-1c1 21 1 41-2 60 0 11 4 22 8 32l5 1c-4-13-8-24-10-34 6-17 8-37 7-58Zm-25 0-13-2c5 30 12 47 24 60-8 11-13 20-16 29l7 2c2-10 7-23 14-30Q92 54 92 15Z"
          fill="var(--color-curtain-fold)"
        />
        <path
          d="M26 16c-2 20-1 40 1 54m8-55c-1 20-3 37-7 53m-7 33c3-8 5-16 5-22m8 23q-2-14-7-23m78-63c2 21 1 40-1 54m-8-55c1 20 3 37 7 53m8 33c-3-8-5-16-5-22m-8 23q2-14 7-23"
          stroke="var(--color-curtain-stitch)"
          strokeWidth="1.55"
          strokeLinecap="round"
          opacity=".85"
        />
        <path
          d="M13 103q14 1 31-5m44 1q14 5 29 3"
          stroke="var(--color-curtain-stitch)"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeDasharray="1.8 2.5"
        />
        <path
          d="M20 73q6 3 13 0m66 0q7 3 13 0m-87 3-5 9m5-9 4 9m78-9-4 9m4-9 5 9"
          stroke="var(--color-curtain-thread)"
          strokeWidth="2.65"
          strokeLinecap="round"
        />
        <g
          fill="var(--color-curtain-stitch)"
          stroke="var(--color-vine-stem)"
          strokeWidth=".65"
        >
          <path d="M23 96q-2-5-5-5 0 5 5 5Zm1-1q5-1 5-5-4 1-5 5Zm84 1q2-5 5-5 0 5-5 5Zm-1-1q-5-1-5-5 4 1 5 5Z" />
        </g>
      </g>
    </svg>
  )
}

export function DecorIcon() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" fill="none">
      <g
        stroke="var(--color-garden-frame)"
        strokeWidth="2.15"
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path
          d="M11 33v4m18-4v4M10 23V11a5 5 0 0 1 5-5h10a5 5 0 0 1 5 5v12"
          fill="var(--color-curtain-linen)"
        />
        <path
          d="M10 23H8a3.5 3.5 0 1 1 7 0v3h10v-3a3.5 3.5 0 1 1 7 0v6a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4v-6Z"
          fill="var(--color-garden-button-edge)"
        />
        <path d="M15 26q5-2 10 0" stroke="var(--color-garden-paper)" />
      </g>
    </svg>
  )
}
