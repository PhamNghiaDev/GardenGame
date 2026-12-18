import { useTranslation } from './i18n'
import { useId, useState } from 'react'
import { MAX_VOLUME } from '../game/config/audio'
import { MAX_PHASE_MINUTES, validMinutes } from '../game/config/daylight'
import {
  DEFAULT_RESOLUTION,
  FULL_RESOLUTIONS,
  validResolution,
} from '../game/config/display'
import { useGameStore } from '../store/gameStore'
import { OWNER_NAME_MAX, useProfileStore } from '../store/profileStore'
import { GardenDialog } from './GardenDialog'

const volumeControls = [
  { channel: 'musicVolume', label: 'Nhạc nền' },
  { channel: 'effectsVolume', label: 'Hiệu ứng âm thanh' },
] as const

export function SettingsDialog({
  onClose,
  onRestart,
}: {
  onClose: () => void
  onRestart: () => void
}) {
  const t = useTranslation()
  const ownerName = useProfileStore((state) => state.ownerName)
  const setOwnerName = useProfileStore((state) => state.setOwnerName)
  const volumeId = useId()
  const resolutionHintId = useId()
  const restartDescriptionId = useId()
  const restartGarden = useGameStore((state) => state.restartGarden)
  const pendingGift = useGameStore(
    (state) => state.save.giftTransfer !== undefined,
  )
  const language = useGameStore((state) => state.save.language)
  const setLanguage = useGameStore((state) => state.setLanguage)
  const resolution = useGameStore((state) => state.save.resolution)
  const setResolution = useGameStore((state) => state.setResolution)
  const audio = useGameStore((state) => state.save.audio)
  const muted = useGameStore((state) => state.save.audioMuted)
  const setVolume = useGameStore((state) => state.setVolume)
  const saved = useGameStore((state) => state.save.daylight)
  const apply = useGameStore((state) => state.setDaylight)
  const [enabled, setEnabled] = useState(saved.enabled)
  const [day, setDay] = useState(String(saved.dayMinutes))
  const [night, setNight] = useState(String(saved.nightMinutes))
  const [restartStep, setRestartStep] = useState<
    'settings' | 'confirm' | 'cancelled'
  >('settings')
  const [restartFailed, setRestartFailed] = useState(false)

  if (restartStep === 'confirm') {
    const cancelRestart = () => setRestartStep('cancelled')
    return (
      <GardenDialog
        title={t('Chơi lại từ đầu?')}
        descriptionId={restartDescriptionId}
        onClose={cancelRestart}
      >
        <div className="restart-confirmation">
          <div id={restartDescriptionId} className="restart-copy">
            <p>
              {t(
                'Toàn bộ cây, vàng, vật phẩm và trang trí sẽ bị xóa. Các cài đặt sẽ trở về mặc định.',
              )}
            </p>
            <p>
              <strong>{t('Thao tác này không thể hoàn tác.')}</strong>
            </p>
          </div>
          {restartFailed && (
            <p className="restart-error" role="alert">
              {t(
                'Không thể lưu vườn mới. Tiến độ hiện tại vẫn được giữ. Bạn có thể thử lại.',
              )}
            </p>
          )}
          <div className="restart-actions">
            <button
              autoFocus
              className="trade-button restart-cancel"
              type="button"
              onClick={cancelRestart}
            >
              {t('Hủy')}
            </button>
            <button
              className="trade-button restart-button"
              type="button"
              onClick={() => {
                if (restartGarden()) onRestart()
                else setRestartFailed(true)
              }}
            >
              {t('Xóa toàn bộ dữ liệu')}
            </button>
          </div>
        </div>
      </GardenDialog>
    )
  }

  return (
    <GardenDialog title={t('Cài đặt')} onClose={onClose}>
      <form
        className="garden-settings"
        onSubmit={(event) => {
          event.preventDefault()
          const dayMinutes = Number(day),
            nightMinutes = Number(night)
          if (!validMinutes(dayMinutes) || !validMinutes(nightMinutes)) return
          apply({ enabled, dayMinutes, nightMinutes })
          onClose()
        }}
      >
        <label className="select-setting owner-name">
          {t('Tên chủ vườn')}
          <input
            value={ownerName}
            maxLength={OWNER_NAME_MAX}
            placeholder={t('Chủ vườn')}
            onChange={(event) => setOwnerName(event.currentTarget.value)}
          />
        </label>
        <div className="display-settings">
          <label className="select-setting">
            {t('Ngôn ngữ')}
            <select
              value={language}
              onChange={(event) =>
                setLanguage(event.target.value === 'en' ? 'en' : 'vi')
              }
            >
              <option value="vi" lang="vi">
                Tiếng Việt
              </option>
              <option value="en" lang="en">
                English
              </option>
            </select>
          </label>
          <label className="select-setting">
            {t('Độ phân giải')}
            <select
              value={resolution}
              aria-describedby={resolutionHintId}
              onChange={(event) => {
                const value = event.currentTarget.value
                const next =
                  value === DEFAULT_RESOLUTION ? value : Number(value)
                if (validResolution(next)) setResolution(next)
              }}
            >
              <option value={DEFAULT_RESOLUTION}>{t('Tự động')}</option>
              {FULL_RESOLUTIONS.map(({ width, height }) => (
                <option value={width} key={width}>
                  {width} × {height}
                </option>
              ))}
            </select>
          </label>
          <p id={resolutionHintId}>
            {t(
              'Áp dụng và lưu ngay cho Full. Ban công co vừa màn hình khi cần.',
            )}
          </p>
        </div>
        <fieldset className="audio-settings">
          <legend>{t('Âm thanh')}</legend>
          {volumeControls.map(({ channel, label }) => {
            const id = `${volumeId}-${channel}`
            const percent = `${audio[channel]}%`
            return (
              <div className="volume-control" key={channel}>
                <label htmlFor={id}>{t(label)}</label>
                <span aria-hidden="true">{percent}</span>
                <input
                  id={id}
                  type="range"
                  min={0}
                  max={MAX_VOLUME}
                  value={audio[channel]}
                  aria-valuetext={percent}
                  onChange={(event) =>
                    setVolume(channel, event.currentTarget.valueAsNumber)
                  }
                />
              </div>
            )
          })}
          <p>
            {muted
              ? t(
                  'Đang tắt tiếng. Dùng nút loa trên thanh điều khiển để bật lại.',
                )
              : t('Âm lượng được lưu ngay khi chỉnh.')}
          </p>
        </fieldset>
        <label className="cycle-toggle">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(event) => setEnabled(event.target.checked)}
          />{' '}
          {t('Chu kỳ ngày đêm')}
        </label>
        <p>
          {enabled
            ? t('Bình minh và hoàng hôn kéo dài 30 giây mỗi lần.')
            : t('Ban công sẽ luôn hiển thị ban ngày.')}
        </p>
        <div className="phase-durations">
          <label>
            {t('Ngày (phút)')}
            <input
              type="number"
              required
              min={1}
              max={MAX_PHASE_MINUTES}
              step={1}
              value={day}
              onChange={(event) => setDay(event.target.value)}
            />
          </label>
          <label>
            {t('Đêm (phút)')}
            <input
              type="number"
              required
              min={1}
              max={MAX_PHASE_MINUTES}
              step={1}
              value={night}
              onChange={(event) => setNight(event.target.value)}
            />
          </label>
        </div>
        <button className="trade-button" type="submit">
          {t('Lưu cài đặt')}
        </button>
      </form>
      <div className="restart-settings">
        {pendingGift && (
          <p>{t('Hoàn tất giao dịch quà trong Hộp thư trước khi chơi lại.')}</p>
        )}
        <button
          autoFocus={restartStep === 'cancelled'}
          className="trade-button restart-button"
          type="button"
          disabled={pendingGift}
          onClick={() => {
            setRestartFailed(false)
            setRestartStep('confirm')
          }}
        >
          {t('Chơi lại từ đầu')}
        </button>
      </div>
    </GardenDialog>
  )
}
