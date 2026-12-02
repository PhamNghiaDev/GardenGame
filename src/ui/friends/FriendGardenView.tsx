import { useEffect, useState } from 'react'
import type { FriendEntry, FriendGarden } from '../../multiplayer/friendsApi'
import { useFriendsStore } from '../../store/friendsStore'
import { useGameStore } from '../../store/gameStore'
import { useTranslation } from '../i18n'
import { Balcony } from '../scene/Balcony'
import './friendGarden.css'

const visitRefreshMs = 10_000

export function FriendGardenView({
  friend,
  sceneWindow,
  isCompact,
  onHome,
  onResize,
}: {
  friend: FriendEntry
  sceneWindow: Window
  isCompact: boolean
  onHome: () => void
  onResize: () => void
}) {
  const t = useTranslation()
  const visitGarden = useFriendsStore((state) => state.visitGarden)
  const resolution = useGameStore((state) => state.save.resolution)
  const [view, setView] = useState<FriendGarden | 'loading' | 'offline'>(
    'loading',
  )
  const [attempt, setAttempt] = useState(0)
  const [now, setNow] = useState(Date.now)
  const garden =
    typeof view === 'object' && view.status === 'ready' ? view.garden : null

  useEffect(() => {
    const controller = new AbortController()
    let running = false
    const { signal } = controller

    async function refresh() {
      if (running || signal.aborted || sceneWindow.document.hidden) return
      running = true
      try {
        const result = await visitGarden(friend.id, signal)
        if (!signal.aborted) setView(result)
      } catch {
        if (!signal.aborted) setView('offline')
      } finally {
        running = false
      }
    }

    void refresh()
    const timer = sceneWindow.setInterval(refresh, visitRefreshMs)
    sceneWindow.document.addEventListener('visibilitychange', refresh)
    window.addEventListener('online', refresh)
    return () => {
      controller.abort()
      sceneWindow.clearInterval(timer)
      sceneWindow.document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('online', refresh)
    }
  }, [attempt, friend.id, sceneWindow, visitGarden])

  const hasGarden = garden !== null
  useEffect(() => {
    if (!hasGarden) return
    const timer = sceneWindow.setInterval(() => setNow(Date.now()), 1000)
    return () => sceneWindow.clearInterval(timer)
  }, [hasGarden, sceneWindow])

  const message =
    view === 'loading'
      ? t('Đang mở ban công bạn bè…')
      : view === 'offline'
        ? t('Chưa thể kết nối với ban công này.')
        : view.status === 'unavailable'
          ? t('Chuyến ghé thăm này không còn khả dụng.')
          : t('Vườn bạn chưa đồng bộ. Hãy thử lại sau khi bạn ấy mở game.')

  return (
    <section
      className={isCompact ? 'friend-visit-widget' : 'garden-frame'}
      style={
        !isCompact && typeof resolution === 'number'
          ? {
              maxWidth: `calc(${resolution}px + 2 * var(--garden-frame-border))`,
            }
          : undefined
      }
      aria-label={t('Ban công của {0}', friend.code)}
      data-visit={friend.code}
    >
      <div className="friend-visit-bar">
        <button type="button" className="hud-item mode-button" onClick={onHome}>
          {t('Về nhà')}
        </button>
        <div className="friend-visit-title">
          <strong>{t('Ban công của {0}', friend.code)}</strong>
          <span>{t('Chỉ xem')}</span>
        </div>
        <button
          type="button"
          className="hud-item mode-button"
          onClick={onResize}
        >
          {isCompact ? t('Mở rộng') : t('Thu gọn')}
        </button>
      </div>
      <div className="garden-stage">
        {garden ? (
          <Balcony
            garden={garden}
            bench={garden.bench}
            largePot={garden.largePot}
            visitCode={friend.code}
            now={now}
            sceneWindow={sceneWindow}
          />
        ) : (
          <div className="friend-visit-message">
            <p role="status">{message}</p>
            {view !== 'loading' && (
              <button
                className="trade-button"
                type="button"
                onClick={() => {
                  setView('loading')
                  setAttempt((count) => count + 1)
                }}
              >
                {t('Thử lại')}
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
