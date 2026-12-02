import { useState } from 'react'
import { CoinIcon } from '../../art/GardenIcons'
import { HangingLantern } from '../../art/HangingLantern'
import {
  isSceneId,
  SCENE_IDS,
  SCENES,
  type SceneId,
} from '../../game/config/scenes'
import { curtainStyle } from '../../game/systems/gardenPreview'
import type { GameSave } from '../../game/types'
import { useTranslation } from '../i18n'
import { BalconyArtwork } from '../scene/Balcony'
import { stageHeight, stageWidth } from '../scene/layout'
import { sceneArt } from '../scene/sceneArt'

export function SceneShop({
  save,
  now,
  onChoose,
}: {
  save: GameSave
  now: number
  onChoose: (scene: SceneId) => void
}) {
  const t = useTranslation()
  const [preview, setPreview] = useState<SceneId>(() => {
    const requested = new URLSearchParams(window.location.search).get('scene')
    return isSceneId(requested) ? requested : save.scene
  })
  const [night, setNight] = useState(false)
  const art = sceneArt[preview]
  const price = SCENES[preview].price
  const owned = save.ownedScenes.includes(preview)
  const active = preview === save.scene

  return (
    <section className="scene-shop" aria-label={t('Cảnh ban công')}>
      <figure className="scene-postcard">
        <svg
          role="img"
          aria-label={t('Xem thử {0}', t(SCENES[preview].name))}
          viewBox={`0 0 ${stageWidth} ${stageHeight}`}
        >
          <image
            href={night ? art.night : art.day}
            width={stageWidth}
            height={stageHeight}
            preserveAspectRatio="none"
          />
          <BalconyArtwork
            largePot={save.largePot}
            bench={save.bench === 'installed'}
            art={art}
            now={now}
            garden={{
              pots: save.pots,
              scene: preview,
              stool: save.stool === 'installed',
              teaTable: save.teaTable === 'installed',
              curtain: save.curtain === 'installed' ? curtainStyle : undefined,
            }}
          />
          {save.lamps.map((hook) => (
            <HangingLantern key={hook} hook={hook} src={art.lamp} lit={night} />
          ))}
        </svg>
        <figcaption>
          <strong>{t(SCENES[preview].name)}</strong>
          <button
            type="button"
            className="decoration-compare"
            aria-pressed={night}
            onClick={() => setNight(!night)}
          >
            {t('Xem ban đêm')}
          </button>
        </figcaption>
      </figure>
      <div
        className="scene-choices"
        role="group"
        aria-label={t('Chọn cảnh để xem thử')}
      >
        {SCENE_IDS.map((id) => (
          <button
            key={id}
            type="button"
            aria-label={t('Xem thử {0}', t(SCENES[id].name))}
            aria-pressed={preview === id}
            onClick={() => setPreview(id)}
          >
            <img src={sceneArt[id].day} alt="" />
            <strong>{t(SCENES[id].name)}</strong>
            <small>
              {id === save.scene
                ? t('Đang dùng')
                : save.ownedScenes.includes(id)
                  ? t('Đã sở hữu')
                  : t('{0} vàng', SCENES[id].price)}
            </small>
          </button>
        ))}
      </div>
      <div className="decoration-purchase">
        <p className="decoration-summary">
          {owned
            ? t('Đổi miễn phí giữa các cảnh đã mua.')
            : save.coins < price
              ? t('Cần thêm {0} vàng', price - save.coins)
              : t('Mua một lần và dùng ngay.')}
        </p>
        <button
          type="button"
          className="trade-button"
          disabled={active || (!owned && save.coins < price)}
          onClick={() => onChoose(preview)}
        >
          {active ? (
            t('Đang dùng')
          ) : owned ? (
            t('Dùng cảnh này')
          ) : (
            <>
              {t('Mua và dùng')} <CoinIcon />
              {price}
            </>
          )}
        </button>
      </div>
    </section>
  )
}
