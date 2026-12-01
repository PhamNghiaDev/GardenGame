interface PotArtworkProps {
  src: string
  x: number
  y: number
  size: number
}

export function PotArtwork({ src, x, y, size }: PotArtworkProps) {
  return <image data-pot="" href={src} x={x} y={y} width={size} height={size} />
}
