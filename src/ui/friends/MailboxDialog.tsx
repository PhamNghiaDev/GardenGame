import { useEffect, useId, useState } from 'react'
import { normalizeFriendCode } from '../../multiplayer/friendsApi'
import { useFriendsStore } from '../../store/friendsStore'
import { GardenDialog } from '../GardenDialog'
import { useTranslation } from '../i18n'
import './mailbox.css'

const refreshInterval = 10_000
const groups = [
  { kind: 'incoming', title: 'Lời mời đến', empty: 'Chưa có lời mời đến.' },
  { kind: 'outgoing', title: 'Lời mời đã gửi' },
  { kind: 'friend', title: 'Bạn bè', empty: 'Chưa có bạn bè.' },
] as const

export function MailboxDialog({ onClose }: { onClose: () => void }) {
  const t = useTranslation()
  const searchId = useId()
  const { mailbox, match, busy, error, refresh, find, send, respond } =
    useFriendsStore()
  const [query, setQuery] = useState('')
  const [copyState, setCopyState] = useState<'copied' | 'failed' | null>(null)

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
            <div className="mailbox-lists">
              {groups.map((group) => {
                const entries = mailbox.entries.filter(
                  ({ kind }) => kind === group.kind,
                )
                if (!entries.length && !('empty' in group)) return null
                return (
                  <section className="mailbox-list" key={group.kind}>
                    <div className="mailbox-list-heading">
                      <h3>{t(group.title)}</h3>
                      {group.kind === 'incoming' && (
                        <button
                          className="trade-button"
                          type="button"
                          onClick={() => void refresh()}
                          disabled={disabled}
                        >
                          {t('Làm mới')}
                        </button>
                      )}
                    </div>
                    {entries.length ? (
                      <ul>
                        {entries.map((entry) => (
                          <li key={entry.id}>
                            <code>{entry.code}</code>
                            {entry.kind === 'incoming' && (
                              <div className="mailbox-reply">
                                <button
                                  className="trade-button"
                                  type="button"
                                  aria-label={t(
                                    'Chấp nhận lời mời của {0}',
                                    entry.code,
                                  )}
                                  disabled={disabled}
                                  onClick={() => void respond(entry.id, true)}
                                >
                                  {t('Chấp nhận')}
                                </button>
                                <button
                                  className="trade-button"
                                  type="button"
                                  aria-label={t(
                                    'Từ chối lời mời của {0}',
                                    entry.code,
                                  )}
                                  disabled={disabled}
                                  onClick={() => void respond(entry.id, false)}
                                >
                                  {t('Từ chối')}
                                </button>
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>
                    ) : 'empty' in group ? (
                      <p className="mailbox-empty">{t(group.empty)}</p>
                    ) : null}
                  </section>
                )
              })}
            </div>
          </>
        )}
      </div>
    </GardenDialog>
  )
}
