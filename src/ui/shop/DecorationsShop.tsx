import { useState } from 'react'
import { CoinIcon } from '../../art/GardenIcons'
import { HangingLantern, hookX } from '../../art/HangingLantern'
import { Lantern } from '../../art/Lantern'
import { StoolArtwork } from '../../art/StoolArtwork'
import { TeaTableArtwork } from '../../art/TeaTableArtwork'
import { YarnBallArtwork } from '../../art/YarnBallArtwork'
import yarnThumbnail from '../../art/assets/pets/yarn-ball.webp'
import benchThumbnail from '../../art/assets/furniture/cream-bench.webp'
import {
  CURTAIN_PRICE,
  LAMP_HOOKS,
  LAMP_PRICE,
  FLOOR_DECOR_PRICES,
  type FloorDecoration,
  type LampHook,
} from '../../game/config/economy'
import { curtainStyle } from '../../game/systems/gardenPreview'
import { canPlaceBench } from '../../game/systems/garden'
import type { GameSave } from '../../game/types'
import { useTranslation } from '../i18n'
import { BalconyArtwork } from '../scene/Balcony'
import { sceneArt } from '../scene/sceneArt'
import { stageHeight, stageWidth } from '../scene/layout'

const hookLabels = {
  left: 'Móc trái',
  center: 'Móc giữa',
  right: 'Móc phải',
} as const

const floorDecorDetails = {
  stool: {
    name: 'Ghế đẩu gỗ',
    location: 'Góc sàn bên phải',
    previewLabel: 'Xem trước ghế cạnh chậu bên phải',
    toggleLabel: 'Hiện ghế xem trước',
    buyLabel: 'Mua và đặt ghế',
    placeLabel: 'Đặt ghế',
    storeLabel: 'Cất ghế',
    viewBox: '865 980 1055 460',
  },
  teaTable: {
    name: 'Bàn trà gỗ',
    location: 'Góc sàn bên trái',
    previewLabel: 'Xem trước bàn cạnh chậu bên trái',
    toggleLabel: 'Hiện bàn xem trước',
    buyLabel: 'Mua và đặt bàn',
    placeLabel: 'Đặt bàn',
    storeLabel: 'Cất bàn',
    viewBox: '0 980 1055 460',
  },
  bench: {
    name: 'Băng ghế gỗ',
    location: 'Vị trí chậu trái',
    previewLabel: 'Xem trước băng ghế đệm kem ở vị trí chậu trái',
    toggleLabel: 'Hiện băng ghế xem trước',
    buyLabel: 'Mua và đặt băng ghế',
    placeLabel: 'Đặt băng ghế',
    storeLabel: 'Cất băng ghế',
    viewBox: '0 1020 910 400',
  },
  yarnBall: {
    name: 'Cuộn len',
    location: 'Sàn ban công',
    previewLabel: 'Xem trước cuộn len trên sàn',
    toggleLabel: 'Hiện cuộn len xem trước',
    buyLabel: 'Mua và đặt cuộn len',
    placeLabel: 'Đặt cuộn len',
    storeLabel: 'Cất cuộn len',
    viewBox: '710 1080 700 360',
  },
} as const satisfies Record<FloorDecoration, Record<string, string>>
const floorDecorations = Object.keys(floorDecorDetails) as FloorDecoration[]

interface DecorationsShopProps {
  save: Pick<
    GameSave,
    | 'coins'
    | 'pots'
    | 'lamps'
    | 'curtain'
    | 'stool'
    | 'teaTable'
    | 'bench'
    | 'giftTransfer'
    | 'largePot'
    | 'yarnBall'
    | 'scene'
  >
  now: number
  onBuyLamp: (hook: LampHook) => void
  onBuyCurtain: () => void
  onInstallCurtain: (installed: boolean) => void
  onBuyFloorDecoration: (decoration: FloorDecoration) => void
  onSetFloorDecorationPlaced: (
    decoration: FloorDecoration,
    placed: boolean,
  ) => void
}

export function DecorationsShop({
  save,
  now,
  onBuyLamp,
  onBuyCurtain,
  onInstallCurtain,
  onBuyFloorDecoration,
  onSetFloorDecorationPlaced,
}: DecorationsShopProps) {
  const t = useTranslation()
  const homeSceneArt = sceneArt[save.scene]
  const [item, setItem] = useState<'curtain' | 'lamp' | FloorDecoration>(
    'curtain',
  )
  const [hook, setHook] = useState<LampHook | null>(null)
  const [previewCurtain, setPreviewCurtain] = useState<boolean | null>(null)
  const [previewFloor, setPreviewFloor] = useState<
    Partial<Record<FloorDecoration, boolean>>
  >({})
  const isCurtain = item === 'curtain'
  const isLamp = item === 'lamp'
  const floorItem = isCurtain || isLamp ? null : item
  const floorDetails = floorItem && floorDecorDetails[floorItem]
  const floorOwned = floorItem !== null && save[floorItem] !== 'not-owned'
  const floorPlaced = floorItem !== null && save[floorItem] === 'installed'
  const floorPrice = floorItem ? FLOOR_DECOR_PRICES[floorItem] : 0
  const benchBlocked = floorItem === 'bench' && !canPlaceBench(save)
  const showFloor =
    floorItem !== null &&
    (previewFloor[floorItem] ?? save[floorItem] !== 'stored')
  const installed = save.curtain === 'installed'
  const owned = save.curtain !== 'not-owned'
  const showCurtain = isCurtain
    ? (previewCurtain ?? save.curtain !== 'stored')
    : installed
  const allLampsPlaced = save.lamps.length === LAMP_HOOKS.length

  return (
    <section className="decoration-shop" aria-label={t('Trang trí')}>
      <div
        className="decoration-choices"
        role="group"
        aria-label={t('Chọn đồ trang trí')}
      >
        <button
          type="button"
          aria-pressed={isCurtain}
          onClick={() => setItem('curtain')}
        >
          <span className="decoration-thumbnail" aria-hidden="true">
            <img src={homeSceneArt.curtain} alt="" />
          </span>
          <span>{t('Rèm cửa')}</span>
        </button>
        <button
          type="button"
          aria-pressed={isLamp}
          onClick={() => setItem('lamp')}
        >
          <span className="decoration-thumbnail" aria-hidden="true">
            <Lantern src={homeSceneArt.lamp} lit={false} />
          </span>
          <span>{t('Đèn treo')}</span>
        </button>
        {floorDecorations.map((id) => (
          <button
            key={id}
            type="button"
            data-decoration={id}
            aria-pressed={item === id}
            onClick={() => setItem(id)}
          >
            <span className="decoration-thumbnail" aria-hidden="true">
              {id === 'stool' ? (
                <StoolArtwork scene={save.scene} />
              ) : id === 'teaTable' ? (
                <TeaTableArtwork />
              ) : (
                <img
                  src={id === 'bench' ? benchThumbnail : yarnThumbnail}
                  alt=""
                />
              )}
            </span>
            <span>{t(floorDecorDetails[id].name)}</span>
          </button>
        ))}
      </div>

      <figure className="decoration-preview">
        <svg
          viewBox={
            floorDetails
              ? floorDetails.viewBox
              : isCurtain
                ? '44 74 934 394'
                : '0 36 1920 810'
          }
          role="img"
          aria-label={
            floorDetails
              ? t(floorDetails.previewLabel)
              : isCurtain
                ? t('Xem trước rèm ở cửa sổ trái')
                : t('Xem trước vị trí đèn trên ban công')
          }
        >
          <image
            href={isLamp ? homeSceneArt.night : homeSceneArt.day}
            width={stageWidth}
            height={stageHeight}
            preserveAspectRatio="none"
          />
          <BalconyArtwork
            largePot={save.largePot}
            bench={
              floorItem === 'bench' ? showFloor : save.bench === 'installed'
            }
            art={homeSceneArt}
            garden={{
              pots: save.pots,
              scene: save.scene,
              stool:
                floorItem === 'stool' ? showFloor : save.stool === 'installed',
              teaTable:
                floorItem === 'teaTable'
                  ? showFloor
                  : save.teaTable === 'installed',
              curtain: showCurtain ? curtainStyle : undefined,
            }}
            now={now}
          />
          {floorItem === 'yarnBall' && showFloor && <YarnBallArtwork />}
          {LAMP_HOOKS.map((id) => {
            if (save.lamps.includes(id) || (isLamp && hook === id)) {
              return (
                <HangingLantern
                  key={id}
                  src={homeSceneArt.lamp}
                  hook={id}
                  lit={isLamp}
                />
              )
            }
            if (!isLamp) return null
            return (
              <path
                key={id}
                d={`M${hookX[id]} 36v322q0 22 15 12`}
                fill="none"
                stroke="var(--color-garden-ink)"
                strokeWidth="6"
                strokeLinecap="round"
              />
            )
          })}
        </svg>
        {isCurtain && (
          <figcaption>
            <span>{t('Cửa sổ trái')}</span>
            <button
              type="button"
              className="decoration-compare"
              aria-pressed={showCurtain}
              onClick={() => setPreviewCurtain(!showCurtain)}
            >
              {t('Hiện rèm xem trước')}
            </button>
          </figcaption>
        )}
        {floorItem && floorDetails && (
          <figcaption>
            <span>{t(floorDetails.location)}</span>
            <button
              type="button"
              className="decoration-compare"
              aria-pressed={showFloor}
              onClick={() =>
                setPreviewFloor({ ...previewFloor, [floorItem]: !showFloor })
              }
            >
              {t(floorDetails.toggleLabel)}
            </button>
          </figcaption>
        )}
      </figure>

      {isCurtain ? (
        <div className="decoration-purchase">
          <div className="decoration-summary">
            {owned && (
              <span className="decoration-owned">
                {installed ? t('Đang lắp') : t('Đã cất')}
              </span>
            )}
            <p>
              {owned
                ? t('Bạn có thể lắp hoặc tháo rèm miễn phí.')
                : t('Mua một lần, lắp hoặc tháo tùy thích.')}
            </p>
            {!owned && save.coins < CURTAIN_PRICE && (
              <strong>{t('Chưa đủ vàng.')}</strong>
            )}
          </div>
          {owned ? (
            <button
              type="button"
              className="trade-button"
              onClick={() => {
                onInstallCurtain(!installed)
                setPreviewCurtain(null)
              }}
            >
              {installed ? t('Tháo rèm') : t('Lắp rèm')}
            </button>
          ) : (
            <button
              type="button"
              className="trade-button"
              disabled={save.coins < CURTAIN_PRICE}
              onClick={() => {
                onBuyCurtain()
                setPreviewCurtain(null)
              }}
            >
              {t('Mua và lắp rèm')} <CoinIcon /> {CURTAIN_PRICE}
            </button>
          )}
        </div>
      ) : floorItem && floorDetails ? (
        <div className="decoration-purchase">
          <div className="decoration-summary">
            {floorOwned && (
              <span className="decoration-owned">
                {floorPlaced ? t('Đang đặt') : t('Đã cất')}
              </span>
            )}
            <p>
              {!floorOwned && save.coins < floorPrice
                ? t('Cần thêm {0} vàng', floorPrice - save.coins)
                : floorItem === 'yarnBall'
                  ? t('Đặt trên sàn để mèo thỉnh thoảng vờn len.')
                  : floorItem === 'bench'
                    ? t('Mua một lần. Cất ghế để dùng lại chậu trái.')
                    : t('Mua một lần, đặt hoặc cất miễn phí.')}
            </p>
            {benchBlocked && (
              <p>{t('Chỉ đặt băng ghế khi chậu trái trống và sẵn sàng.')}</p>
            )}
          </div>
          <button
            type="button"
            className="trade-button"
            disabled={
              floorOwned
                ? !floorPlaced && benchBlocked
                : save.coins < floorPrice
            }
            onClick={() => {
              if (floorOwned)
                onSetFloorDecorationPlaced(floorItem, !floorPlaced)
              else onBuyFloorDecoration(floorItem)
              setPreviewFloor({ ...previewFloor, [floorItem]: undefined })
            }}
          >
            {floorOwned ? (
              floorPlaced ? (
                t(floorDetails.storeLabel)
              ) : (
                t(floorDetails.placeLabel)
              )
            ) : (
              <>
                {benchBlocked ? t('Mua để cất') : t(floorDetails.buyLabel)}{' '}
                <CoinIcon /> {floorPrice}
              </>
            )}
          </button>
        </div>
      ) : (
        <>
          <div
            className="lamp-hooks"
            role="group"
            aria-label={t('Chọn móc treo')}
          >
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
          <div className="decoration-purchase">
            <p className="decoration-summary">
              {allLampsPlaced
                ? t('Đã treo đủ ba đèn.')
                : save.coins < LAMP_PRICE
                  ? t('Chưa đủ vàng.')
                  : t('Chọn móc treo')}
            </p>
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
              {t('Mua và treo đèn')} <CoinIcon /> {LAMP_PRICE}
            </button>
          </div>
        </>
      )}
    </section>
  )
}
