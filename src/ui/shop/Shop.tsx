import { useState, type ReactNode } from 'react'
import { CoinIcon } from '../../art/GardenIcons'
import { PlantIcon } from '../../art/PlantIcon'
import { StoolArtwork } from '../../art/StoolArtwork'
import { TeaTableArtwork } from '../../art/TeaTableArtwork'
import largePotArt from '../../art/assets/dwarf-orange/large-pot.webp'
import benchArt from '../../art/assets/furniture/cream-bench.webp'
import tubeArt from '../../art/assets/lettuce/tube.webp'
import yarnArt from '../../art/assets/pets/yarn-ball.webp'
import closeButton from '../../art/assets/ui/shop/button_closeshop.webp'
import decorButton from '../../art/assets/ui/shop/button_decoration.webp'
import potButton from '../../art/assets/ui/shop/button_pot.webp'
import purchaseButton from '../../art/assets/ui/shop/button_purchase.webp'
import seedButton from '../../art/assets/ui/shop/button_seed.webp'
import curtainTop from '../../art/assets/ui/shop/shop_curtain.webp'
import {
  LAMP_HOOKS,
  type FloorDecoration,
  type LampHook,
} from '../../game/config/economy'
import { harvestName, PLANT_IDS, PLANTS } from '../../game/config/plants'
import type { PlantId } from '../../game/config/plants'
import { isSceneId, SCENE_IDS, SCENES } from '../../game/config/scenes'
import type { SceneId } from '../../game/config/scenes'
import {
  addToCart,
  availableQuantity,
  cartKey,
  cartTotal,
  itemPrice,
  removeFromCart,
  type CartItem,
  type CartLine,
  type CheckoutResult,
} from '../../game/systems/cart'
import { isSeedUnlocked } from '../../game/systems/garden'
import { useGameStore } from '../../store/gameStore'
import { GardenDialog } from '../GardenDialog'
import { useTranslation } from '../i18n'
import { sceneArt } from '../scene/sceneArt'
import './shop.css'

const categories = [
  { id: 'seed', label: 'Hạt giống', art: seedButton },
  { id: 'pot', label: 'Chậu', art: potButton },
  { id: 'decor', label: 'Trang trí', art: decorButton },
] as const
type Category = (typeof categories)[number]['id'] | 'sell'

const hookNames = {
  left: 'Móc trái',
  center: 'Móc giữa',
  right: 'Móc phải',
} as const satisfies Record<LampHook, string>

const decorNames = {
  stool: 'Ghế đẩu gỗ',
  teaTable: 'Bàn trà gỗ',
  yarnBall: 'Cuộn len',
  bench: 'Băng ghế gỗ',
} as const satisfies Record<FloorDecoration, string>
const decorIds = Object.keys(decorNames) as FloorDecoration[]

interface ShopProps {
  notice: string
  onClose: () => void
  onCheckout: (cart: readonly CartLine[]) => CheckoutResult['kind']
  onSell: (id: PlantId) => void
  onChooseScene: (scene: SceneId) => void
  onInstallCurtain: (installed: boolean) => void
  onSetFloorDecorationPlaced: (
    decoration: FloorDecoration,
    placed: boolean,
  ) => void
}

export function Shop({
  notice,
  onClose,
  onCheckout,
  onSell,
  onChooseScene,
  onInstallCurtain,
  onSetFloorDecorationPlaced,
}: ShopProps) {
  const t = useTranslation()
  const save = useGameStore((state) => state.save)
  const art = sceneArt[save.scene]
  const [category, setCategory] = useState<Category>(() =>
    isSceneId(new URLSearchParams(window.location.search).get('scene'))
      ? 'decor'
      : 'seed',
  )
  const [cart, setCart] = useState<CartLine[]>([])
  const [popup, setPopup] = useState<'confirm' | 'low-coins' | null>(null)
  const total = cartTotal(cart)
  const count = cart.reduce((sum, line) => sum + line.quantity, 0)
  const flowers = PLANT_IDS.filter((id) => (save.harvestCounts[id] ?? 0) > 0)

  function itemName(item: CartItem): string {
    switch (item.kind) {
      case 'seed':
        return t('Hạt {0}', t(PLANTS[item.id].name))
      case 'unlock':
        return t('Mở khóa {0}', t(PLANTS[item.id].name))
      case 'hanging-pot':
        return t('Chậu treo')
      case 'large-pot':
        return t('Chậu lớn')
      case 'hydroponic':
        return t('Ống thủy canh')
      case 'curtain':
        return t('Rèm cửa')
      case 'lamp':
        return t('Đèn treo · {0}', t(hookNames[item.hook]))
      case 'decor':
        return t(decorNames[item.id])
      case 'scene':
        return t(SCENES[item.id].name)
    }
  }

  function product(item: CartItem, picture: ReactNode, owned?: ReactNode) {
    const name = itemName(item)
    const price = itemPrice(item)
    const left = availableQuantity(save, item)
    const inCart =
      cart.find((line) => cartKey(line.item) === cartKey(item))?.quantity ?? 0
    return (
      <li key={cartKey(item)} className="shop-item">
        <button
          type="button"
          className="shop-item-buy"
          aria-label={
            left > 0 ? t('Thêm vào giỏ: {0}, {1} vàng', name, price) : name
          }
          disabled={inCart >= left}
          onClick={() => setCart((current) => addToCart(save, current, item))}
        >
          <span className="shop-item-art" aria-hidden="true">
            {picture}
          </span>
          <strong>{name}</strong>
          <span className="shop-price">
            {left > 0 ? (
              <>
                <CoinIcon /> {price}
              </>
            ) : (
              t('Đã sở hữu')
            )}
          </span>
          {inCart > 0 && (
            <span className="shop-item-count" aria-hidden="true">
              {inCart}
            </span>
          )}
        </button>
        {left === 0 && owned}
      </li>
    )
  }

  function toggle(label: string, onClick: () => void, disabled = false) {
    return (
      <button
        type="button"
        className="shop-owned-action"
        disabled={disabled}
        onClick={onClick}
      >
        {label}
      </button>
    )
  }

  function confirmPurchase() {
    const result = onCheckout(cart)
    setPopup(result === 'low-coins' ? 'low-coins' : null)
    // An order that can no longer be filled is discarded, never half bought.
    if (result !== 'low-coins') setCart([])
  }

  return (
    <>
      <GardenDialog
        className="shop-popup"
        title={t('Cửa hàng')}
        onClose={onClose}
        headerExtra={
          <span className="shop-money">
            <CoinIcon />
            {t('{0} vàng', save.coins)}
          </span>
        }
      >
        <img className="shop-curtain" src={curtainTop} alt="" />
        <button
          type="button"
          className="shop-close"
          aria-label={t('Đóng')}
          onClick={onClose}
        >
          <img src={closeButton} alt="" />
        </button>

        <div className="shop-layout">
          <nav className="shop-menu" aria-label={t('Danh mục')}>
            {categories.map(({ id, label, art: icon }) => (
              <button
                key={id}
                type="button"
                aria-pressed={category === id}
                onClick={() => setCategory(id)}
              >
                <img src={icon} alt="" />
                <span>{t(label)}</span>
              </button>
            ))}
            <button
              type="button"
              aria-pressed={category === 'sell'}
              onClick={() => setCategory('sell')}
            >
              <CoinIcon />
              <span>{t('Bán cây')}</span>
            </button>
          </nav>

          <div className="shop-shelves">
            {category === 'seed' && (
              <>
                <h3>{t('Bộ sưu tập')}</h3>
                <ul className="shop-collection">
                  {PLANT_IDS.map((id) => {
                    const unlocked = isSeedUnlocked(save, id)
                    const unlock = { kind: 'unlock', id } as const
                    const canUnlock = availableQuantity(save, unlock) > 0
                    const label = `${t(PLANTS[id].name)}: ${
                      unlocked ? t('Đã mở khóa') : t('Chưa mở khóa')
                    }`
                    return (
                      <li key={id}>
                        <button
                          type="button"
                          data-locked={!unlocked || undefined}
                          disabled={!canUnlock}
                          title={
                            canUnlock
                              ? `${label} · ${itemPrice(unlock)}`
                              : label
                          }
                          aria-label={label}
                          onClick={() =>
                            setCart((current) =>
                              addToCart(save, current, unlock),
                            )
                          }
                        >
                          <PlantIcon id={id} />
                        </button>
                      </li>
                    )
                  })}
                </ul>
                <h3>{t('Hạt đang bán')}</h3>
                <ul className="shop-grid">
                  {PLANT_IDS.filter((id) => isSeedUnlocked(save, id)).map(
                    (id) =>
                      product({ kind: 'seed', id }, <PlantIcon id={id} seed />),
                  )}
                </ul>
              </>
            )}

            {category === 'pot' && (
              <ul className="shop-grid">
                {product(
                  { kind: 'hanging-pot' },
                  <img src={art.hangingPot} alt="" />,
                )}
                {product(
                  { kind: 'large-pot' },
                  <img src={largePotArt} alt="" />,
                )}
                {product({ kind: 'hydroponic' }, <img src={tubeArt} alt="" />)}
              </ul>
            )}

            {category === 'decor' && (
              <>
                <h3>{t('Đồ trang trí')}</h3>
                <ul className="shop-grid">
                  {product(
                    { kind: 'curtain' },
                    <img src={art.curtain} alt="" />,
                    toggle(
                      save.curtain === 'installed' ? t('Tháo') : t('Lắp'),
                      () => onInstallCurtain(save.curtain !== 'installed'),
                    ),
                  )}
                  {LAMP_HOOKS.map((hook) =>
                    product(
                      { kind: 'lamp', hook },
                      <img src={art.lamp} alt="" />,
                    ),
                  )}
                  {decorIds.map((id) =>
                    product(
                      { kind: 'decor', id },
                      id === 'stool' ? (
                        <StoolArtwork scene={save.scene} />
                      ) : id === 'teaTable' ? (
                        <TeaTableArtwork />
                      ) : (
                        <img src={id === 'bench' ? benchArt : yarnArt} alt="" />
                      ),
                      toggle(
                        save[id] === 'installed' ? t('Cất') : t('Đặt'),
                        () =>
                          onSetFloorDecorationPlaced(
                            id,
                            save[id] !== 'installed',
                          ),
                      ),
                    ),
                  )}
                </ul>
                <h3>{t('Phông cảnh')}</h3>
                <ul className="shop-grid">
                  {SCENE_IDS.map((id) =>
                    product(
                      { kind: 'scene', id },
                      <img src={sceneArt[id].day} alt="" />,
                      toggle(
                        save.scene === id ? t('Đang dùng') : t('Dùng cảnh này'),
                        () => onChooseScene(id),
                        save.scene === id,
                      ),
                    ),
                  )}
                </ul>
              </>
            )}

            {category === 'sell' &&
              (flowers.length === 0 ? (
                <p>{t('Chưa có gì để bán.')}</p>
              ) : (
                <ul className="shop-grid">
                  {flowers.map((id) => (
                    <li key={id} className="shop-item">
                      <button
                        type="button"
                        className="shop-item-buy"
                        aria-label={t('Bán {0}', t(harvestName(id)))}
                        onClick={() => onSell(id)}
                      >
                        <span className="shop-item-art" aria-hidden="true">
                          <PlantIcon id={id} />
                        </span>
                        <strong>
                          {t(harvestName(id))} ×{save.harvestCounts[id]}
                        </strong>
                        <span className="shop-price">
                          <CoinIcon /> {PLANTS[id].sellPrice}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ))}
          </div>
        </div>

        <section className="shop-cart" aria-label={t('Giỏ hàng')}>
          {cart.length === 0 ? (
            <p>{t('Giỏ đang trống. Chạm vào món hàng để thêm.')}</p>
          ) : (
            <ul>
              {cart.map(({ item, quantity }) => (
                <li key={cartKey(item)}>
                  <button
                    type="button"
                    aria-label={t('Bớt {0}', itemName(item))}
                    onClick={() =>
                      setCart((current) => removeFromCart(current, item))
                    }
                  >
                    {itemName(item)} ×{quantity}{' '}
                    <span aria-hidden="true">−</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="shop-checkout">
            <strong aria-live="polite">{t('Tổng: {0} vàng', total)}</strong>
            <button
              type="button"
              className="shop-purchase"
              aria-label={t('Mua')}
              title={t('Mua')}
              disabled={cart.length === 0}
              onClick={() =>
                setPopup(total > save.coins ? 'low-coins' : 'confirm')
              }
            >
              <img src={purchaseButton} alt="" />
            </button>
          </div>
        </section>
        <p className="shop-status" role="status">
          {notice}
        </p>
      </GardenDialog>

      {/* A sibling of the shop, so Escape here does not close the shop too. */}
      {popup && (
        <div
          onKeyDown={(event) => {
            if (event.key === 'Escape') event.stopPropagation()
          }}
        >
          <GardenDialog
            title={
              popup === 'confirm' ? t('Xác nhận mua hàng') : t('Không đủ tiền')
            }
            onClose={() => setPopup(null)}
          >
            <p>
              {popup === 'confirm'
                ? t('Mua {0} món với giá {1} vàng?', count, total)
                : t('Cần thêm {0} vàng', total - save.coins)}
            </p>
            <div className="dialog-actions">
              <button
                type="button"
                className="trade-button"
                onClick={() => setPopup(null)}
              >
                {popup === 'confirm' ? t('Hủy') : t('Đóng')}
              </button>
              {popup === 'confirm' && (
                <button
                  type="button"
                  className="trade-button"
                  onClick={confirmPurchase}
                >
                  {t('Mua')}
                </button>
              )}
            </div>
          </GardenDialog>
        </div>
      )}
    </>
  )
}
