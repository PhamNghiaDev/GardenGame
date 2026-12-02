import { useEffect, useId, useRef, useState } from 'react'
import catSitting from '../../art/assets/pets/tabby-sitting.webp'
import catLoaf from '../../art/assets/pets/tabby-loaf.webp'
import catSleeping from '../../art/assets/pets/tabby-sleeping.webp'
import catWaking from '../../art/assets/pets/tabby-waking.webp'
import catStretching from '../../art/assets/pets/tabby-stretching.webp'
import catYawning from '../../art/assets/pets/tabby-yawning.webp'
import catPawRaised from '../../art/assets/pets/tabby-paw-raised.webp'
import catPawLick from '../../art/assets/pets/tabby-paw-lick.webp'
import catFaceWipeLow from '../../art/assets/pets/tabby-face-wipe-low.webp'
import catFaceWipeHigh from '../../art/assets/pets/tabby-face-wipe-high.webp'
import catBellyRoll from '../../art/assets/pets/tabby-belly-roll.webp'
import catBellyUp from '../../art/assets/pets/tabby-belly-up.webp'
import catBellyRub from '../../art/assets/pets/tabby-belly-rub.webp'
import catCrouch from '../../art/assets/pets/tabby-crouch.webp'
import catJumpUp from '../../art/assets/pets/tabby-jump-up.webp'
import catJumpDown from '../../art/assets/pets/tabby-jump-down.webp'
import catRun1 from '../../art/assets/pets/tabby-run-1.webp'
import catRun2 from '../../art/assets/pets/tabby-run-2.webp'
import catPawing from '../../art/assets/pets/tabby-pawing.webp'
import catSniff1 from '../../art/assets/pets/tabby-sniff-1.webp'
import catSniff2 from '../../art/assets/pets/tabby-sniff-2.webp'
import catYarnPush from '../../art/assets/pets/tabby-yarn-push.webp'
import catWalk1 from '../../art/assets/pets/tabby-walk-1.webp'
import catWalk2 from '../../art/assets/pets/tabby-walk-2.webp'
import catWalk3 from '../../art/assets/pets/tabby-walk-3.webp'
import catWalk4 from '../../art/assets/pets/tabby-walk-4.webp'
import catPet from '../../art/assets/pets/tabby-pet.webp'
import catFeed from '../../art/assets/pets/tabby-feed.webp'
import { YarnBallArtwork } from '../../art/YarnBallArtwork'
import { CAT_IDLE_CHECK_MS } from '../../game/config/pets'
import type { CatPrey } from '../../game/systems/catChase'
import { getCatFrame } from '../../game/systems/pets'
import type { GameSave } from '../../game/types'
import { useUiStore } from '../../store/uiStore'
import { useTranslation } from '../i18n'
import { CatBondStatus } from './CatBondStatus'
import { GardenInsect } from './GardenInsect'
import { stageHeight, stageWidth } from './layout'

const walkSprites = [catWalk1, catWalk2, catWalk3, catWalk4]
const runSprites = [catRun1, catRun2]
const sniffSprites = [catSniff1, catSniff2]
const sprites = {
  sitting: catSitting,
  loaf: catLoaf,
  sleeping: catSleeping,
  waking: catWaking,
  stretching: catStretching,
  yawning: catYawning,
  'paw-raised': catPawRaised,
  'paw-lick': catPawLick,
  'face-wipe-low': catFaceWipeLow,
  'face-wipe-high': catFaceWipeHigh,
  'belly-roll': catBellyRoll,
  'belly-up': catBellyUp,
  'belly-rub': catBellyRub,
  crouch: catCrouch,
  'jump-up': catJumpUp,
  'jump-down': catJumpDown,
  pawing: catPawing,
  'yarn-push': catYarnPush,
  pet: catPet,
  feed: catFeed,
}
const allSprites = [
  ...Object.values(sprites),
  ...walkSprites,
  ...runSprites,
  ...sniffSprites,
]

export function BalconyCat({
  sceneWindow,
  stoolInstalled,
  benchInstalled,
  toolActive,
  prey,
  pots,
  yarnInstalled,
  yarnCanPlay,
}: {
  sceneWindow: Window
  stoolInstalled: boolean
  benchInstalled: boolean
  toolActive: boolean
  prey: CatPrey | null | undefined
  pots: GameSave['pots']
  yarnInstalled: boolean
  yarnCanPlay: boolean
}) {
  const t = useTranslation()
  const menuId = useId()
  const overlay = useRef<HTMLDivElement>(null)
  const target = useRef<HTMLButtonElement>(null)
  const routine = useUiStore((state) => state.catRoutine)
  const interact = useUiStore((state) => state.interactWithCat)
  const [frame, setFrame] = useState(() =>
    getCatFrame(
      routine,
      Date.now(),
      sceneWindow.matchMedia('(prefers-reduced-motion: reduce)').matches,
    ),
  )

  useEffect(() => {
    const document = sceneWindow.document
    const motion = sceneWindow.matchMedia('(prefers-reduced-motion: reduce)')
    let timer: number

    function refresh() {
      sceneWindow.clearTimeout(timer)
      if (document.hidden) return

      const now = Date.now()
      const activitiesEnabled = !motion.matches && !toolActive
      const chasePrey = activitiesEnabled ? prey : null
      const canPlayYarn = activitiesEnabled && yarnInstalled && yarnCanPlay
      const current = useUiStore
        .getState()
        .trackCatActivities(
          now,
          chasePrey,
          activitiesEnabled ? pots : undefined,
          canPlayYarn,
          { stool: stoolInstalled, bench: benchInstalled },
          motion.matches,
        )
      const frame = getCatFrame(current, now, motion.matches)
      setFrame(frame)
      if (frame.nextMs !== null) {
        const next =
          (chasePrey || canPlayYarn) &&
          frame.pose === 'sitting' &&
          !frame.chasing &&
          !frame.playingYarn
            ? Math.min(frame.nextMs, CAT_IDLE_CHECK_MS)
            : frame.nextMs
        timer = sceneWindow.setTimeout(refresh, next)
      }
    }

    refresh()
    document.addEventListener('visibilitychange', refresh)
    motion.addEventListener('change', refresh)
    return () => {
      sceneWindow.clearTimeout(timer)
      document.removeEventListener('visibilitychange', refresh)
      motion.removeEventListener('change', refresh)
    }
  }, [
    routine,
    sceneWindow,
    stoolInstalled,
    benchInstalled,
    prey,
    pots,
    toolActive,
    yarnInstalled,
    yarnCanPlay,
  ])

  useEffect(() => {
    if (!frame.menuOpen) return
    const document = sceneWindow.document
    function onPointerDown(event: PointerEvent) {
      if (!overlay.current?.contains(event.target as Node))
        interact(Date.now(), 'close')
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return
      interact(Date.now(), 'close')
      target.current?.focus()
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [frame.menuOpen, interact, sceneWindow])

  const sprite =
    frame.pose === 'walking'
      ? (walkSprites[frame.walkFrame] ?? catWalk1)
      : frame.pose === 'running'
        ? (runSprites[frame.runFrame] ?? catRun1)
        : frame.pose === 'sniffing'
          ? (sniffSprites[frame.sniffFrame] ?? catSniff1)
          : sprites[frame.pose]
  const targetInsect = frame.prey
  const status =
    frame.pose === 'pet'
      ? t('Mèo lim dim khi được xoa đầu.')
      : frame.pose === 'feed'
        ? t('Mèo đang ăn.')
        : frame.pose === 'belly-rub'
          ? t('Mèo lim dim thích thú.')
          : ''
  const labelPosition = frame.onSeat
    ? {
        bottom: `calc(${frame.bottom}% + clamp(3rem, 10cqw, 6rem))`,
        ...(frame.onSeat === 'bench' && {
          left: `clamp(8.75rem, ${frame.x}%, calc(100% - 8.75rem))`,
        }),
      }
    : frame.canRubBelly || frame.pose === 'belly-rub'
      ? { left: `clamp(8.75rem, ${frame.x}%, calc(100% - 8.75rem))` }
      : undefined

  return (
    <div
      className="cat-overlay"
      ref={overlay}
      data-cat-pose={frame.pose}
      data-cat-on-seat={frame.onSeat}
      data-cat-airborne={frame.airborne || undefined}
      data-cat-chase={frame.chasing || undefined}
      data-cat-flower={frame.flowerSlot}
      data-cat-yarn-play={frame.playingYarn || undefined}
    >
      {yarnInstalled && (
        <svg
          aria-hidden="true"
          className="cat-yarn-layer"
          viewBox={`0 0 ${stageWidth} ${stageHeight}`}
        >
          <YarnBallArtwork {...frame.yarnBall} />
        </svg>
      )}
      {targetInsect && (
        <svg
          aria-hidden="true"
          className="cat-prey-layer"
          data-cat-prey={targetInsect.kind}
          viewBox={`0 0 ${stageWidth} ${stageHeight}`}
        >
          <g
            opacity={targetInsect.opacity}
            transform={`translate(${(targetInsect.x * stageWidth) / 100} ${(targetInsect.y * stageHeight) / 100}) scale(${targetInsect.kind === 'butterfly' ? 1.18 : 1.45})`}
          >
            <GardenInsect kind={targetInsect.kind} />
          </g>
        </svg>
      )}
      <button
        ref={target}
        type="button"
        className="cat-target"
        style={{ left: `${frame.x}%`, bottom: `${frame.bottom}%` }}
        data-cat-facing={frame.facing}
        aria-label={t('Tương tác với mèo')}
        title={t('Tương tác với mèo')}
        aria-controls={frame.menuOpen ? menuId : undefined}
        aria-expanded={frame.menuOpen}
        disabled={
          toolActive ||
          frame.airborne ||
          frame.chasing ||
          frame.playingYarn ||
          !!routine.seatExit
        }
        onClick={() => interact(Date.now(), frame.menuOpen ? 'close' : 'open')}
      >
        <span className="cat-shadow" aria-hidden="true" />
        {allSprites.map((src) => (
          <img
            key={src}
            src={src}
            alt=""
            className="cat-sprite"
            hidden={src !== sprite}
            draggable={false}
          />
        ))}
        {frame.pose === 'pet' && (
          <span className="cat-heart" aria-hidden="true">
            ♥
          </span>
        )}
        {frame.pose === 'belly-rub' && (
          <span className="cat-belly-hearts" aria-hidden="true">
            <span>♥</span>
            <span>♥</span>
          </span>
        )}
        {frame.pose === 'sniffing' && (
          <span className="cat-scent" aria-hidden="true" />
        )}
      </button>
      <span className="cat-reaction" role="status" style={labelPosition}>
        {status}
      </span>
      {frame.menuOpen && (
        <div
          id={menuId}
          className="cat-actions"
          style={labelPosition}
          role="group"
          aria-label={t('Tương tác với mèo')}
        >
          <CatBondStatus />
          {frame.canRubBelly && (
            <button
              type="button"
              className="cat-belly-action"
              onClick={(event) => {
                interact(Date.now(), 'belly-rub')
                if (event.detail === 0) target.current?.focus()
              }}
            >
              {t('Xoa bụng')}
            </button>
          )}
          <button
            type="button"
            onClick={(event) => {
              interact(Date.now(), 'pet')
              if (event.detail === 0) target.current?.focus()
            }}
          >
            {t('Xoa đầu')}
          </button>
          <button
            type="button"
            onClick={(event) => {
              interact(Date.now(), 'feed')
              if (event.detail === 0) target.current?.focus()
            }}
          >
            {t('Cho ăn')}
          </button>
          <button
            type="button"
            className="cat-close"
            aria-label={t('Đóng tương tác với mèo')}
            onClick={() => {
              interact(Date.now(), 'close')
              target.current?.focus()
            }}
          >
            ×
          </button>
        </div>
      )}
    </div>
  )
}
