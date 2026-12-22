import type { UiTool } from '../tool'
import { FlowerIcon } from '../../art/FlowerIcon'
import { useGameStore } from '../../store/gameStore'
import { useDashboard } from '../../store/dashboard'
import { Art, box, Glyph } from './Art'
import { Organizer } from './Organizer'

interface HudProps {
  tool: UiTool | null
  onTool: (tool: UiTool) => void
  onShop: () => void
  onSettings: () => void
  visit: (name: string) => void
  visiting: string
}

export function Hud({
  tool,
  onTool,
  onShop,
  onSettings,
  visit,
  visiting,
}: HudProps) {
  const coins = useGameStore((s) => s.save.coins)
  const { avatar, name } = useDashboard((s) => s.profile)
  return (
    <aside className="side-panel">
      <section aria-label="Chủ vườn">
        <button
          style={box(1419, 24, 129, 121)}
          className="avatar"
          aria-label="Ảnh đại diện"
          onClick={onSettings}
        >
          <Art file="hud/frame_avatar" />
          {avatar && <FlowerIcon id={avatar} />}
        </button>
        <strong style={box(1568, 28, 220, 50)} className="player-name">
          {name || <Glyph name="person" />}
        </strong>
        <Art file="hud/gold" style={box(1556, 76, 222, 71)} />
        <strong className="balance" style={box(1624, 82, 142, 62)}>
          {coins}
        </strong>
        <button
          aria-label="Tùy chỉnh"
          style={box(1798, 46, 75, 77)}
          onClick={onSettings}
        >
          <Art file="hud/button_setting" />
        </button>
      </section>
      <Organizer visit={visit} />
      <section aria-label="Công cụ">
        <Art file="hud/panel_3" style={box(1453, 629, 446, 232)} />
        <button
          disabled={!!visiting}
          aria-label="Tưới nước"
          aria-pressed={tool === 'water'}
          style={box(1424, 638, 283, 199)}
          className="implement"
          onClick={() => onTool('water')}
        >
          <Art file="hud/watering_can" />
        </button>
        <button
          disabled={!!visiting}
          aria-label="Xẻng"
          aria-pressed={tool === 'shovel'}
          style={box(1670, 611, 106, 219)}
          className="implement"
          onClick={() => onTool('shovel')}
        >
          <Art file="hud/shovel" />
        </button>
        <button
          disabled={!!visiting}
          aria-label="Kéo cắt dây leo"
          aria-pressed={tool === 'shear'}
          onClick={() => onTool('shear')}
          className="implement"
          style={box(1764, 623, 148, 228)}
        >
          <Art file="hud/shear" />
        </button>
      </section>
      <section aria-label="Cửa hàng">
        {visiting ? (
          <button
            className="return-home"
            style={box(1453, 895, 370, 136)}
            aria-label="Về vườn"
            onClick={() => visit('')}
          >
            <Glyph name="home" />
            {visiting}
          </button>
        ) : (
          <button
            aria-label="Cửa hàng"
            className="storefront"
            style={box(1453, 879, 368, 163)}
            onClick={onShop}
          >
            <Art file="hud/shop_button" />
            <Art file="hud/shop_copy" />
          </button>
        )}
      </section>
    </aside>
  )
}
