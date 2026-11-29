import { useState } from 'react'
import { MAX_PHASE_MINUTES, validMinutes } from '../game/config/daylight'
import { useGameStore } from '../store/gameStore'
import { GardenDialog } from './GardenDialog'

export function DaylightSettingsDialog({ onClose }: { onClose: () => void }) {
  const saved = useGameStore((state) => state.save.daylight)
  const apply = useGameStore((state) => state.setDaylight)
  const [enabled, setEnabled] = useState(saved.enabled)
  const [day, setDay] = useState(String(saved.dayMinutes))
  const [night, setNight] = useState(String(saved.nightMinutes))
  return (
    <GardenDialog title="Cài đặt" onClose={onClose}>
      <form
        className="daylight-settings"
        onSubmit={(event) => {
          event.preventDefault()
          const dayMinutes = Number(day),
            nightMinutes = Number(night)
          if (!validMinutes(dayMinutes) || !validMinutes(nightMinutes)) return
          apply({ enabled, dayMinutes, nightMinutes })
          onClose()
        }}
      >
        <label className="cycle-toggle">
          <input
            type="checkbox"
            checked={enabled}
            onChange={(event) => setEnabled(event.target.checked)}
          />{' '}
          Chu kỳ ngày đêm
        </label>
        <p>
          {enabled
            ? 'Bình minh và hoàng hôn kéo dài 30 giây mỗi lần.'
            : 'Ban công sẽ luôn hiển thị ban ngày.'}
        </p>
        <div className="phase-durations">
          <label>
            Ngày (phút)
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
            Đêm (phút)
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
          Lưu cài đặt
        </button>
      </form>
    </GardenDialog>
  )
}
