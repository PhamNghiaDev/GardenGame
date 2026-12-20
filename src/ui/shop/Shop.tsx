import { useState } from 'react'
import { CoinIcon } from '../../art/GardenIcons'
import { FlowerIcon } from '../../art/FlowerIcon'
import { PLANT_IDS, PLANTS, isUnlocked } from '../../game/config/plants'
import type { PlantId } from '../../game/config/plants'
import { useGameStore } from '../../store/gameStore'
import { GardenDialog } from '../GardenDialog'

interface ShopProps {
  notice: string
  onClose: () => void
  onBuy: (id: PlantId) => void
  onSell: (id: PlantId) => void
}

export function Shop({ notice, onClose, onBuy, onSell }: ShopProps) {
  const [tab, setTab] = useState<'buy' | 'sell'>('buy')
  const save = useGameStore((state) => state.save)
  const flowers = PLANT_IDS.filter((id) => (save.harvestCounts[id] ?? 0) > 0)

  return (
    <GardenDialog title="Cửa hàng" onClose={onClose}>
      <p className="shop-balance">
        <CoinIcon /> <span>{save.coins} vàng</span>
      </p>
      <div className="shop-tabs" role="group" aria-label="Giao dịch">
        <button
          type="button"
          aria-pressed={tab === 'buy'}
          onClick={() => setTab('buy')}
        >
          Mua hạt giống
        </button>
        <button
          type="button"
          aria-pressed={tab === 'sell'}
          onClick={() => setTab('sell')}
        >
          Bán cây
        </button>
      </div>

      {tab === 'buy' ? (
        <ul className="shop-list">
          {PLANT_IDS.map((id) => {
            const plant = PLANTS[id]
            const unlocked = isUnlocked(id, save.unlockedPlantIds)
            return (
              <li key={id} className="shop-row">
                <FlowerIcon id={id} />
                <div className="min-w-0 flex-1">
                  <strong>Hạt {plant.name}</strong>
                </div>
                {unlocked ? (
                  <button
                    className="trade-button"
                    type="button"
                    aria-label={`Mua hạt ${plant.name}`}
                    disabled={save.coins < plant.seedPrice}
                    onClick={() => onBuy(id)}
                  >
                    <CoinIcon /> {plant.seedPrice}
                  </button>
                ) : (
                  <svg
                    className="shop-locked"
                    role="img"
                    aria-label="Đang khóa"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M7 10V7a5 5 0 0 1 10 0v3" />
                    <rect
                      x="4"
                      y="10"
                      width="16"
                      height="12"
                      rx="3"
                      fill="var(--color-garden-shop)"
                    />
                    <path d="M12 15v2" strokeLinecap="round" />
                  </svg>
                )}
              </li>
            )
          })}
        </ul>
      ) : (
        <ul className="shop-list">
          {flowers.length === 0 && (
            <li className="dialog-empty">Chưa có hoa để bán.</li>
          )}
          {flowers.map((id) => {
            const plant = PLANTS[id]
            return (
              <li key={id} className="shop-row">
                <FlowerIcon id={id} />
                <div className="min-w-0 flex-1">
                  <strong>{plant.name}</strong>
                  <p>Trong túi · {save.harvestCounts[id]}</p>
                </div>
                <button
                  className="trade-button"
                  type="button"
                  aria-label={`Bán ${plant.name}`}
                  onClick={() => onSell(id)}
                >
                  <CoinIcon /> {plant.sellPrice}
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <p className="shop-notice" role="status">
        {notice}
      </p>
    </GardenDialog>
  )
}
