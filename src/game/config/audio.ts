export const MAX_VOLUME = 100

export interface AudioSettings {
  musicVolume: number
  effectsVolume: number
}

export type AudioChannel = keyof AudioSettings

export const DEFAULT_AUDIO: AudioSettings = {
  musicVolume: 32,
  effectsVolume: 65,
}

export function validVolume(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= MAX_VOLUME
  )
}
