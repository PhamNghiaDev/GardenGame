import { useEffect } from 'react'
import type { FriendEntry } from '../../multiplayer/friendsApi'
import { useFriendsStore } from '../../store/friendsStore'
import { GardenDialog } from '../GardenDialog'
import { useTranslation } from '../i18n'
import { MailboxGlyph } from './MailboxArtwork'
import './mailbox.css'

export function CompactFriendsDialog({
  onClose,
  onVisit,
}: {
  onClose: () => void
  onVisit: (friend: FriendEntry) => void
}) {
  const t = useTranslation()
  const { mailbox, busy, error, refresh } = useFriendsStore()
  const friends = mailbox?.entries.filter(({ kind }) => kind === 'friend') ?? []

  useEffect(() => {
    void refresh()
  }, [refresh])

  return (
    <GardenDialog
      title={t('Bạn bè')}
      titleIcon={
        <span className="mailbox-title-icon">
          <MailboxGlyph name="friends" />
        </span>
      }
      className="mailbox-dialog mailbox-compact"
      onClose={onClose}
    >
      <div className="mailbox-content">
        {error && (
          <p className="mailbox-error" role="alert">
            {error === 'not-configured'
              ? t('Máy chủ kết bạn chưa được cấu hình.')
              : t('Chưa thể đồng bộ Hộp thư. Hãy thử lại.')}
          </p>
        )}
        {mailbox ? (
          friends.length ? (
            <section
              className="mailbox-list"
              aria-label={t('Danh sách bạn bè')}
            >
              <ul>
                {friends.map((friend) => (
                  <li key={friend.id}>
                    <span className="mailbox-person">
                      <span className="mailbox-avatar">
                        <MailboxGlyph name="friends" />
                      </span>
                      <code>{friend.code}</code>
                    </span>
                    <button
                      type="button"
                      className="trade-button mailbox-primary"
                      aria-label={t('Ghé chơi nhà {0}', friend.code)}
                      onClick={() => onVisit(friend)}
                    >
                      <MailboxGlyph name="home" />
                      {t('Ghé chơi')}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ) : (
            <p className="mailbox-friends-empty">{t('Chưa có bạn bè.')}</p>
          )
        ) : (
          !error && <p role="status">{t('Đang mở Hộp thư…')}</p>
        )}
        {(mailbox || error === 'connection') && (
          <button
            type="button"
            className="trade-button mailbox-neutral mailbox-compact-refresh"
            disabled={busy !== null}
            onClick={() => void refresh()}
          >
            <MailboxGlyph name="refresh" />
            {t('Làm mới')}
          </button>
        )}
      </div>
    </GardenDialog>
  )
}
