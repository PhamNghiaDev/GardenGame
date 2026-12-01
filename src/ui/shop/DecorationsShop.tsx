import { useState } from 'react'
import { CoinIcon } from '../../art/GardenIcons'
import { HangingLantern, hookX } from '../../art/HangingLantern'
import { Lantern } from '../../art/Lantern'
import {
  CURTAIN_PRICE,
  LAMP_HOOKS,
  LAMP_PRICE,
  type LampHook,
} from '../../game/config/economy'
import { curtainStyle } from '../../game/systems/gardenPreview'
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

interface DecorationsShopProps {
  save: Pick<GameSave, 'coins' | 'pots' | 'lamps' | 'curtain' | 'scene'>
  now: number
  onBuyLamp: (hook: LampHook) => void
  onBuyCurtain: () => void
  onInstallCurtain: (installed: boolean) => void
}

export function DecorationsShop({
  save,
  now,
  onBuyLamp,
  onBuyCurtain,
  onInstallCurtain,
}: DecorationsShopProps) {
  const t = useTranslation()
  const homeSceneArt = sceneArt[save.scene]
  const [item, setItem] = useState<'curtain' | 'lamp'>('curtain')
  const [hook, setHook] = useState<LampHook | null>(null)
  const [previewCurtain, setPreviewCurtain] = useState<boolean | null>(null)
  const isCurtain = item === 'curtain'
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
          aria-pressed={!isCurtain}
          onClick={() => setItem('lamp')}
        >
          <span className="decoration-thumbnail" aria-hidden="true">
            <Lantern src={homeSceneArt.lamp} lit={false} />
          </span>
          <span>{t('Đèn treo')}</span>
        </button>
      </div>

      <figure className="decoration-preview">
        <svg
          viewBox={isCurtain ? '44 74 934 394' : '0 36 1920 810'}
          role="img"
          aria-label={
            isCurtain
              ? t('Xem trước rèm ở cửa sổ trái')
              : t('Xem trước vị trí đèn trên ban công')
          }
        >
          <image
            href={isCurtain ? homeSceneArt.day : homeSceneArt.night}
            width={stageWidth}
            height={stageHeight}
            preserveAspectRatio="none"
          />
          <BalconyArtwork
            art={homeSceneArt}
            garden={{
              pots: save.pots,
              curtain: showCurtain ? curtainStyle : undefined,
            }}
            now={now}
          />
          {LAMP_HOOKS.map((id) => {
            if (save.lamps.includes(id) || (!isCurtain && hook === id)) {
              return (
                <HangingLantern
                  key={id}
                  src={homeSceneArt.lamp}
                  hook={id}
                  lit={!isCurtain}
                />
              )
            }
            if (isCurtain) return null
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
