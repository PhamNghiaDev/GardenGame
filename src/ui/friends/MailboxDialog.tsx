import { useEffect, useId, useRef, useState } from 'react'
import { MailboxIcon } from '../../art/GardenIcons'
import {
  normalizeFriendCode,
  type FriendEntry,
} from '../../multiplayer/friendsApi'
import { useFriendsStore } from '../../store/friendsStore'
import { useGameStore } from '../../store/gameStore'
import { GardenDialog } from '../GardenDialog'
import { useTranslation } from '../i18n'
import { MailboxEnvelope, MailboxGlyph } from './MailboxArtwork'
import { GiftInbox, GiftOffer } from './PlantGifts'
import './mailbox.css'

const refreshInterval = 10_000
const tabs = [
  { id: 'notifications', label: 'Thông báo', icon: 'inbox' },
  { id: 'friends', label: 'Bạn bè', icon: 'friends' },
] as const
type MailboxTab = (typeof tabs)[number]['id']

function MailboxInvites({
  entries,
  hasGifts,
  onFindFriend,
}: {
  entries: FriendEntry[]
  hasGifts: boolean
  onFindFriend: () => void
}) {
  const t = useTranslation()
  const busy = useFriendsStore((state) => state.busy)
  const respond = useFriendsStore((state) => state.respond)
  const incoming = entries.filter(({ kind }) => kind === 'incoming')
  const outgoing = entries.filter(({ kind }) => kind === 'outgoing')

  return (
    <div className="mailbox-lists">
      {incoming.length > 0 ? (
        <section className="mailbox-list">
          <h3>{t('Lời mời đến')}</h3>
          <ul>
            {incoming.map(({ id, code }) => (
              <li key={id}>
                <span className="mailbox-person">
                  <span className="mailbox-avatar">
                    <MailboxGlyph name="friends" />
                  </span>
                  <code>{code}</code>
                </span>
                <div className="mailbox-reply">
                  <button
                    className="trade-button mailbox-primary"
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
        </section>
      ) : (
        !hasGifts && (
          <div className="mailbox-empty-state">
            <MailboxEnvelope />
            <h3>{t('Chưa có lời mời đến.')}</h3>
            <p>{t('Lời mời kết bạn và quà tặng sẽ xuất hiện ở đây.')}</p>
            <button
              className="mailbox-link"
              type="button"
              onClick={onFindFriend}
            >
              {t('Tìm bạn')}
              <MailboxGlyph name="arrow" />
            </button>
          </div>
        )
      )}
      {outgoing.length > 0 && (
        <section className="mailbox-list">
          <h3>{t('Lời mời đã gửi')}</h3>
          <ul>
            {outgoing.map(({ id, code }) => (
              <li key={id}>
                <code>{code}</code>
                <span className="mailbox-pending-label">
                  {t('Chờ phản hồi')}
                </span>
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
  onVisit,
}: {
  onClose: () => void
  now: number
  onVisit: (friend: FriendEntry) => void
}) {
  const t = useTranslation()
  const searchId = useId()
  const tabsId = useId()
  const searchInput = useRef<HTMLInputElement>(null)
  const focusSearch = useRef(false)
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
  const [submittedQuery, setSubmittedQuery] = useState('')
  const [copyState, setCopyState] = useState<'copied' | 'failed' | null>(null)
  const [refreshState, setRefreshState] = useState<
    'refreshing' | 'done' | null
  >(null)
  const [confirming, setConfirming] = useState<string | null>(null)
  const [removedCode, setRemovedCode] = useState<string | null>(null)
  const [offering, setOffering] = useState<string | null>(null)
  const [giftNotice, setGiftNotice] = useState<string | null>(null)

  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    if (activeTab === 'friends' && focusSearch.current) {
      searchInput.current?.focus()
      focusSearch.current = false
    }
  }, [activeTab])

  useEffect(() => {
    if (refreshState !== 'done') return
    const timer = window.setTimeout(() => setRefreshState(null), 2400)
    return () => window.clearTimeout(timer)
  }, [refreshState])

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

  async function refreshMailbox() {
    setRefreshState('refreshing')
    setRefreshState((await refresh()) ? 'done' : null)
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
  const normalizedQuery = normalizeFriendCode(query)
  const visibleMatch = match?.code === normalizedQuery ? match : null
  const searchError = error === 'bad-code' && submittedQuery === normalizedQuery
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
      titleIcon={
        <span className="mailbox-title-icon">
          <MailboxIcon />
        </span>
      }
      className="mailbox-dialog mailbox-full"
      onClose={onClose}
    >
      <div className="mailbox-content">
        {error && error !== 'bad-code' && (
          <p className="mailbox-error" role="alert">
            {messages[error]}
          </p>
        )}
        {!mailbox && !error && (
          <div className="mailbox-empty-state">
            <MailboxEnvelope />
            <p role="status">{t('Đang mở Hộp thư…')}</p>
          </div>
        )}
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
                <p className="mailbox-id-label">{t('ID của bạn')}</p>
                <code>{mailbox.code}</code>
              </div>
              <button
                className="trade-button mailbox-copy"
                type="button"
                title={
                  copyState === 'copied' ? t('Đã sao chép') : t('Sao chép ID')
                }
                onClick={() => void copyCode(mailbox.code)}
              >
                <MailboxGlyph
                  name={copyState === 'copied' ? 'check' : 'copy'}
                />
                <span>
                  {copyState === 'copied' ? t('Đã sao chép') : t('Sao chép ID')}
                </span>
              </button>
              <p className="mailbox-id-hint">
                {t('Gửi mã này để bạn bè tìm thấy bạn.')}
              </p>
              <span className="sr-only" role="status">
                {copyState === 'copied' && t('Đã sao chép')}
              </span>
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
                {tabs.map(({ id, label, icon }) => (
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
                    <MailboxGlyph name={icon} />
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
                className="trade-button mailbox-icon-button mailbox-refresh"
                type="button"
                aria-label={t('Làm mới')}
                title={t('Làm mới')}
                data-refreshing={refreshState === 'refreshing' || undefined}
                onClick={() => void refreshMailbox()}
                disabled={disabled}
              >
                <MailboxGlyph
                  name={refreshState === 'done' ? 'check' : 'refresh'}
                />
              </button>
              <span className="sr-only" role="status">
                {refreshState === 'done' && t('Đã làm mới Hộp thư.')}
              </span>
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
                <MailboxInvites
                  entries={mailbox.entries}
                  hasGifts={gifts.length > 0}
                  onFindFriend={() => {
                    focusSearch.current = true
                    selectTab('friends')
                  }}
                />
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
                  setSubmittedQuery(normalizedQuery)
                  void find(query)
                }}
              >
                <label htmlFor={searchId}>{t('Tìm bạn theo ID')}</label>
                <div className="mailbox-search-controls">
                  <div className="mailbox-search-field">
                    <MailboxGlyph name="search" />
                    <input
                      id={searchId}
                      ref={searchInput}
                      value={query}
                      placeholder={t('Ví dụ: 4F82A09C1D6B')}
                      aria-invalid={searchError || undefined}
                      aria-describedby={
                        searchError ? `${searchId}-error` : undefined
                      }
                      autoCapitalize="characters"
                      autoComplete="off"
                      spellCheck={false}
                      maxLength={32}
                      onChange={(event) => setQuery(event.currentTarget.value)}
                    />
                  </div>
                  <button
                    className="trade-button mailbox-primary"
                    type="submit"
                    disabled={disabled || !query.trim()}
                  >
                    {busy === 'find' ? t('Đang tìm…') : t('Tìm')}
                  </button>
                </div>
                {searchError && (
                  <p
                    id={`${searchId}-error`}
                    className="mailbox-field-error"
                    role="alert"
                  >
                    {messages['bad-code']}
                  </p>
                )}
                {visibleMatch && (
                  <div className="mailbox-match" data-kind={visibleMatch.kind}>
                    <p role="status">{matchLabels[visibleMatch.kind]}</p>
                    {visibleMatch.kind === 'available' && (
                      <button
                        className="trade-button mailbox-primary"
                        type="button"
                        disabled={disabled}
                        onClick={() => void send(visibleMatch.code)}
                      >
                        {t('Gửi lời mời')}
                      </button>
                    )}
                    {visibleMatch.kind === 'incoming' && (
                      <button
                        className="mailbox-link"
                        type="button"
                        onClick={() => {
                          selectTab('notifications')
                          document
                            .getElementById(`${tabsId}-notifications`)
                            ?.focus()
                        }}
                      >
                        {t('Xem lời mời')}
                        <MailboxGlyph name="arrow" />
                      </button>
                    )}
                  </div>
                )}
              </form>
              <section className="mailbox-list">
                <h3>{t('Danh sách bạn bè')}</h3>
                {removedCode && (
                  <p className="mailbox-gift-notice" role="status">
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
                          <span className="mailbox-person">
                            <span className="mailbox-avatar">
                              <MailboxGlyph name="friends" />
                            </span>
                            <code>{entry.code}</code>
                          </span>
                          <div className="mailbox-reply mailbox-friend-actions">
                            <button
                              className="trade-button mailbox-primary"
                              type="button"
                              aria-label={t('Ghé chơi nhà {0}', entry.code)}
                              onClick={() => onVisit(entry)}
                            >
                              <MailboxGlyph name="home" />
                              {t('Ghé chơi')}
                            </button>
                            <button
                              className="trade-button mailbox-neutral"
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
                              <MailboxGlyph name="gift" />
                              {t('Tặng cây')}
                            </button>
                            <button
                              id={triggerId}
                              className="trade-button mailbox-icon-button mailbox-remove-trigger"
                              type="button"
                              aria-label={t('Xóa bạn {0}', entry.code)}
                              title={t('Xóa bạn')}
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
                              <MailboxGlyph name="remove" />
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
                  <div className="mailbox-friends-empty">
                    <span className="mailbox-avatar">
                      <MailboxGlyph name="friends" />
                    </span>
                    <div>
                      <strong>{t('Chưa có bạn bè.')}</strong>
                      <p>{t('Dùng ID của bạn bè để gửi lời mời.')}</p>
                    </div>
                  </div>
                )}
              </section>
            </section>
          </>
        )}
      </div>
    </GardenDialog>
  )
}
