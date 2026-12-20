import { useState } from 'react'
import { PotArtwork } from '../../art/PotArtwork'
import { PlantArtwork } from '../../art/PlantArtwork'
import balcony from '../../art/assets/scene/balcony.png'
import { FlowerIcon } from '../../art/FlowerIcon'
import { ROSE_ID } from '../../game/config/plants'
import { useDashboard } from '../../store/dashboard'
import { useGameStore } from '../../store/gameStore'
import { GardenDialog } from '../GardenDialog'
import { Art, Glyph } from './Art'

export function Settings({ close }: { close: () => void }) {
  const { profile, configure } = useDashboard()
  const [draft, edit] = useState(profile)
  const [mute, setMute] = useState(useGameStore.getState().save.audioMuted)
  return (
    <GardenDialog title="Tùy chỉnh" onClose={close} className="preferences">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          configure({ ...draft, name: draft.name.trim() })
          useGameStore.getState().setMuted(mute)
          close()
        }}
      >
        <fieldset>
          <legend>Ảnh đại diện</legend>
          <div className="portraits">
            {([null, 'rosie', ROSE_ID] as const).map((id) => (
              <button
                type="button"
                key={id ?? 'default'}
                aria-label={
                  id === null
                    ? 'Mặc định'
                    : id === 'rosie'
                      ? 'Cúc Rosie'
                      : 'Hoa hồng'
                }
                aria-pressed={draft.avatar === id}
                onClick={() => edit({ ...draft, avatar: id })}
              >
                {id ? <FlowerIcon id={id} /> : <Glyph name="person" />}
              </button>
            ))}
          </div>
        </fieldset>
        <label>
          Tên chủ vườn
          <input
            aria-label="Tên chủ vườn"
            maxLength={18}
            value={draft.name}
            onChange={(e) => edit({ ...draft, name: e.target.value })}
          />
        </label>
        <label>
          Độ phân giải
          <select
            aria-label="Độ phân giải"
            value={draft.resolution}
            onChange={(e) =>
              edit({ ...draft, resolution: Number(e.target.value) })
            }
          >
            {[1280, 1600, 1920].map((w) => (
              <option key={w} value={w}>
                {w} × {(w * 9) / 16}
              </option>
            ))}
          </select>
        </label>
        <div className="sound-setting">
          Âm thanh
          <button
            type="button"
            aria-pressed={!mute}
            aria-label="Âm thanh"
            className="dialog-close"
            onClick={() => setMute(!mute)}
          >
            <Glyph name={mute ? 'mute' : 'sound'} />
            {mute ? 'Tắt' : 'Bật'}
          </button>
        </div>
        <div className="dialog-actions">
          <button
            type="button"
            className="dialog-close"
            aria-label="Đóng"
            onClick={close}
          >
            Đóng
          </button>
          <button className="trade-button" aria-label="Lưu">
            <Glyph name="check" /> Lưu
          </button>
        </div>
      </form>
    </GardenDialog>
  )
}

export function Intro({
  play,
  settings,
}: {
  play: () => void
  settings: () => void
}) {
  return (
    <div className="intro">
      <svg className="intro-mark" viewBox="0 0 1920 1080" aria-hidden="true">
        <image
          href={balcony}
          y={-170}
          width={1920}
          height={1440}
          preserveAspectRatio="none"
        />
        {(['rosie', ROSE_ID] as const).map((id, i) => (
          <g key={id} transform={'translate(' + (i ? 1150 : 770) + ' 568)'}>
            <PotArtwork x={-128} y={-251} size={256} />
            <PlantArtwork
              plantId={id}
              x={0}
              y={-226}
              scale={0.72}
              stage="mature"
            />
          </g>
        ))}
      </svg>
      <div className="intro-controls">
        <button aria-label="Chơi" onClick={play}>
          <Glyph name="play" /> Chơi
        </button>
        <button aria-label="Tùy chỉnh" onClick={settings}>
          <Art file="hud/button_setting" /> Tùy chỉnh
        </button>
      </div>
    </div>
  )
}
