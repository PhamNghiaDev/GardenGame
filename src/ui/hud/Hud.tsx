import type { ReactNode } from 'react'
import {
  CoinIcon,
  ExitIcon,
  InventoryIcon,
  MailboxIcon,
  ShopIcon,
} from '../../art/GardenIcons'
import { ShovelIcon, WateringCanIcon } from '../../art/GardenTools'
import type { Tool } from '../../game/types'
import { useGameStore } from '../../store/gameStore'
import { useTranslation } from '../i18n'
import './hud.css'

interface HudProps {
  children: ReactNode
  itemCount: number
  tool: Tool | null
  notice: string
  onClaimStarterSeed?: () => void
  onTool: (tool: Tool) => void
  onSettings: () => void
  onShop: () => void
  onInventory: () => void
  onMailbox: () => void
  onCompact: () => void
  onExit: () => void
}

export function Hud({
  children,
  itemCount,
  tool,
  notice,
  onClaimStarterSeed,
  onTool,
  onSettings,
  onShop,
  onInventory,
  onMailbox,
  onCompact,
  onExit,
}: HudProps) {
  const t = useTranslation()
  const resolution = useGameStore((state) => state.save.resolution)
  const coins = useGameStore((state) => state.save.coins)
  const muted = useGameStore((state) => state.save.audioMuted)
  const setMuted = useGameStore((state) => state.setMuted)
  const toolHint = {
    water: t('Chạm chậu để tưới cây.'),
    shovel: t('Chạm chậu để thu hoạch hoặc nhổ cây.'),
  }

  return (
    <div
      className="garden-frame"
      style={{
        maxWidth:
          typeof resolution === 'number'
            ? `calc(${resolution}px + 2 * var(--garden-frame-border))`
            : undefined,
      }}
    >
      <div
        className="garden-topbar"
        role="group"
        aria-label={t('Điều khiển bản Full')}
      >
        <div className="garden-wallet">
          <span className="hud-item hud-counter" title={t('{0} vàng', coins)}>
            <CoinIcon />
            <span aria-hidden="true">{coins}</span>
            <span className="sr-only">{t('{0} vàng', coins)}</span>
          </span>
          <button
            className="hud-item hud-button hud-inventory"
            type="button"
            aria-label={t('Túi đồ')}
            title={t('Túi đồ')}
            onClick={onInventory}
          >
            <InventoryIcon />
            {itemCount > 0 && (
              <span className="hud-badge" aria-hidden="true">
                {itemCount}
              </span>
            )}
          </button>
          <button
            className="hud-item hud-button hud-mailbox"
            type="button"
            aria-label={t('Hộp thư')}
            title={t('Hộp thư')}
            onClick={onMailbox}
          >
            <MailboxIcon />
          </button>
        </div>

        <div className="garden-options">
          <button
            type="button"
            className="hud-item hud-button"
            aria-label={t('Cài đặt')}
            title={t('Cài đặt')}
            onClick={onSettings}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M3 6h9m5 0h4M3 12h3m5 0h10M3 18h11m5 0h2" />
              <circle cx="14.5" cy="6" r="2.5" />
              <circle cx="8.5" cy="12" r="2.5" />
              <circle cx="16.5" cy="18" r="2.5" />
            </svg>
          </button>
          <button
            type="button"
            className="hud-item hud-button hud-compact"
            aria-label={t('Thu gọn')}
            title={t('Thu gọn')}
            onClick={onCompact}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <rect x="3.5" y="5" width="17" height="14" rx="3" />
              <rect
                x="11.5"
                y="11"
                width="9"
                height="8"
                rx="2"
                fill="var(--color-tool-green)"
              />
            </svg>
            <span>{t('Thu gọn')}</span>
          </button>
          <button
            className="hud-item hud-button"
            type="button"
            aria-label={t('Tắt tiếng')}
            title={t('Tắt tiếng')}
            aria-pressed={muted}
            onClick={() => setMuted(!muted)}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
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
          <button
            className="hud-item hud-button hud-exit"
            type="button"
            aria-label={t('Thoát')}
            title={t('Thoát')}
            onClick={onExit}
          >
            <ExitIcon />
          </button>
        </div>
      </div>

      {children}

      <div className="garden-actions">
        <button
          className="hud-item hud-action hud-shop"
          type="button"
          onClick={onShop}
        >
          <span className="hud-art">
            <ShopIcon />
          </span>
          <span>{t('Cửa hàng')}</span>
        </button>

        <div className="hud-tools" role="group" aria-label={t('Dụng cụ')}>
          {(
            [
              { id: 'water', label: 'Bình tưới', Icon: WateringCanIcon },
              { id: 'shovel', label: 'Xẻng', Icon: ShovelIcon },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              className={`hud-item hud-action hud-${id}`}
              type="button"
              aria-pressed={tool === id}
              onClick={() => onTool(id)}
            >
              <span className="hud-art">
                <Icon />
                {tool === id && (
                  <svg
                    className="hud-check"
                    viewBox="0 0 16 16"
                    aria-hidden="true"
                  >
                    <path
                      d="m4 8 2.5 2.5L12 5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
              </span>
              <span>{t(label)}</span>
            </button>
          ))}
        </div>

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
            <p role="status">{notice || (tool && toolHint[tool])}</p>
          )}
        </div>
      </div>
    </div>
  )
}
