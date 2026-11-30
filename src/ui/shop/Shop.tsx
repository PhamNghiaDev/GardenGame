import { useTranslation } from '../i18n'
import { useState } from 'react'
import './shop.css'
import type { ReactNode } from 'react'
import { CoinIcon } from '../../art/GardenIcons'
import rosieFlower from '../../art/assets/rosie/harvest.png'
import { PLANT_IDS, PLANTS } from '../../game/config/plants'
import type { PlantId } from '../../game/config/plants'
import { useGameStore } from '../../store/gameStore'
import { GardenDialog } from '../GardenDialog'

import rosiePlant from '../../art/assets/rosie/stage-3.png'
import { PothosArtwork } from '../../art/PothosArtwork'
import { isSeedUnlocked } from '../../game/systems/garden'
import potArt from '../../art/assets/scene/pot.png'
import nightBackdrop from '../../art/assets/scene/background-night.png'
import { HangingLantern, hookX } from '../../art/HangingLantern'
import { Lantern } from '../../art/Lantern'
import {
  HANGING_POT_PRICE,
  HANGING_IDS,
  LAMP_PRICE,
  LAMP_HOOKS,
  type LampHook,
} from '../../game/config/economy'

function ProductCard({
  art,
  name,
  description,
  action,
  tone,
}: {
  art: ReactNode
  name: string
  description?: string
  action?: ReactNode
  tone: 'flower' | 'leaf' | 'clay'
}) {
  return (
    <li className="market-card" data-tone={tone}>
      <div className="market-art" aria-hidden="true">
        {art}
      </div>
      <div className="market-copy">
        <strong>{name}</strong>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="market-action">{action}</div>}
    </li>
  )
}

function PlantDisplay({ id }: { id: PlantId }) {
  if (id === 'rosie') return <img src={rosiePlant} alt="" />
  if (id === 'pothos')
    return (
      <svg viewBox="-180 -135 360 546">
        <image href={potArt} x="-125" y="-10" width="250" height="250" />
        <PothosArtwork stage="mature" />
      </svg>
    )
  return null
}

interface ShopProps {
  notice: string
  onBuyLamp: (hook: LampHook) => void
  onBuyPot: () => void
  onClose: () => void
  onBuy: (id: PlantId) => void
  onSell: (id: PlantId) => void
}

export function Shop({
  notice,
  onClose,
  onBuyPot,
  onBuyLamp,
  onBuy,
  onSell,
}: ShopProps) {
  const t = useTranslation()
  const [tab, setTab] = useState<'buy' | 'sell'>('buy')
  const [category, setCategory] = useState<'seed' | 'pot' | 'lamp'>('seed')
  const save = useGameStore((state) => state.save)
  const [hook, setHook] = useState<LampHook | null>(null)
  const hookLabels = {
    left: 'Móc trái',
    center: 'Móc giữa',
    right: 'Móc phải',
  } as const
  const potCount = HANGING_IDS.filter(
    (id) => save.pots[id] !== undefined,
  ).length
  const flowers = PLANT_IDS.filter((id) => (save.harvestCounts[id] ?? 0) > 0)

  const locked = PLANT_IDS.filter(
    (id) => id !== 'rosie' && id !== 'pothos' && !isSeedUnlocked(save, id),
  )
  return (
    <GardenDialog
      className="market-dialog"
      title={t('Cửa hàng')}
      onClose={onClose}
      headerExtra={
        <span className="market-wallet">
          <CoinIcon />
          {t('{0} vàng', save.coins)}
        </span>
      }
    >
      <div className="market-body">
        <div className="market-mode" role="group" aria-label={t('Giao dịch')}>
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
          <div
            className="market-categories"
            role="group"
            aria-label={t('Danh mục mua')}
          >
            <button
              type="button"
              aria-pressed={category === 'seed'}
              onClick={() => setCategory('seed')}
            >
              <img alt="" src={rosieFlower} />
              {t('Hạt giống')}
            </button>
            <button
              type="button"
              aria-pressed={category === 'pot'}
              onClick={() => setCategory('pot')}
            >
              <img alt="" src={potArt} />
              {t('Kiểu chậu')}
            </button>
            <button
              type="button"
              aria-pressed={category === 'lamp'}
              onClick={() => setCategory('lamp')}
            >
              <Lantern lit={false} />
              {t('Đèn ban công')}
            </button>
          </div>
        )}
        {tab === 'buy' && category === 'lamp' ? (
          <section className="lantern-shop">
            <h3>{t('Chọn móc treo')}</h3>
            <svg
              className="market-lantern-preview"
              viewBox="0 195 1920 480"
              role="img"
              aria-label={t('Xem trước vị trí đèn trên ban công')}
            >
              <image
                href={nightBackdrop}
                width="1920"
                height="1440"
                preserveAspectRatio="none"
              />
              {LAMP_HOOKS.map((id) =>
                save.lamps.includes(id) || hook === id ? (
                  <HangingLantern key={id} hook={id} lit />
                ) : (
                  <path
                    key={id}
                    d={`M${hookX[id]} 195v158q0 22 15 12`}
                    fill="none"
                    stroke="var(--color-garden-ink)"
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                ),
              )}
            </svg>
            <div className="lamp-hooks">
              {LAMP_HOOKS.map((id) => (
                <button
                  type="button"
                  key={id}
                  aria-pressed={hook === id}
                  disabled={save.lamps.includes(id)}
                  onClick={() => setHook(id)}
                >
                  <span>{t(hookLabels[id])}</span>
                  {save.lamps.includes(id) && <small>{t('Đã sở hữu')}</small>}
                </button>
              ))}
            </div>
            <div className="market-lamp-purchase">
              {save.lamps.length === LAMP_HOOKS.length ? (
                <span>{t('Đã treo đủ ba đèn.')}</span>
              ) : save.coins < LAMP_PRICE ? (
                <span>{t('Chưa đủ vàng.')}</span>
              ) : null}
              <button
                className="trade-button"
                type="button"
                disabled={
                  !hook || save.lamps.includes(hook) || save.coins < LAMP_PRICE
                }
                onClick={() => {
                  if (hook) onBuyLamp(hook)
                }}
              >
                {t('Mua và treo đèn')} <CoinIcon />
                {LAMP_PRICE}
              </button>
            </div>
          </section>
        ) : tab === 'buy' && category === 'pot' ? (
          <ul className="market-grid">
            <ProductCard
              tone="clay"
              art={<img src={potArt} alt="" />}
              name={t('Chậu đặt')}
              description={t('Có sẵn 3 chậu trên ban công.')}
            />
            <ProductCard
              tone="leaf"
              art={
                <svg viewBox="0 0 100 120">
                  <path
                    d="M50 0 V10 L18 56 M50 10 L82 56"
                    fill="none"
                    stroke="var(--color-garden-ink)"
                    strokeWidth="2.5"
                  />
                  <image href={potArt} x="14" y="48" width="72" height="72" />
                </svg>
              }
              name={t('Chậu treo')}
              description={t('Đã mở {0}/3 chậu treo', potCount)}
              action={
                potCount === HANGING_IDS.length ? (
                  t('Đã sở hữu')
                ) : (
                  <button
                    className="trade-button"
                    type="button"
                    aria-label={t('Mua chậu treo, {0} vàng', HANGING_POT_PRICE)}
                    disabled={save.coins < HANGING_POT_PRICE}
                    onClick={onBuyPot}
                  >
                    <CoinIcon />
                    {HANGING_POT_PRICE}
                  </button>
                )
              }
            />
          </ul>
        ) : tab === 'buy' ? (
          <>
            <ul className="market-grid">
              {PLANT_IDS.filter(
                (id) =>
                  id === 'rosie' || id === 'pothos' || isSeedUnlocked(save, id),
              ).map((id) => {
                const plant = PLANTS[id],
                  unlocked = isSeedUnlocked(save, id)
                return (
                  <ProductCard
                    key={id}
                    tone={id === 'rosie' ? 'flower' : 'leaf'}
                    art={<PlantDisplay id={id} />}
                    name={t('Hạt {0}', t(plant.name))}
                    description={
                      id === 'rosie'
                        ? t('Hoa cúc vàng nhỏ xinh, dễ trồng.')
                        : id === 'pothos'
                          ? t(
                              unlocked
                                ? 'Gieo ở chậu treo. Dây rũ xuống khi trưởng thành.'
                                : 'Mua chậu treo để mở hạt giống.',
                            )
                          : undefined
                    }
                    action={
                      unlocked ? (
                        <button
                          className="trade-button"
                          type="button"
                          aria-label={t('Mua hạt {0}', t(plant.name))}
                          disabled={save.coins < plant.seedPrice}
                          onClick={() => onBuy(id)}
                        >
                          <CoinIcon />
                          {plant.seedPrice}
                        </button>
                      ) : (
                        <span>{t('Đang khóa')}</span>
                      )
                    }
                  />
                )
              })}
            </ul>
            {locked.length > 0 && (
              <details className="market-locked">
                <summary>
                  {t('Hạt giống đang khóa')} <span>({locked.length})</span>
                </summary>
                <ul>
                  {locked.map((id) => (
                    <li key={id}>{t(PLANTS[id].name)}</li>
                  ))}
                </ul>
              </details>
            )}
          </>
        ) : flowers.length === 0 ? (
          <div className="market-empty">
            <img src={rosieFlower} alt="" />
            <h3>{t('Chưa có hoa để bán.')}</h3>
            <p>{t('Dùng xẻng thu hoạch khi cây trưởng thành.')}</p>
            <button type="button" className="trade-button" onClick={onClose}>
              {t('Về ban công')}
            </button>
          </div>
        ) : (
          <ul className="market-grid">
            {flowers.map((id) => (
              <ProductCard
                key={id}
                tone={id === 'rosie' ? 'flower' : 'leaf'}
                art={<PlantDisplay id={id} />}
                name={t(PLANTS[id].name)}
                description={t('Trong túi') + ' · ' + save.harvestCounts[id]}
                action={
                  <button
                    type="button"
                    className="trade-button"
                    aria-label={t('Bán {0}', t(PLANTS[id].name))}
                    onClick={() => onSell(id)}
                  >
                    <CoinIcon />
                    {PLANTS[id].sellPrice}
                  </button>
                }
              />
            ))}
          </ul>
        )}
        <p className="shop-notice" role="status">
          {notice}
        </p>
      </div>
    </GardenDialog>
  )
}
