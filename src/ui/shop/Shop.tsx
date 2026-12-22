import pot from '../../art/assets/scene/pot.png'
import { POT_PRICE } from '../../game/config/economy'
import { useEffect, useRef, useState } from 'react'
import { CoinIcon } from '../../art/GardenIcons'
import { FlowerIcon } from '../../art/FlowerIcon'
import {
  PLANT_IDS,
  PLANTS,
  ROSE_ID,
  isUnlocked,
} from '../../game/config/plants'
import type { PlantId } from '../../game/config/plants'
import {
  canAddProduct,
  cartTotal,
  type GardenResult,
  type ShopCart,
  type ProductId,
} from '../../game/systems/garden'
import { useGameStore } from '../../store/gameStore'
import { GardenDialog } from '../GardenDialog'
import { Art, box } from '../hud/Art'
import { categories, type Category } from '../inventory/items'
import './shop.css'

interface ShopProps {
  notice: string
  resolution: number
  onClose: () => void
  onBuy: (cart: ShopCart) => GardenResult['kind']
  onSell: (id: PlantId) => void
}

const products: ProductId[] = [...PLANT_IDS, 'pot']
const illustratedPlants = ['rosie', ROSE_ID] as const
const categoryLabels = {
  seed: 'Hạt giống',
  pot: 'Chậu',
  decoration: 'Trang trí',
}
const categoryX = { seed: 546, pot: 670, decoration: 793 }

function Pack({ id, harvest = false }: { id: ProductId; harvest?: boolean }) {
  if (id === 'pot') return <img className="shop-pot" src={pot} alt="" />
  return (
    <span className="shop-pack">
      <Art file={harvest ? 'shop/orchard_pack' : 'shop/seed_pack'} />
      <FlowerIcon id={id} />
    </span>
  )
}

export function Shop({
  notice,
  resolution,
  onClose,
  onBuy,
  onSell,
}: ShopProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [tab, setTab] = useState<Category>('seed')
  const [selling, setSelling] = useState(false)
  const [cart, setCart] = useState<ShopCart>({})
  const [receipt, setReceipt] = useState<ShopCart | null>(null)
  useEffect(() => {
    if (!receipt) return
    const timer = setTimeout(() => setReceipt(null), 1800)
    return () => clearTimeout(timer)
  }, [receipt])
  const [step, setStep] = useState<'confirm' | 'low-coins' | null>(null)
  const save = useGameStore((state) => state.save)
  const total = cartTotal(cart)
  const order = products.filter((id) => (cart[id] ?? 0) > 0)
  const available = illustratedPlants.filter((id) =>
    isUnlocked(id, save.unlockedPlantIds),
  )
  const flowers = illustratedPlants.filter(
    (id) => (save.harvestCounts[id] ?? 0) > 0,
  )

  useEffect(() => {
    const element = dialog.current
    if (!element) return
    element.showModal()
    return () => element.close()
  }, [])

  function adjust(id: ProductId, amount: 1 | -1) {
    const coins = useGameStore.getState().save.coins
    setCart((current) => {
      if (amount === 1 && !canAddProduct(cartTotal(current), id, coins))
        return current
      return { ...current, [id]: Math.max(0, (current[id] ?? 0) + amount) }
    })
  }

  function beginCheckout() {
    if (!order.length) return
    setStep(
      useGameStore.getState().save.coins < total ? 'low-coins' : 'confirm',
    )
  }

  function confirmCheckout() {
    const result = onBuy(cart)
    if (result === 'bought') {
      setReceipt(cart)
      setCart({})
    }
    setStep(result === 'low-coins' ? 'low-coins' : null)
  }

  return (
    <>
      <dialog
        className="shop-dialog"
        ref={dialog}
        aria-label="Cửa hàng"
        style={{ maxWidth: resolution }}
        onCancel={(event) => {
          event.preventDefault()
          onClose()
        }}
        onClick={(event) => {
          if (event.currentTarget === event.target) onClose()
        }}
      >
        <div className="shop-artboard">
          <div className="shop-hit-area" style={box(182, 139, 1064, 817)} />
          <Art file="shop/pop_up" style={box(193, 145, 1048, 811)} />
          <Art file="shop/layer_5" style={box(295, 289, 892, 585)} />
          <Art file="shop/shop_curtain" style={box(156, 145, 1085, 134)} />
          <Art file="shop/layer_6" style={box(546, 856, 356, 49)} />
          <Art file="shop/hue_saturation_1" style={box(182, 139, 1064, 817)} />
          <button
            className="shop-art-button"
            style={box(1210, 122, 62, 53)}
            type="button"
            aria-label="Đóng cửa hàng"
            onClick={onClose}
            autoFocus
          >
            <Art file="shop/button_closeshop" />
          </button>
          <Art file="hud/gold" style={box(944, 284, 222, 71)} />
          <strong
            className="shop-gold"
            style={box(1012, 290, 142, 62)}
            aria-label={`${save.coins} vàng`}
          >
            {save.coins}
          </strong>
          {categories.map((category) => (
            <button
              key={category}
              className="shop-art-button shop-category"
              style={box(categoryX[category], 285, 71, 68)}
              type="button"
              aria-label={categoryLabels[category]}
              aria-pressed={tab === category}
              onClick={() => {
                setTab(category)
                setSelling(false)
              }}
            >
              <Art file={`shop/button_${category}`} />
            </button>
          ))}

          {tab === 'pot' && (
            <div
              className="shop-shelf-products"
              style={box(374, 522, 725, 111)}
            >
              <button
                type="button"
                className="shop-product"
                disabled={!canAddProduct(total, 'pot', save.coins)}
                aria-label="Mua chậu"
                onClick={() => adjust('pot', 1)}
              >
                <Pack id="pot" />
                <span className="shop-price">
                  <CoinIcon />
                  {POT_PRICE}
                </span>
              </button>
            </div>
          )}
          {tab === 'seed' && (
            <>
              <div
                className="shop-collection"
                style={box(372, 376, 640, 104)}
                aria-label="Bộ sưu tập"
              >
                {PLANT_IDS.map((id) => (
                  <span
                    key={id}
                    className={
                      isUnlocked(id, save.unlockedPlantIds)
                        ? 'shop-collection-icon'
                        : 'shop-collection-icon is-locked'
                    }
                    aria-label={PLANTS[id].name}
                  >
                    <FlowerIcon id={id} />
                  </span>
                ))}
              </div>
              <button
                type="button"
                className="shop-sale-toggle shop-art-button"
                style={box(1054, 378, 100, 104)}
                aria-label="Bán cây"
                aria-pressed={selling}
                onClick={() => setSelling((value) => !value)}
              >
                <Art file="shop/orchard_pack" />
                <span>Bán cây</span>
              </button>
              <div
                className="shop-shelf-products"
                style={box(374, 522, 725, 111)}
              >
                {(selling ? flowers : available).map((id) => (
                  <button
                    type="button"
                    key={id}
                    className="shop-product"
                    disabled={!selling && !canAddProduct(total, id, save.coins)}
                    aria-label={
                      selling
                        ? `Bán ${PLANTS[id].name}`
                        : `Mua hạt ${PLANTS[id].name}`
                    }
                    onClick={() => {
                      if (selling) {
                        setReceipt(null)
                        onSell(id)
                      } else adjust(id, 1)
                    }}
                  >
                    <Pack id={id} harvest={selling} />
                    <span className="shop-price">
                      <CoinIcon />
                      {selling ? PLANTS[id].sellPrice : PLANTS[id].seedPrice}
                    </span>
                    {selling && (
                      <span className="shop-stock">
                        ×{save.harvestCounts[id]}
                      </span>
                    )}
                  </button>
                ))}
                {selling && flowers.length === 0 && (
                  <span className="shop-no-harvest">Chưa có hoa để bán.</span>
                )}
              </div>
            </>
          )}

          <div
            className="shop-cart"
            style={box(374, 655, 725, 132)}
            aria-label="Giỏ hàng"
          >
            {order.map((id) => (
              <div className="shop-cart-item" key={id}>
                <Pack id={id} />
                <span>×{cart[id]}</span>
                <button
                  type="button"
                  aria-label={
                    id === 'pot' ? 'Bớt chậu' : `Bớt hạt ${PLANTS[id].name}`
                  }
                  onClick={() => adjust(id, -1)}
                >
                  −
                </button>
              </div>
            ))}
          </div>
          <strong
            className="shop-total"
            style={box(649, 860, 214, 43)}
            aria-label={`Tổng cộng ${total} vàng`}
          >
            {total}
          </strong>
          <button
            className="shop-art-button shop-purchase"
            type="button"
            style={box(934, 849, 202, 60)}
            aria-label="Mua"
            disabled={!order.length}
            onClick={beginCheckout}
          >
            <Art file="shop/button_purchase" />
          </button>
          <p
            className="shop-art-notice"
            role="status"
            style={box(350, 914, 800, 33)}
          >
            {notice ||
              (receipt && (
                <span className="shop-receipt">
                  {products.map((id) =>
                    receipt[id] ? (
                      <span key={id}>
                        <Pack id={id} />×{receipt[id]}
                      </span>
                    ) : null,
                  )}
                </span>
              ))}
          </p>
        </div>
      </dialog>

      {step === 'confirm' && (
        <GardenDialog
          title={cart.pot ? 'Mua' : 'Mua hạt giống'}
          iconOnly={!!cart.pot}
          onClose={() => setStep(null)}
        >
          <ul className="shop-list">
            {order.map((id) => (
              <li className="shop-row" key={id}>
                {id === 'pot' ? (
                  <img className="flower-icon" src={pot} alt="Chậu" />
                ) : (
                  <FlowerIcon id={id} />
                )}
                {id !== 'pot' && <strong>Hạt {PLANTS[id].name}</strong>}
                {id === 'pot' && (
                  <span className="shop-balance">
                    <CoinIcon />
                    {POT_PRICE}
                  </span>
                )}
                <span className="ml-auto">×{cart[id]}</span>
              </li>
            ))}
          </ul>
          <div className="shop-confirm-actions">
            <strong className="shop-balance">
              <CoinIcon />
              {total}
            </strong>
            <button
              className="shop-confirm-buy"
              type="button"
              aria-label="Xác nhận mua"
              onClick={confirmCheckout}
            >
              <Art file="shop/button_purchase" />
            </button>
          </div>
        </GardenDialog>
      )}
      {step === 'low-coins' && (
        <GardenDialog
          iconOnly={!!cart.pot}
          title={cart.pot ? 'Chưa đủ vàng' : 'Chưa đủ vàng để mua hạt.'}
          onClose={() => setStep(null)}
        >
          <p className="shop-balance">
            <CoinIcon />
            {save.coins} / {total}
          </p>
        </GardenDialog>
      )}
    </>
  )
}
