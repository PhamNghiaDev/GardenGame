import { useEffect, useId, useState } from 'react'
import {
  normalizeFriendCode,
  type FriendEntry,
} from '../../multiplayer/friendsApi'
import { useFriendsStore } from '../../store/friendsStore'
import { useGameStore } from '../../store/gameStore'
import { GardenDialog } from '../GardenDialog'
import { useTranslation } from '../i18n'
import { GiftInbox, GiftOffer } from './PlantGifts'
import './mailbox.css'

const refreshInterval = 10_000
const tabs = [
  { id: 'notifications', label: 'Thông báo' },
  { id: 'friends', label: 'Bạn bè' },
] as const
type MailboxTab = (typeof tabs)[number]['id']

function MailboxInvites({ entries }: { entries: FriendEntry[] }) {
  const t = useTranslation()
  const busy = useFriendsStore((state) => state.busy)
  const respond = useFriendsStore((state) => state.respond)
  const incoming = entries.filter(({ kind }) => kind === 'incoming')
  const outgoing = entries.filter(({ kind }) => kind === 'outgoing')

  return (
    <div className="mailbox-lists">
      <section className="mailbox-list">
        <h3>{t('Lời mời đến')}</h3>
        {incoming.length ? (
          <ul>
            {incoming.map(({ id, code }) => (
              <li key={id}>
                <code>{code}</code>
                <div className="mailbox-reply">
                  <button
                    className="trade-button"
                    type="button"
                    aria-label={t('Chấp nhận lời mời của {0}', code)}
                    disabled={busy !== null}
                    onClick={() => void respond(id, true)}
                  >
                    {t('Chấp nhận')}
                  </button>
                  <button
                    className="trade-button mailbox-neutral"
                    type="button"
                    aria-label={t('Từ chối lời mời của {0}', code)}
                    disabled={busy !== null}
                    onClick={() => void respond(id, false)}
                  >
                    {t('Từ chối')}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mailbox-empty">{t('Chưa có lời mời đến.')}</p>
        )}
      </section>
      {outgoing.length > 0 && (
        <section className="mailbox-list">
          <h3>{t('Lời mời đã gửi')}</h3>
          <ul>
            {outgoing.map(({ id, code }) => (
              <li key={id}>
                <code>{code}</code>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

export function MailboxDialog({
  onClose,
  now,
}: {
  onClose: () => void
  now: number
}) {
  const t = useTranslation()
  const searchId = useId()
  const tabsId = useId()
  const {
    mailbox,
    gifts,
    match,
    busy,
    error,
    refresh,
    find,
    send,
    remove,
    retryGift,
  } = useFriendsStore()
  const pendingGift = useGameStore((state) => state.save.giftTransfer)
  const [activeTab, setActiveTab] = useState<MailboxTab>('notifications')
  const [query, setQuery] = useState('')
  const [copyState, setCopyState] = useState<'copied' | 'failed' | null>(null)
  const [confirming, setConfirming] = useState<string | null>(null)
  const [removedCode, setRemovedCode] = useState<string | null>(null)
  const [offering, setOffering] = useState<string | null>(null)
  const [giftNotice, setGiftNotice] = useState<string | null>(null)

  useEffect(() => {
    void refresh()
  }, [refresh])

  const connected = mailbox !== null
  useEffect(() => {
    if (!connected) return

    function sync() {
      if (!document.hidden) void refresh(true)
    }
    const timer = window.setInterval(sync, refreshInterval)
    window.addEventListener('focus', sync)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', sync)
    }
  }, [connected, refresh])

  async function copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
  }

  const messages = {
    'not-configured': t('Máy chủ kết bạn chưa được cấu hình.'),
    'bad-code': t('Nhập ID gồm 12 ký tự từ 0–9 và A–F.'),
    connection: t('Chưa thể đồng bộ Hộp thư. Hãy thử lại.'),
    'gift-unavailable': t(
      'Cây, chậu hoặc lượt tặng này đã thay đổi. Hãy làm mới Hộp thư.',
    ),
    'gift-account': t('Hãy mở lại phiên người chơi đã bắt đầu giao dịch quà.'),
    'gift-storage': t('Chưa thể ghi giao dịch quà vào vườn. Hãy thử lại.'),
  }
  const matchLabels = {
    available: t('Tìm thấy người chơi {0}.', match?.code ?? ''),
    self: t('Đây là ID của bạn.'),
    'not-found': t('Không tìm thấy người chơi có ID này.'),
    incoming: t('Người chơi này đã gửi lời mời cho bạn.'),
    outgoing: t('Đã gửi lời mời.'),
    friend: t('Hai bạn đã là bạn bè.'),
  }
  const visibleMatch = match?.code === normalizeFriendCode(query) ? match : null
  const disabled = busy !== null
  const friends = mailbox?.entries.filter(({ kind }) => kind === 'friend') ?? []
  const incomingCount =
    (mailbox?.entries.filter(({ kind }) => kind === 'incoming').length ?? 0) +
    gifts.length

  function selectTab(tab: MailboxTab) {
    setActiveTab(tab)
    setConfirming(null)
    setRemovedCode(null)
    setOffering(null)
    setGiftNotice(null)
  }

  async function confirmRemoval({ id, code }: FriendEntry) {
    if (!(await remove(id))) return
    setConfirming((current) => (current === id ? null : current))
    setRemovedCode(code)
    const friendsTab = document.getElementById(`${tabsId}-friends`)
    if (friendsTab?.getAttribute('aria-selected') === 'true') friendsTab.focus()
  }

  return (
    <GardenDialog
      title={t('Hộp thư')}
      className="mailbox-dialog"
      onClose={onClose}
    >
      <div className="mailbox-content">
        {error && (
          <p className="mailbox-error" role="alert">
            {messages[error]}
          </p>
        )}
        {!mailbox && !error && <p role="status">{t('Đang mở Hộp thư…')}</p>}
        {!mailbox && error === 'connection' && (
          <button
            className="trade-button"
            type="button"
            onClick={() => void refresh()}
            disabled={disabled}
          >
            {t('Thử lại')}
          </button>
        )}
        {mailbox && (
          <>
            {pendingGift && (
              <div className="mailbox-gift-pending">
                <p role="status">{t('Có giao dịch quà đang chờ hoàn tất.')}</p>
                <button
                  className="trade-button"
                  type="button"
                  disabled={disabled}
                  onClick={() => {
                    void retryGift().then((done) => {
                      if (done) setGiftNotice(t('Đã hoàn tất giao dịch quà.'))
                    })
                  }}
                >
                  {t('Thử lại giao dịch')}
                </button>
              </div>
            )}
            {giftNotice && (
              <p className="mailbox-gift-notice" role="status">
                {giftNotice}
              </p>
            )}
            <section className="mailbox-id" aria-label={t('ID của bạn')}>
              <div>
                <p>{t('ID của bạn')}</p>
                <code>{mailbox.code}</code>
              </div>
              <button
                className="trade-button"
                type="button"
                onClick={() => void copyCode(mailbox.code)}
              >
                {copyState === 'copied' ? t('Đã sao chép') : t('Sao chép ID')}
              </button>
              {copyState === 'failed' && (
                <p className="mailbox-copy-status" role="status">
                  {t('Hãy chọn và sao chép ID ở trên.')}
                </p>
              )}
            </section>
            <div className="mailbox-navigation">
              <div
                className="mailbox-tabs"
                role="tablist"
                aria-label={t('Hộp thư')}
              >
                {tabs.map(({ id, label }) => (
                  <button
                    key={id}
                    id={`${tabsId}-${id}`}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === id}
                    aria-controls={`${tabsId}-${id}-panel`}
                    aria-label={
                      id === 'notifications' && incomingCount
                        ? t('Thông báo, {0} mục đến', incomingCount)
                        : undefined
                    }
                    tabIndex={activeTab === id ? 0 : -1}
                    onClick={() => selectTab(id)}
                    onKeyDown={(event) => {
                      let next: MailboxTab
                      if (event.key === 'Home') next = 'notifications'
                      else if (event.key === 'End') next = 'friends'
                      else if (
                        event.key === 'ArrowLeft' ||
                        event.key === 'ArrowRight'
                      ) {
                        next =
                          id === 'notifications' ? 'friends' : 'notifications'
                      } else return
                      event.preventDefault()
                      selectTab(next)
                      document.getElementById(`${tabsId}-${next}`)?.focus()
                    }}
                  >
                    {t(label)}
                    {id === 'notifications' && incomingCount > 0 && (
                      <span className="mailbox-tab-count" aria-hidden="true">
                        {incomingCount}
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <button
                className="trade-button mailbox-refresh"
                type="button"
                onClick={() => void refresh()}
                disabled={disabled}
              >
                {t('Làm mới')}
              </button>
            </div>
            <section
              id={`${tabsId}-notifications-panel`}
              role="tabpanel"
              aria-labelledby={`${tabsId}-notifications`}
              hidden={activeTab !== 'notifications'}
              tabIndex={0}
            >
              <div className="mailbox-lists">
                <GiftInbox onClaimed={setGiftNotice} />
                <MailboxInvites entries={mailbox.entries} />
              </div>
            </section>
            <section
              className="mailbox-friends-panel"
              id={`${tabsId}-friends-panel`}
              role="tabpanel"
              aria-labelledby={`${tabsId}-friends`}
              hidden={activeTab !== 'friends'}
            >
              <form
                className="mailbox-search"
                onSubmit={(event) => {
                  event.preventDefault()
                  void find(query)
                }}
              >
                <label htmlFor={searchId}>{t('Tìm bạn theo ID')}</label>
                <div className="mailbox-search-controls">
                  <input
                    id={searchId}
                    value={query}
                    autoCapitalize="characters"
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={32}
                    onChange={(event) => setQuery(event.currentTarget.value)}
                  />
                  <button
                    className="trade-button"
                    type="submit"
                    disabled={disabled || !query.trim()}
                  >
                    {t('Tìm')}
                  </button>
                </div>
                {visibleMatch && (
                  <div className="mailbox-match">
                    <p role="status">{matchLabels[visibleMatch.kind]}</p>
                    {visibleMatch.kind === 'available' && (
                      <button
                        className="trade-button"
                        type="button"
                        disabled={disabled}
                        onClick={() => void send(visibleMatch.code)}
                      >
                        {t('Gửi lời mời')}
                      </button>
                    )}
                  </div>
                )}
              </form>
              <section className="mailbox-list">
                <h3>{t('Danh sách bạn bè')}</h3>
                {removedCode && (
                  <p className="mailbox-empty" role="status">
                    {t('Đã xóa bạn {0}.', removedCode)}
                  </p>
                )}
                {friends.length ? (
                  <ul>
                    {friends.map((entry) => {
                      const triggerId = `${tabsId}-remove-${entry.id}`
                      const expanded = confirming === entry.id
                      return (
                        <li key={entry.id}>
                          <code>{entry.code}</code>
                          <div className="mailbox-reply mailbox-friend-actions">
                            <button
                              className="trade-button"
                              type="button"
                              aria-label={t('Tặng cây cho {0}', entry.code)}
                              aria-expanded={offering === entry.id}
                              disabled={disabled || !!pendingGift}
                              onClick={() => {
                                setOffering((current) =>
                                  current === entry.id ? null : entry.id,
                                )
                                setConfirming(null)
                                setGiftNotice(null)
                              }}
                            >
                              {t('Tặng cây')}
                            </button>
                            <button
                              id={triggerId}
                              className="trade-button mailbox-remove"
                              type="button"
                              aria-label={t('Xóa bạn {0}', entry.code)}
                              aria-expanded={expanded}
                              aria-controls={
                                expanded ? `${triggerId}-confirm` : undefined
                              }
                              disabled={disabled}
                              onClick={() => {
                                setRemovedCode(null)
                                setOffering(null)
                                setConfirming(expanded ? null : entry.id)
                              }}
                            >
                              {t('Xóa bạn')}
                            </button>
                          </div>
                          {offering === entry.id && (
                            <GiftOffer
                              friend={entry}
                              now={now}
                              onCancel={() => setOffering(null)}
                              onSent={(message) => {
                                setOffering(null)
                                setGiftNotice(message)
                              }}
                            />
                          )}
                          {expanded && (
                            <div
                              id={`${triggerId}-confirm`}
                              className="mailbox-confirm"
                              role="group"
                              aria-labelledby={`${triggerId}-description`}
                            >
                              <p id={`${triggerId}-description`}>
                                {t(
                                  'Bạn và {0} sẽ bị xóa khỏi danh sách bạn bè của nhau.',
                                  entry.code,
                                )}
                              </p>
                              <div className="mailbox-reply">
                                <button
                                  autoFocus
                                  className="trade-button mailbox-neutral"
                                  type="button"
                                  disabled={busy === 'remove'}
                                  onClick={() => {
                                    setConfirming(null)
                                    document.getElementById(triggerId)?.focus()
                                  }}
                                >
                                  {t('Hủy')}
                                </button>
                                <button
                                  className="trade-button mailbox-remove"
                                  type="button"
                                  disabled={disabled}
                                  onClick={() => void confirmRemoval(entry)}
                                >
                                  {t('Xác nhận xóa')}
                                </button>
                              </div>
                            </div>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                ) : (
                  <p className="mailbox-empty">{t('Chưa có bạn bè.')}</p>
                )}
              </section>
            </section>
          </>
        )}
      </div>
    </GardenDialog>
  )
}
