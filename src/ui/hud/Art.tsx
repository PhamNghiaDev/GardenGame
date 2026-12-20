import type { CSSProperties } from 'react'

// One container unit is 1% of the 1920-wide artboard.
export function box(x: number, y: number, w: number, h: number): CSSProperties {
  return {
    position: 'absolute',
    left: x / 19.2 + 'cqw',
    top: y / 19.2 + 'cqw',
    width: w / 19.2 + 'cqw',
    height: h / 19.2 + 'cqw',
  }
}
export function Art({ file, style }: { file: string; style?: CSSProperties }) {
  return (
    <img draggable={false} alt="" src={'/ui/' + file + '.webp'} style={style} />
  )
}
const paths = {
  bag: 'M6 10V8a6 6 0 0 1 12 0v2M4 11Q4 8 7 8H17Q20 8 20 11L21 19Q21 22 18 22H6Q3 22 3 19ZM8 18V14H16V18M10 5H14',
  mail: 'M2 5H22V19H2ZM2 6L12 14L22 6',
  friends:
    'M14 20H2Q2 14 6 12A4 4 0 1 1 11 12Q15 14 14 20ZM15 5Q21 4 19 11Q18 12 17 12Q22 13 22 19H18',
  search: 'M15 15L22 21M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10',
  add: 'M12 4V20M4 12H20',
  close: 'M5 5L19 19M19 5L5 19',
  check: 'M3 13L9 19L21 5',
  home: 'M2 12L12 2L22 12M5 10V21H19V10M10 21V15H14V21',
  sound: 'M3 9H7L13 4V20L7 15H3ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
  mute: 'M3 9H7L13 4V20L7 15H3ZM16 9L22 15M22 9L16 15',
  display: 'M2 4H22V17H2ZM12 17V21M7 21H17',
  person: 'M17 7A5 5 0 1 1 7 7A5 5 0 1 1 17 7ZM3 22Q3 14 12 14Q21 14 21 22Z',
  play: 'M6 3L21 12L6 21Z',
}
export function Glyph({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill={name === 'play' ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  )
}
