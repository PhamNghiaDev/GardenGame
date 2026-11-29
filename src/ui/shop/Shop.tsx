import { useTranslation } from '../i18n'
import { useState } from 'react'
import { CoinIcon } from '../../art/GardenIcons'
import rosieFlower from '../../art/assets/rosie/harvest.png'
import { PLANT_IDS, PLANTS } from '../../game/config/plants'
import type { PlantId } from '../../game/config/plants'
import { useGameStore } from '../../store/gameStore'
import { GardenDialog } from '../GardenDialog'

import { PothosIcon } from '../../art/PothosArtwork'
import { isSeedUnlocked } from '../../game/systems/garden'
import potArt from '../../art/assets/scene/pot.png'
import { HANGING_POT_PRICE } from '../../game/config/economy'

interface ShopProps {
  notice: string
  onBuyPot: () => void
  onClose: () => void
  onBuy: (id: PlantId) => void
  onSell: (id: PlantId) => void
}

export function Shop({ notice, onClose, onBuyPot, onBuy, onSell }: ShopProps) {
  const t = useTranslation()
  const [tab, setTab] = useState<'buy' | 'sell'>('buy')
  const [category, setCategory] = useState<'seed' | 'pot'>('seed')
  const save = useGameStore((state) => state.save)
  const flowers = PLANT_IDS.filter((id) => (save.harvestCounts[id] ?? 0) > 0)

  return (
    <GardenDialog title={t('Cửa hàng')} onClose={onClose}>
      <p className="shop-balance">
        <CoinIcon /> <span>{t('{0} vàng', save.coins)}</span>
      </p>
      <div className="shop-tabs" role="group" aria-label={t('Giao dịch')}>
        <button
          type="button"
          aria-pressed={tab === 'buy'}
          onClick={() => setTab('buy')}
        >
          {t('Mua')}
        </button>
        <button
          type="button"
          aria-pressed={tab === 'sell'}
          onClick={() => setTab('sell')}
        >
          {t('Bán cây')}
        </button>
      </div>

      {tab === 'buy' && (
        <div className="shop-tabs" role="group" aria-label={t('Danh mục mua')}>
          <button
            type="button"
            aria-pressed={category === 'seed'}
            onClick={() => setCategory('seed')}
          >
            {t('Hạt giống')}
          </button>
          <button
            type="button"
            aria-pressed={category === 'pot'}
            onClick={() => setCategory('pot')}
          >
            {t('Kiểu chậu')}
          </button>
        </div>
      )}
      {tab === 'buy' && category === 'pot' ? (
        <ul className="shop-list">
          <li className="shop-row">
            <img src={potArt} alt="" />
            <div className="min-w-0 flex-1">
              <strong>{t('Chậu đặt')}</strong>
              <p>{t('Có sẵn 3 chậu trên ban công.')}</p>
            </div>
          </li>
          <li className="shop-row">
            <img src={potArt} alt="" />
            <div className="min-w-0 flex-1">
              <strong>{t('Chậu treo')}</strong>
              <p>{t('Mở thêm một vị trí trồng phía trên ban công.')}</p>
            </div>
            {save.pots.hanging !== undefined ? (
              <span className="shop-locked">{t('Đã sở hữu')}</span>
            ) : (
              <button
                type="button"
                className="trade-button"
                aria-label={t('Mua chậu treo, {0} vàng', HANGING_POT_PRICE)}
                disabled={save.coins < HANGING_POT_PRICE}
                onClick={onBuyPot}
              >
                <CoinIcon />
                {HANGING_POT_PRICE}
              </button>
            )}
          </li>
        </ul>
      ) : tab === 'buy' ? (
        <ul className="shop-list">
          {PLANT_IDS.map((id) => {
            const plant = PLANTS[id]
            const unlocked = isSeedUnlocked(save, id)
            return (
              <li key={id} className="shop-row">
                {id === 'rosie' && <img src={rosieFlower} alt="" />}
                {id === 'pothos' && <PothosIcon />}
                <div className="min-w-0 flex-1">
                  <strong>{t('Hạt {0}', t(plant.name))}</strong>
                  {id === 'rosie' && (
                    <p>{t('Hoa cúc vàng nhỏ xinh, dễ trồng.')}</p>
                  )}
                  {id === 'pothos' && (
                    <p>
                      {unlocked
                        ? t('Gieo ở chậu treo. Dây rũ xuống khi trưởng thành.')
                        : t('Mua chậu treo để mở hạt giống.')}
                    </p>
                  )}
                </div>
                {unlocked ? (
                  <button
                    className="trade-button"
                    type="button"
                    aria-label={t('Mua hạt {0}', t(plant.name))}
                    disabled={save.coins < plant.seedPrice}
                    onClick={() => onBuy(id)}
                  >
                    <CoinIcon /> {plant.seedPrice}
                  </button>
                ) : (
                  <span className="shop-locked">{t('Đang khóa')}</span>
                )}
              </li>
            )
          })}
        </ul>
      ) : (
        <ul className="shop-list">
          {flowers.length === 0 && (
            <li className="dialog-empty">{t('Chưa có hoa để bán.')}</li>
          )}
          {flowers.map((id) => {
            const plant = PLANTS[id]
            return (
              <li key={id} className="shop-row">
                {id === 'rosie' && <img src={rosieFlower} alt="" />}
                {id === 'pothos' && <PothosIcon />}
                <div className="min-w-0 flex-1">
                  <strong>{t(plant.name)}</strong>
                  <p>
                    {t('Trong túi')} · {save.harvestCounts[id]}
                  </p>
                </div>
                <button
                  className="trade-button"
                  type="button"
                  aria-label={t('Bán {0}', t(plant.name))}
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
