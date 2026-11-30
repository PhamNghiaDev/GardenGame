import { afterAudioInteraction, createSound } from './howler'
import { ATMOSPHERE } from '../game/config/atmosphere'
import chirps from './birdsong.wav'

export function startBirdsong(view: Window) {
  let birds: ReturnType<typeof createSound> | undefined
  let timer: number | undefined
  function sing() {
    if (view.document.hidden || !birds) return
    birds.sound.play()
    timer = view.setTimeout(
      sing,
      ATMOSPHERE.birdPauseMs + Math.random() * ATMOSPHERE.birdPauseVariationMs,
    )
  }
  function visibility() {
    view.clearTimeout(timer)
    birds?.sound.stop()
    if (!view.document.hidden) sing()
  }
  view.document.addEventListener('visibilitychange', visibility)
  const cancel = afterAudioInteraction(() => {
    birds = createSound('effectsVolume', { src: [chirps], volume: 0.22 })
    sing()
  })
  return () => {
    cancel()
    view.clearTimeout(timer)
    view.document.removeEventListener('visibilitychange', visibility)
    birds?.dispose()
  }
}
