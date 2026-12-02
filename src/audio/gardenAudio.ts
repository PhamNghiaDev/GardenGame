import type { Howl } from 'howler'
import type { GardenResult } from '../game/systems/garden'
import { useGameStore } from '../store/gameStore'
import { afterAudioInteraction, createSound } from './howler'
import musicTrack from './tracks/balcony-evening.mp3'
import waterSound from './tracks/water.mp3'
import harvestSound from './tracks/harvest.mp3'
import buySound from './tracks/buy.mp3'
import sellSound from './tracks/sell.mp3'

const effectTracks = {
  water: waterSound,
  harvest: harvestSound,
  buy: buySound,
  sell: sellSound,
}
type Effect = keyof typeof effectTracks

const effectByResult: Partial<Record<GardenResult['kind'], Effect>> = {
  watered: 'water',
  harvested: 'harvest',
  bought: 'buy',
  unlocked: 'buy',
  'bought-scene': 'buy',
  'bought-pot': 'buy',
  'bought-large-pot': 'buy',
  'bought-hydroponic': 'buy',
  'bought-lamp': 'buy',
  'bought-curtain': 'buy',
  'bought-floor-decor': 'buy',
  sold: 'sell',
}
const effects = new Map<Effect, Howl>()

export function playGardenEffect(kind: GardenResult['kind']) {
  const effect = effectByResult[kind]
  const { audio, audioMuted } = useGameStore.getState().save
  if (!effect || audioMuted || audio.effectsVolume === 0) return

  let sound = effects.get(effect)
  if (!sound) {
    sound = createSound('effectsVolume', { src: [effectTracks[effect]] }).sound
    effects.set(effect, sound)
  } else {
    sound.stop()
  }
  sound.play()
}

export function startGardenMusic() {
  let activated = false
  let music: ReturnType<typeof createSound> | undefined

  function playMusic() {
    const { audio, audioMuted } = useGameStore.getState().save
    if (!activated || music || audioMuted || audio.musicVolume === 0) return

    music = createSound('musicVolume', { src: [musicTrack], loop: true })
    music.sound.play()
  }

  const unsubscribe = useGameStore.subscribe(playMusic)
  const cancel = afterAudioInteraction(() => {
    activated = true
    playMusic()
  })
  return () => {
    cancel()
    unsubscribe()
    music?.dispose()
  }
}
