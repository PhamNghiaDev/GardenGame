import { create } from 'zustand'
import { dayLength, night } from '../game/systems/daylight'

const preview =
  import.meta.env.DEV &&
  new URLSearchParams(window.location.search).get('preview') === 'night'
const initial = preview ? night - 1500 : 0

// Session-only offset. Plant growth and persisted saves always use real time.
export const useSceneClock = create(() => ({
  startedAt: Date.now() - initial,
  position: initial,
}))

export function seekScene(ms: number) {
  const position = Math.floor(Math.max(0, Math.min(ms, dayLength - 1)))
  useSceneClock.setState({ startedAt: Date.now() - position, position })
}
