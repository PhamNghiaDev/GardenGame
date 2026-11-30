export function CoinIcon() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <circle
        cx="20"
        cy="20"
        r="17"
        fill="var(--color-garden-coin)"
        stroke="var(--color-garden-coin-edge)"
        strokeWidth="3"
      />
      <circle
        cx="20"
        cy="20"
        r="10.5"
        fill="none"
        stroke="var(--color-garden-coin-edge)"
        strokeWidth="2.5"
        opacity=".7"
      />
      <path
        d="M14 13q3-3 6-3"
        stroke="#fff"
        strokeWidth="3"
        strokeLinecap="round"
        fill="none"
        opacity=".8"
      />
    </svg>
  )
}

export function InventoryIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path
        d="M10 11V9a6 6 0 0 1 12 0v2"
        fill="none"
        stroke="#a86f4a"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M5 12h22l-1.6 15a3 3 0 0 1-3 2.6H9.6a3 3 0 0 1-3-2.6Z"
        fill="#f0a97a"
        stroke="#c9825a"
        strokeWidth="2"
      />
      <rect x="10" y="17" width="12" height="6" rx="3" fill="#fff4e4" />
    </svg>
  )
}

export function MailboxIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" fill="none">
      <rect
        x="3"
        y="7"
        width="26"
        height="18"
        rx="4"
        fill="var(--color-garden-paper)"
        stroke="var(--color-tool-green-ink)"
        strokeWidth="2"
      />
      <path
        d="m4 10 10.1 7.5a3 3 0 0 0 3.8 0L28 10"
        fill="var(--color-tool-green)"
        stroke="var(--color-tool-green-ink)"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function ExitIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <path
        d="M9 9l14 14M23 9L9 23"
        stroke="#d46a5a"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function ShopIcon() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <g
        stroke="var(--color-garden-frame)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      >
        <rect
          x="11"
          y="27"
          width="42"
          height="29"
          rx="3"
          fill="var(--color-garden-paper)"
        />
        <path
          d="M7 28l5-15h40l5 15q-5 8-10 0-5 8-10 0-5 8-10 0-5 8-10 0-5 8-10 0Z"
          fill="var(--color-tool-green)"
        />
        <path
          d="m21 14-4 14q5 8 10 0l2-14Zm16 0v14q5 8 10 0l-4-14Z"
          fill="var(--color-garden-shop)"
          stroke="none"
        />
        <rect
          x="25"
          y="37"
          width="14"
          height="19"
          rx="3"
          fill="var(--color-garden-button-edge)"
        />
        <rect
          x="15"
          y="39"
          width="6"
          height="7"
          rx="2"
          fill="var(--color-garden-sage)"
          strokeWidth="1.5"
        />
        <rect
          x="43"
          y="39"
          width="6"
          height="7"
          rx="2"
          fill="var(--color-garden-sage)"
          strokeWidth="1.5"
        />
      </g>
      <circle cx="35" cy="47" r="1.4" fill="var(--color-garden-ink)" />
    </svg>
  )
}
