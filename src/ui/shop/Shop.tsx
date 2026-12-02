import { useTranslation } from '../i18n'
import { useEffect, useRef, useState } from 'react'
import './shop.css'
import type { ReactNode } from 'react'
import { DecorIcon } from '../../art/CurtainArtwork'
import { CoinIcon } from '../../art/GardenIcons'
import rosieFlower from '../../art/assets/rosie/harvest.png'
import largePotArt from '../../art/assets/dwarf-orange/large-pot.webp'
import tubeArt from '../../art/assets/lettuce/tube.webp'
import { dwarfOrangeArt } from '../../art/dwarfOrangeArt'
import { lettuceArt } from '../../art/lettuceArt'
import {
  harvestName,
  isVine,
  needsHydroponics,
  needsLargePot,
  PLANT_IDS,
  PLANTS,
} from '../../game/config/plants'
import type { PlantId } from '../../game/config/plants'
import { useGameStore } from '../../store/gameStore'
import { GardenDialog } from '../GardenDialog'

import rosiePlant from '../../art/assets/rosie/stage-3-soft.webp'
import { PlantArtwork } from '../../art/PlantArtwork'
import { PlantIcon } from '../../art/PlantIcon'
import { isSeedUnlocked } from '../../game/systems/garden'
import { SceneShop } from './SceneShop'
import { isSceneId, type SceneId } from '../../game/config/scenes'
import { sceneArt } from '../scene/sceneArt'
import { potSoilLevel, stageHeight, stageWidth } from '../scene/layout'
import { BalconyArtwork } from '../scene/Balcony'
import { DecorationsShop } from './DecorationsShop'
import {
  HANGING_POT_PRICE,
  HANGING_IDS,
  LARGE_POT_PRICE,
  LARGE_POT_SLOT,
  HYDROPONIC_PRICE,
  HYDROPONIC_SLOT,
  type LampHook,
  type FloorDecoration,
} from '../../game/config/economy'

function ProductCard({
  art,
  name,
  description,
  action,
  tone,
  seed,
  greenhouse,
}: {
  art: ReactNode
  name: string
  description?: string
  action?: ReactNode
  tone: 'flower' | 'leaf' | 'clay'
  seed?: PlantId
  greenhouse?: boolean
}) {
  return (
    <li
      className="market-card"
      data-tone={tone}
      data-seed={seed}
      data-backdrop={greenhouse || seed ? 'greenhouse' : undefined}
    >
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

function PlantDisplay({ id, scene }: { id: PlantId; scene: SceneId }) {
  if (id === 'rosie') return <img src={rosiePlant} alt="" />
  if (id === 'dwarf-orange')
    return <img src={dwarfOrangeArt.mature.src} alt="" />
  if (id === 'lettuce') return <img src={lettuceArt.mature.src} alt="" />
  if (isVine(id))
    return (
      <svg viewBox="-180 -135 360 546">
        <image
          href={sceneArt[scene].hangingPot}
          x="-125"
          y={-250 * potSoilLevel}
          width="250"
          height="250"
        />
        <PlantArtwork plantId={id} stage="mature" x={0} y={0} scale={1} />
      </svg>
    )
  return <PlantIcon id={id} />
}

interface ShopProps {
  now: number
  notice: string
  onChooseScene: (scene: SceneId) => void
  onBuyLamp: (hook: LampHook) => void
  onBuyCurtain: () => void
  onBuyFloorDecoration: (decoration: FloorDecoration) => void
  onSetFloorDecorationPlaced: (
    decoration: FloorDecoration,
    placed: boolean,
  ) => void
  onInstallCurtain: (installed: boolean) => void
  onBuyPot: () => void
  onBuyLargePot: () => void
  onBuyHydroponic: () => void
  onClose: () => void
  onUnlock: (id: PlantId) => void
  onBuy: (id: PlantId) => void
  onSell: (id: PlantId) => void
}

export function Shop({
  now,
  notice,
  onClose,
  onChooseScene,
  onBuyPot,
  onBuyLargePot,
  onBuyHydroponic,
  onBuyLamp,
  onBuyCurtain,
  onBuyFloorDecoration,
  onSetFloorDecorationPlaced,
  onInstallCurtain,
  onBuy,
  onUnlock,
  onSell,
}: ShopProps) {
  const t = useTranslation()
  const [tab, setTab] = useState<'buy' | 'sell'>('buy')
  const [previewSlot, setPreviewSlot] = useState<
    typeof LARGE_POT_SLOT | typeof HYDROPONIC_SLOT | null
  >(null)
  const potPreview = useRef<HTMLLIElement>(null)
  const [category, setCategory] = useState<'seed' | 'pot' | 'decor' | 'scene'>(
    () =>
      isSceneId(new URLSearchParams(window.location.search).get('scene'))
        ? 'scene'
        : 'seed',
  )
  const save = useGameStore((state) => state.save)
  const homeSceneArt = sceneArt[save.scene]
  const potCount = HANGING_IDS.filter(
    (id) => save.pots[id] !== undefined,
  ).length
  const flowers = PLANT_IDS.filter((id) => (save.harvestCounts[id] ?? 0) > 0)
  const specialPots = [
    {
      slot: LARGE_POT_SLOT,
      plantId: 'dwarf-orange',
      tone: 'clay',
      art: largePotArt,
      name: t('Chậu lớn'),
      description: t(
        'Nâng cấp chậu giữa, giữ cây đang trồng và mở hạt cam lùn.',
      ),
      price: LARGE_POT_PRICE,
      owned: save.largePot,
      onBuy: onBuyLargePot,
      buyLabel: t('Mua chậu lớn, {0} vàng', LARGE_POT_PRICE),
      previewLabel: t('Xem thử chậu lớn'),
      caption: t('Chậu giữa với cam lùn đã ra quả'),
      viewBox: '400 655 1120 775',
    },
    {
      slot: HYDROPONIC_SLOT,
      plantId: 'lettuce',
      tone: 'leaf',
      art: tubeArt,
      name: t('Ống thủy canh'),
      description: t('Lắp trên lan can và mở hạt xà lách.'),
      price: HYDROPONIC_PRICE,
      owned: save.pots[HYDROPONIC_SLOT] !== undefined,
      onBuy: onBuyHydroponic,
      buyLabel: t('Mua ống thủy canh, {0} vàng', HYDROPONIC_PRICE),
      previewLabel: t('Xem thử ống thủy canh'),
      caption: t('Ống trên lan can với xà lách đã lớn'),
      viewBox: '325 450 830 510',
    },
  ] as const
  const preview = specialPots.find(({ slot }) => slot === previewSlot)
  useEffect(() => {
    if (previewSlot) potPreview.current?.scrollIntoView({ block: 'nearest' })
  }, [previewSlot])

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
              <img alt="" src={homeSceneArt.floorPot} />
              {t('Kiểu chậu')}
            </button>
            <button
              type="button"
              aria-pressed={category === 'decor'}
              onClick={() => setCategory('decor')}
            >
              <DecorIcon />
              {t('Trang trí')}
            </button>
            <button
              type="button"
              aria-pressed={category === 'scene'}
              onClick={() => setCategory('scene')}
            >
              {t('Cảnh ban công')}
            </button>
          </div>
        )}
        {tab === 'buy' && category === 'scene' ? (
          <SceneShop save={save} now={now} onChoose={onChooseScene} />
        ) : tab === 'buy' && category === 'decor' ? (
          <DecorationsShop
            save={save}
            now={now}
            onBuyLamp={onBuyLamp}
            onBuyCurtain={onBuyCurtain}
            onBuyFloorDecoration={onBuyFloorDecoration}
            onSetFloorDecorationPlaced={onSetFloorDecorationPlaced}
            onInstallCurtain={onInstallCurtain}
          />
        ) : tab === 'buy' && category === 'pot' ? (
          <ul className="market-grid">
            <ProductCard
              greenhouse
              tone="clay"
              art={<img src={homeSceneArt.floorPot} alt="" />}
              name={t('Chậu đặt')}
              description={t('Có sẵn 3 chậu trên ban công.')}
            />
            <ProductCard
              greenhouse
              tone="leaf"
              art={
                <svg viewBox="0 0 100 104">
                  <path
                    d="M50 0 V10 L19 61 M50 10 L81 61"
                    fill="none"
                    stroke="var(--color-garden-ink)"
                    strokeWidth="2.5"
                  />
                  <image
                    href={homeSceneArt.hangingPot}
                    x="14"
                    y="48"
                    width="72"
                    height="72"
                  />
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
            {specialPots.map((pot) => {
              const showing = previewSlot === pot.slot
              return (
                <ProductCard
                  key={pot.slot}
                  greenhouse
                  tone={pot.tone}
                  art={<img src={pot.art} alt="" />}
                  name={pot.name}
                  description={pot.description}
                  action={
                    <div className="market-pot-actions">
                      <button
                        type="button"
                        className="decoration-compare"
                        aria-expanded={showing}
                        aria-controls={
                          showing ? 'special-pot-preview' : undefined
                        }
                        onClick={() =>
                          setPreviewSlot(showing ? null : pot.slot)
                        }
                      >
                        {showing ? t('Đóng xem thử') : pot.previewLabel}
                      </button>
                      {pot.owned ? (
                        <span>{t('Đã sở hữu')}</span>
                      ) : (
                        <button
                          type="button"
                          className="trade-button"
                          aria-label={pot.buyLabel}
                          disabled={save.coins < pot.price}
                          onClick={pot.onBuy}
                        >
                          <CoinIcon />
                          {pot.price}
                        </button>
                      )}
                    </div>
                  }
                />
              )
            })}
            {preview && (
              <li
                ref={potPreview}
                className="market-pot-preview"
                id="special-pot-preview"
              >
                <figure className="decoration-preview">
                  <svg
                    role="img"
                    aria-label={preview.caption}
                    viewBox={preview.viewBox}
                  >
                    <image
                      href={homeSceneArt.day}
                      width={stageWidth}
                      height={stageHeight}
                      preserveAspectRatio="none"
                    />
                    <BalconyArtwork
                      art={homeSceneArt}
                      bench={save.bench === 'installed'}
                      now={now}
                      largePot={
                        save.largePot || preview.slot === LARGE_POT_SLOT
                      }
                      garden={{
                        pots: {
                          ...save.pots,
                          [preview.slot]: {
                            plantId: preview.plantId,
                            plantedAt: now,
                            growthCheckpoint: {
                              at: now,
                              elapsedMs: PLANTS[preview.plantId].matureAfterMs,
                            },
                          },
                        },
                        scene: save.scene,
                        stool: save.stool === 'installed',
                        teaTable: save.teaTable === 'installed',
                      }}
                    />
                  </svg>
                  <figcaption>{preview.caption}</figcaption>
                </figure>
              </li>
            )}
          </ul>
        ) : tab === 'buy' ? (
          <ul className="market-grid">
            {PLANT_IDS.map((id) => {
              const plant = PLANTS[id]
              const name = t(plant.name)
              const unlocked = isSeedUnlocked(save, id)
              const needsPot =
                (isVine(id) || needsLargePot(id) || needsHydroponics(id)) &&
                !unlocked
              const price = unlocked ? plant.seedPrice : plant.unlockPrice
              let description
              if (isVine(id)) {
                description = needsPot
                  ? t('Mua chậu treo để mở hạt giống.')
                  : t('Gieo ở chậu treo. Dây rũ xuống khi trưởng thành.')
              } else if (needsLargePot(id)) {
                description = needsPot
                  ? t('Mua chậu lớn để mở hạt cam lùn.')
                  : t('Gieo trong chậu lớn. Thu hoạch khi cây ra quả.')
              } else if (needsHydroponics(id)) {
                description = needsPot
                  ? t('Mua ống thủy canh để mở hạt xà lách.')
                  : t('Gieo và thu hoạch trong ống thủy canh.')
              } else if (!unlocked) {
                description = t(
                  'Mở một lần. Sau đó mua hạt với giá {0} vàng.',
                  plant.seedPrice,
                )
              } else if (id === 'rosie') {
                description = t('Hoa cúc vàng nhỏ xinh, dễ trồng.')
              }
              return (
                <ProductCard
                  key={id}
                  seed={id}
                  tone={id === 'rosie' ? 'flower' : 'leaf'}
                  art={<PlantDisplay id={id} scene={save.scene} />}
                  name={unlocked || needsPot ? t('Hạt {0}', name) : name}
                  description={description}
                  action={
                    needsPot ? (
                      <span>{t('Đang khóa')}</span>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="trade-button"
                          aria-label={
                            unlocked
                              ? t('Mua hạt {0}', name)
                              : t('Mở khóa {0}, {1} vàng', name, price)
                          }
                          disabled={save.coins < price}
                          onClick={() => (unlocked ? onBuy(id) : onUnlock(id))}
                        >
                          {!unlocked && t('Mở khóa')}
                          <CoinIcon />
                          {price}
                        </button>
                        {!unlocked && save.coins < price && (
                          <p className="market-shortfall">
                            {t('Cần thêm {0} vàng', price - save.coins)}
                          </p>
                        )}
                      </>
                    )
                  }
                />
              )
            })}
          </ul>
        ) : flowers.length === 0 ? (
          <div className="market-empty">
            <img src={rosieFlower} alt="" />
            <h3>{t('Chưa có gì để bán.')}</h3>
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
                art={
                  id === 'dwarf-orange' || id === 'lettuce' ? (
                    <PlantIcon id={id} />
                  ) : (
                    <PlantDisplay id={id} scene={save.scene} />
                  )
                }
                name={t(harvestName(id))}
                description={t('Trong túi') + ' · ' + save.harvestCounts[id]}
                action={
                  <button
                    type="button"
                    className="trade-button"
                    aria-label={t('Bán {0}', t(harvestName(id)))}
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
