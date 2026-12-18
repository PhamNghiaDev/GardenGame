import type { CSSProperties, ReactNode } from 'react'
import frameGameplay from '../../art/assets/ui/gameplay/frame_gameplay.webp'
import frameAvatar from '../../art/assets/ui/hud/frame_avatar.webp'
import goldPlate from '../../art/assets/ui/hud/gold.webp'
import panelLarge from '../../art/assets/ui/hud/panel_large.webp'
import basket from '../../art/assets/ui/hud/panel_3.webp'
import settingButton from '../../art/assets/ui/hud/button_setting.webp'
import shearArt from '../../art/assets/ui/hud/shear.webp'
import shopPlate from '../../art/assets/ui/hud/shop_button.webp'
import shopHouse from '../../art/assets/ui/hud/shop_copy.webp'
import shovelArt from '../../art/assets/ui/hud/shovel.webp'
import wateringCanArt from '../../art/assets/ui/hud/watering_can.webp'
import type { Tool } from '../../game/types'
import { useGameStore } from '../../store/gameStore'
import { useProfileStore } from '../../store/profileStore'
import { useTranslation } from '../i18n'
import './hud.css'

export type SideTab = 'inventory' | 'mail' | 'friends'

const sideTabs = [
  { id: 'inventory', label: 'Túi đồ', y: 175 },
  { id: 'mail', label: 'Thư', y: 321 },
  { id: 'friends', label: 'Bạn bè', y: 467 },
] as const

// Boxes use the 1920 × 1080 artboard from the UI design. The side column
// starts at x = 1400 so it can move below the garden on portrait screens.
const SIDE_X = 1400
function side(x: number, y: number, w: number, h: number): CSSProperties {
  return {
    left: `${((x - SIDE_X) / 520) * 100}%`,
    top: `${(y / 1080) * 100}%`,
    width: `${(w / 520) * 100}%`,
    height: `${(h / 1080) * 100}%`,
  }
}

interface HudProps {
  children: ReactNode
  tool: Tool | null
  notice: string
  tab: SideTab
  panel: ReactNode
  onTab: (tab: SideTab) => void
  onClaimStarterSeed?: () => void
  onTool: (tool: Tool) => void
  onSettings: () => void
  onShop: () => void
  onCompact: () => void
}

export function Hud({
  children,
  tool,
  notice,
  tab,
  panel,
  onTab,
  onClaimStarterSeed,
  onTool,
  onSettings,
  onShop,
  onCompact,
}: HudProps) {
  const t = useTranslation()
  const resolution = useGameStore((state) => state.save.resolution)
  const coins = useGameStore((state) => state.save.coins)
  const muted = useGameStore((state) => state.save.audioMuted)
  const setMuted = useGameStore((state) => state.setMuted)
  const ownerName = useProfileStore((state) => state.ownerName)
  const name = ownerName.trim() || t('Chủ vườn')
  const toolHint = {
    water: t('Chạm chậu để tưới cây.'),
    shovel: t('Chạm chậu để thu hoạch hoặc nhổ cây.'),
  }
  const message = notice || (tool && toolHint[tool]) || ''

  return (
    <div
      className="garden-hud"
      style={
        typeof resolution === 'number'
          ? // The chosen resolution is the width of the garden scene.
            { maxWidth: `${(resolution * 1920) / 1352}px` }
          : undefined
      }
    >
      <div className="hud-garden">
        <div className="hud-scene">{children}</div>
        <img className="hud-scene-frame" src={frameGameplay} alt="" />
        <div className="hud-feedback">
          {onClaimStarterSeed ? (
            <button
              type="button"
              className="hud-starter-action"
              onClick={onClaimStarterSeed}
            >
              {t('Nhận hạt Cúc Rosie đầu tiên')}
            </button>
          ) : (
            <p role="status">{message}</p>
          )}
        </div>
      </div>

      <div
        className="hud-side"
        role="group"
        aria-label={t('Điều khiển bản Full')}
      >
        <div className="hud-avatar" style={side(1419, 24, 129, 121)}>
          <img src={frameAvatar} alt="" />
          <span aria-hidden="true">{Array.from(name)[0]?.toUpperCase()}</span>
        </div>
        <p className="hud-name" style={side(1568, 32, 215, 44)}>
          {name}
        </p>
        <div
          className="hud-gold"
          style={side(1556, 76, 222, 71)}
          title={t('{0} vàng', coins)}
        >
          <img src={goldPlate} alt="" />
          <span aria-hidden="true">{coins}</span>
          <span className="sr-only">{t('{0} vàng', coins)}</span>
        </div>
        <button
          type="button"
          className="hud-art-button"
          style={side(1798, 46, 75, 77)}
          aria-label={t('Cài đặt')}
          title={t('Cài đặt')}
          onClick={onSettings}
        >
          <img src={settingButton} alt="" />
        </button>

        <img
          className="hud-decor"
          style={side(1492, 160, 376, 452)}
          src={panelLarge}
          alt=""
        />
        <div
          className="hud-tabs"
          role="group"
          aria-label={t('Túi đồ, thư và bạn bè')}
        >
          {sideTabs.map(({ id, label, y }) => (
            <button
              key={id}
              type="button"
              className="hud-tab"
              data-tab={id}
              style={side(1440, y, 56, 139)}
              aria-pressed={tab === id}
              onClick={() => onTab(id)}
            >
              <span>{t(label)}</span>
            </button>
          ))}
        </div>
        <div className="hud-panel" style={side(1506, 172, 350, 428)}>
          {panel}
        </div>

        <div role="group" aria-label={t('Dụng cụ')}>
          <img
            className="hud-decor"
            style={side(1453, 629, 446, 232)}
            src={basket}
            alt=""
          />
          {(
            [
              {
                id: 'water',
                label: 'Bình tưới',
                art: wateringCanArt,
                box: side(1425, 640, 283, 199),
              },
              {
                id: 'shovel',
                label: 'Xẻng',
                art: shovelArt,
                box: side(1682, 620, 100, 208),
              },
            ] as const
          ).map(({ id, label, art, box }) => (
            <button
              key={id}
              type="button"
              className="hud-art-button hud-tool"
              style={box}
              aria-label={t(label)}
              title={t(label)}
              aria-pressed={tool === id}
              onClick={() => onTool(id)}
            >
              <img src={art} alt="" />
            </button>
          ))}
          {/* Shown in the design; pruning has no game rule yet. */}
          <img
            className="hud-decor"
            style={side(1765, 627, 143, 222)}
            src={shearArt}
            alt=""
          />
        </div>

        <button
          type="button"
          className="hud-art-button hud-shop"
          style={side(1458, 886, 363, 156)}
          aria-label={t('Cửa hàng')}
          title={t('Cửa hàng')}
          onClick={onShop}
        >
          <img className="hud-shop-plate" src={shopPlate} alt="" />
          <img className="hud-shop-house" src={shopHouse} alt="" />
        </button>

        <button
          type="button"
          className="hud-mini"
          style={side(1838, 908, 60, 60)}
          aria-label={t('Thu gọn')}
          title={t('Thu gọn')}
          onClick={onCompact}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <rect x="3.5" y="5" width="17" height="14" rx="3" />
            <rect
              x="11.5"
              y="11"
              width="9"
              height="8"
              rx="2"
              fill="currentColor"
            />
          </svg>
        </button>
        <button
          type="button"
          className="hud-mini"
          style={side(1838, 978, 60, 60)}
          aria-label={t('Tắt tiếng')}
          title={t('Tắt tiếng')}
          aria-pressed={muted}
          onClick={() => setMuted(!muted)}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M4 9h4l5-4v14l-5-4H4Z" strokeLinejoin="round" />
            {muted ? (
              <path d="m16 10 5 5m0-5-5 5" />
            ) : (
              <path d="M16 8a6 6 0 0 1 0 8m2-10a9 9 0 0 1 0 12" />
            )}
          </svg>
        </button>
      </div>
    </div>
  )
}
