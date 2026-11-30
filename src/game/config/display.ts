export const FULL_RESOLUTIONS = [
  { width: 640, height: 480 },
  { width: 960, height: 720 },
  { width: 1280, height: 960 },
] as const

export const DEFAULT_RESOLUTION = 'auto'

export type Resolution =
  typeof DEFAULT_RESOLUTION | (typeof FULL_RESOLUTIONS)[number]['width']

export function validResolution(value: unknown): value is Resolution {
  return (
    value === DEFAULT_RESOLUTION ||
    FULL_RESOLUTIONS.some(({ width }) => width === value)
  )
}
