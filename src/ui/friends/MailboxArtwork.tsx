import { MailboxIcon } from '../../art/GardenIcons'
import rosieFlower from '../../art/assets/rosie/harvest.png'

const glyphs = {
  copy: 'M9 8h10a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM16 4H5a2 2 0 0 0-2 2v10',
  check: 'm5 12 4 4L19 6',
  refresh:
    'M20 10a8 8 0 0 0-13.6-4L3 9m0-5v5h5m-4 5a8 8 0 0 0 13.6 4L21 15m0 5v-5h-5',
  friends:
    'M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2m19 0v-2a4 4 0 0 0-3-3.9M9.5 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM17 3.2a4 4 0 0 1 0 7.6',
  inbox:
    'M4 4h16l2 10v5a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-5L4 4ZM2 14h6l2 3h4l2-3h6',
  search: 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm5 12 5 5',
  home: 'm3 10 9-7 9 7M5 9v12h14V9m-9 12v-6h4v6',
  gift: 'M3 9h18v5H3zm2 5v7h14v-7m-7-5v12m0-12c-3 0-5-.8-5-3a2 2 0 0 1 2-2c2 0 3 3 3 5Zm0 0c3 0 5-.8 5-3a2 2 0 0 0-2-2c-2 0-3 3-3 5Z',
  remove: 'M4 6h16m-2 0-1 14H7L6 6m3 0V3h6v3m-5 4v6m4-6v6',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
}

export function MailboxGlyph({ name }: { name: keyof typeof glyphs }) {
  return (
    <svg
      className="mailbox-glyph"
      viewBox="0 0 24 24"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={glyphs[name]} />
    </svg>
  )
}

export function MailboxEnvelope() {
  return (
    <span className="mailbox-envelope" aria-hidden="true">
      <MailboxIcon />
      <img src={rosieFlower} alt="" />
    </span>
  )
}
