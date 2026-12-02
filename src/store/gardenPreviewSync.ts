import { makeGardenPreview } from '../game/systems/gardenPreview'
import {
  friendsConfigured,
  publishGardenPreview,
} from '../multiplayer/friendsApi'
import { useFriendsStore } from './friendsStore'
import { useGameStore } from './gameStore'

const syncDelay = 400
const retryDelay = 15_000

export function startGardenPreviewSync() {
  if (!friendsConfigured) return

  let lastPreview: string | undefined
  let timer: number | undefined
  let running = false
  let dirty = false
  let disposed = false

  function schedule(delay = syncDelay) {
    if (disposed) return
    dirty = true
    if (running) return
    window.clearTimeout(timer)
    timer = window.setTimeout(sync, delay)
  }

  async function sync() {
    dirty = false
    running = true
    let failed = false
    try {
      const preview = makeGardenPreview(useGameStore.getState().save)
      const content = JSON.stringify(preview)
      if (content !== lastPreview && (await publishGardenPreview(preview)))
        lastPreview = content
    } catch {
      failed = true
    } finally {
      running = false
      if (dirty) schedule()
      else if (
        failed &&
        document.visibilityState === 'visible' &&
        navigator.onLine
      )
        schedule(retryDelay)
    }
  }

  function reconnect() {
    if (!document.hidden) schedule(0)
  }

  const unsubscribeGarden = useGameStore.subscribe(({ save }, previous) => {
    if (
      save.pots !== previous.save.pots ||
      save.lamps !== previous.save.lamps ||
      save.curtain !== previous.save.curtain ||
      save.stool !== previous.save.stool ||
      save.teaTable !== previous.save.teaTable ||
      save.bench !== previous.save.bench ||
      save.largePot !== previous.save.largePot ||
      save.scene !== previous.save.scene ||
      save.daylight !== previous.save.daylight
    )
      schedule()
  })
  const unsubscribeFriends = useFriendsStore.subscribe(
    ({ mailbox }, previous) => {
      if (mailbox?.code && mailbox.code !== previous.mailbox?.code) {
        lastPreview = undefined
        schedule(0)
      }
    },
  )
  window.addEventListener('online', reconnect)
  document.addEventListener('visibilitychange', reconnect)
  schedule(0)

  return () => {
    disposed = true
    window.clearTimeout(timer)
    unsubscribeGarden()
    unsubscribeFriends()
    window.removeEventListener('online', reconnect)
    document.removeEventListener('visibilitychange', reconnect)
  }
}
