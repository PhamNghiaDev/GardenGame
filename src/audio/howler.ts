import { Howl, Howler } from 'howler'
import type { HowlOptions } from 'howler'
import { MAX_VOLUME, type AudioChannel } from '../game/config/audio'
import { useGameStore } from '../store/gameStore'

let connected = false

export function createSound(channel: AudioChannel, options: HowlOptions) {
  if (!connected) {
    connected = true
    Howler.mute(useGameStore.getState().save.audioMuted)
    useGameStore.subscribe(({ save }, previous) => {
      if (save.audioMuted !== previous.save.audioMuted) {
        Howler.mute(save.audioMuted)
      }
    })
  }

  const gain = (volume: number) => ((options.volume ?? 1) * volume) / MAX_VOLUME
  const sound = new Howl({
    ...options,
    volume: gain(useGameStore.getState().save.audio[channel]),
  })
  const unsubscribe = useGameStore.subscribe(({ save }, previous) => {
    if (save.audio[channel] !== previous.save.audio[channel]) {
      sound.volume(gain(save.audio[channel]))
    }
  })

  return {
    sound,
    dispose() {
      unsubscribe()
      sound.unload()
    },
  }
}

export function afterAudioInteraction(start: () => void) {
  if (navigator.userActivation?.hasBeenActive) {
    start()
    return () => {}
  }

  function enable(event: Event) {
    if (!event.isTrusted) return
    cancel()
    start()
  }
  function cancel() {
    window.removeEventListener('click', enable, true)
    window.removeEventListener('keydown', enable, true)
  }
  window.addEventListener('click', enable, true)
  window.addEventListener('keydown', enable, true)
  return cancel
}
