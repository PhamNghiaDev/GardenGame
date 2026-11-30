import { createSound } from './howler'
import { ATMOSPHERE } from '../game/config/atmosphere'
import chirps from './birdsong.wav'

export function startBirdsong(view: Window) {
  let disposed = false
  let sound: Awaited<ReturnType<typeof createSound>> | undefined
  let timer: number | undefined
  function sing() {
    if (disposed || view.document.hidden || !sound) return
    sound.play()
    timer = view.setTimeout(
      sing,
      ATMOSPHERE.birdPauseMs + Math.random() * ATMOSPHERE.birdPauseVariationMs,
    )
  }
  function visibility() {
    view.clearTimeout(timer)
    sound?.stop()
    if (!view.document.hidden) sing()
  }
  view.document.addEventListener('visibilitychange', visibility)
  void createSound({ src: [chirps], volume: 0.22 })
    .then((loaded) => {
      if (disposed) {
        loaded.unload()
        return
      }
      sound = loaded
      sing()
    })
    .catch(() => {}) // Audio is optional when the browser has no audio output.
  return () => {
    disposed = true
    view.clearTimeout(timer)
    view.document.removeEventListener('visibilitychange', visibility)
    sound?.unload()
  }
}
