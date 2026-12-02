import { translator, useTranslation, type Translate } from './ui/i18n'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { playGardenEffect, startGardenMusic } from './audio/gardenAudio'
import { openCompactWindow } from './platform/pip'
import { WATER_BONUS_PERCENT } from './game/config/growth'
import { harvestName, hasMatureFlowers, PLANTS } from './game/config/plants'
import type { PlantId } from './game/config/plants'
import {
  canClaimStarterSeed,
  isPotBlockedByBench,
  seedsForPot,
  starterSowSlot,
  type GardenResult,
} from './game/systems/garden'
import { getTimeUntilMature } from './game/systems/growth'
import { SCENES } from './game/config/scenes'
import { curtainStyle } from './game/systems/gardenPreview'
import type { PlantedPot, PotId, Tool } from './game/types'
import type { FriendEntry } from './multiplayer/friendsApi'
import { useGameStore } from './store/gameStore'
import { startGardenPreviewSync } from './store/gardenPreviewSync'
import { SAVE_KEY } from './store/save'
import { useUiStore } from './store/uiStore'
import { GardenDialog } from './ui/GardenDialog'
import { MailboxDialog } from './ui/friends/MailboxDialog'
import { CompactFriendsDialog } from './ui/friends/CompactFriendsDialog'
import { FriendGardenView } from './ui/friends/FriendGardenView'
import { Hud } from './ui/hud/Hud'
import { Inventory } from './ui/inventory/Inventory'
import { Balcony } from './ui/scene/Balcony'
import { PotControls } from './ui/scene/PotControls'
import { HeldTool, PotFeedback } from './ui/scene/ToolEffects'
import type { PotEffect } from './ui/scene/ToolEffects'
import { useGrowthTime } from './ui/scene/useGrowthTime'
import { SettingsDialog } from './ui/SettingsDialog'
import { Shop } from './ui/shop/Shop'

type SettledResult = Exclude<GardenResult, { kind: 'confirm-uproot' }>
type Panel = 'shop' | 'inventory' | 'settings' | 'mailbox'

function growthEstimate(pot: PlantedPot, now: number, t: Translate) {
  const seconds = Math.ceil(getTimeUntilMature(pot, now) / 1_000)
  const flowers = hasMatureFlowers(pot.plantId)
  if (seconds <= 5)
    return flowers ? t('Sắp nở rồi.') : t('Sắp trưởng thành rồi.')
  return flowers
    ? t('Còn khoảng {0} giây nữa hoa nở.', seconds)
    : t('Còn khoảng {0} giây nữa cây trưởng thành.', seconds)
}

function resultMessage(
  result: SettledResult,
  tool: Tool | null,
  t: Translate,
): string {
  if (result.kind === 'bought-lamp') return t('Đã treo đèn.')
  if (result.kind === 'bought-pot') return t('Đã mở chậu treo trên ban công.')
  if (result.kind === 'bought-large-pot')
    return t('Đã nâng chậu giữa thành chậu lớn.')
  if (result.kind === 'bought-hydroponic')
    return t('Đã lắp ống thủy canh trên lan can.')
  if (result.kind === 'bought-curtain') return t('Đã mua và lắp rèm.')
  if (result.kind === 'installed-curtain') return t('Đã lắp rèm.')
  if (result.kind === 'stored-curtain') return t('Đã tháo và cất rèm.')
  if ('decoration' in result) {
    if (result.decoration === 'bench') {
      const messages = {
        'bought-floor-decor': 'Đã mua và đặt băng ghế.',
        'placed-floor-decor': 'Đã đặt băng ghế.',
        'stored-floor-decor': 'Đã cất băng ghế. Chậu trái đã trở lại.',
        'floor-decor-owned': 'Bạn đã sở hữu băng ghế này.',
        'floor-decor-not-owned': 'Bạn chưa sở hữu băng ghế này.',
      } as const
      if (
        result.kind === 'bought-floor-decor' &&
        result.save.bench === 'stored'
      )
        return t('Đã mua và cất băng ghế.')
      return t(messages[result.kind])
    }
    if (result.decoration === 'yarnBall') {
      const messages = {
        'bought-floor-decor': 'Đã mua và đặt cuộn len.',
        'placed-floor-decor': 'Đã đặt cuộn len.',
        'stored-floor-decor': 'Đã cất cuộn len.',
        'floor-decor-owned': 'Bạn đã sở hữu cuộn len này.',
        'floor-decor-not-owned': 'Bạn chưa sở hữu cuộn len này.',
      } as const
      return t(messages[result.kind])
    }
    const stool = result.decoration === 'stool'
    const messages = {
      'bought-floor-decor': stool ? 'Đã mua và đặt ghế.' : 'Đã mua và đặt bàn.',
      'placed-floor-decor': stool ? 'Đã đặt ghế.' : 'Đã đặt bàn.',
      'stored-floor-decor': stool ? 'Đã cất ghế.' : 'Đã cất bàn.',
      'floor-decor-owned': stool
        ? 'Bạn đã sở hữu ghế này.'
        : 'Bạn đã sở hữu bàn này.',
      'floor-decor-not-owned': stool
        ? 'Bạn chưa sở hữu ghế này.'
        : 'Bạn chưa sở hữu bàn này.',
    } as const
    return t(messages[result.kind])
  }
  if ('scene' in result)
    return t('Đã chọn cảnh {0}.', t(SCENES[result.scene].name))
  if ('save' in result) {
    const name = t(PLANTS[result.plantId].name)
    const produce = t(harvestName(result.plantId))
    const messages = {
      bought: t('Đã mua hạt {0}', name),
      unlocked: t('Đã mở khóa {0}. Giờ bạn có thể mua hạt.', name),
      sold: t(
        'Đã bán {0} · +{1} vàng',
        produce,
        PLANTS[result.plantId].sellPrice,
      ),
      planted: t('Đã gieo hạt {0}', name),
      watered: t('Đã tưới cây · lớn nhanh hơn {0}%', WATER_BONUS_PERCENT),
      harvested: t('Đã thu hoạch {0}', produce),
      uprooted: t('Đã trả 1 hạt {0} vào Túi đồ.', name),
    }
    return messages[result.kind]
  }

  const messages = {
    'occupied-hook': t('Móc này đã có đèn.'),
    'already-owned': t('Bạn đã có chậu treo.'),
    'plant-unlocked': t('Loài cây này đã mở khóa.'),
    'curtain-owned': t('Bạn đã sở hữu rèm này.'),
    'curtain-not-owned': t('Bạn chưa sở hữu rèm này.'),
    'pot-locked': t('Chậu treo chưa mở.'),
    'large-pot-owned': t('Bạn đã sở hữu chậu lớn.'),
    'large-pot-locked': t('Mua chậu lớn để mở hạt cam lùn.'),
    'wrong-large-pot': t('Cam lùn cần được gieo trong chậu lớn.'),
    'hydroponic-owned': t('Bạn đã sở hữu ống thủy canh.'),
    'hydroponic-locked': t('Mua ống thủy canh để mở hạt xà lách.'),
    'wrong-hydroponic': t('Xà lách cần được gieo trong ống thủy canh.'),
    'hydroponic-requires-lettuce': t('Cần hạt xà lách để gieo vào ống.'),
    locked: t('Loài cây này đang khóa.'),
    'wrong-pot': t('Dây leo cần được gieo ở chậu treo.'),
    'low-coins': t('Chưa đủ vàng.'),
    'no-harvest': t('Chưa có loại này trong túi.'),
    'no-seeds': t('Chưa có hạt giống. Ghé cửa hàng nhé.'),
    empty:
      tool === 'water'
        ? t('Chậu đang trống, chưa có gì để tưới.')
        : t('Chậu đang trống.'),
    growing: t('Cây đang lớn. Bạn có thể tưới để cây lớn nhanh hơn.'),
    mature:
      tool === 'water'
        ? t('Cây đã trưởng thành, không cần tưới nữa.')
        : t('Cây đã trưởng thành. Dùng xẻng để thu hoạch.'),
    'pot-changed': t('Chậu đã thay đổi. Chạm lại để tiếp tục.'),
    'gift-pending': t('Chậu đang chờ giao dịch quà. Mở Hộp thư để thử lại.'),
    'bench-needs-empty-pot': t(
      'Chỉ đặt băng ghế khi chậu trái trống và sẵn sàng.',
    ),
    'pot-replaced-by-bench': t(
      'Cất băng ghế trong Shop để dùng lại chậu trái.',
    ),
  }
  return messages[result.kind]
}

export function App() {
  const t = useTranslation()
  const isCompact = useUiStore((state) => state.isCompact)
  const [widget, setWidget] = useState<Window | null>(null)
  const opening = useRef(false)
  const [tool, setTool] = useState<Tool | null>(null)
  const [seedPot, setSeedPot] = useState<PotId | null>(null)
  const [starterPot, setStarterPot] = useState<PotId | null>(null)
  const [panel, setPanel] = useState<Panel | null>(null)
  const [visiting, setVisiting] = useState<FriendEntry | null>(null)
  const [pending, setPending] = useState<{ id: PotId; pot: PlantedPot } | null>(
    null,
  )
  const [notice, setNotice] = useState<{
    text: string
    durationMs?: number
  } | null>(null)
  const [effect, setEffect] = useState<
    (PotEffect & { sequence: number }) | null
  >(null)
  const save = useGameStore((state) => state.save)
  const stoolInstalled = save.stool === 'installed'
  const sowSlot = tool === null ? starterSowSlot(save, starterPot) : undefined
  useEffect(startGardenMusic, [])
  useEffect(startGardenPreviewSync, [])
  useEffect(() => {
    document.documentElement.lang = save.language
    if (widget) widget.document.documentElement.lang = save.language
  }, [save.language, widget])
  const now = useGrowthTime(save.pots, widget ?? window)
  const seedCount = Object.values(save.seedCounts).reduce(
    (sum, count) => sum + count,
    0,
  )
  const flowerCount = Object.values(save.harvestCounts).reduce(
    (sum, count) => sum + count,
    0,
  )

  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setSeedPot(null)
        setStarterPot(null)
        setTool(null)
        setPanel(null)
        setPending(null)
      }
      if (
        event.key.toLowerCase() !== 'c' ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.repeat ||
        (event.currentTarget as Window).document.querySelector('dialog[open]')
      )
        return
      const ui = useUiStore.getState()
      if (widget) {
        expand()
      } else {
        ui.setCompact(!ui.isCompact)
      }
      setSeedPot(null)
      setStarterPot(null)
      setTool(null)
      setPanel(null)
      setPending(null)
      setNotice(null)
      setEffect(null)
    }

    function syncSave(event: StorageEvent) {
      if (event.key === SAVE_KEY && event.newValue !== null)
        void useGameStore.persist.rehydrate()
    }

    widget?.addEventListener('keydown', handleKey)
    window.addEventListener('keydown', handleKey)
    window.addEventListener('storage', syncSave)
    return () => {
      widget?.removeEventListener('keydown', handleKey)
      window.removeEventListener('keydown', handleKey)
      window.removeEventListener('storage', syncSave)
    }
  }, [widget])

  useEffect(() => {
    if (!notice) return
    const timeout = setTimeout(
      () => setNotice(null),
      notice.durationMs ?? 1_800,
    )
    return () => clearTimeout(timeout)
  }, [notice])

  useEffect(() => {
    if (!effect) return
    const timeout = setTimeout(() => setEffect(null), 1_300)
    return () => clearTimeout(timeout)
  }, [effect])

  function expand() {
    window.focus()
    widget?.close()
    setWidget(null)
    useUiStore.getState().setCompact(false)
  }

  async function compact() {
    if (opening.current) return
    opening.current = true
    try {
      const next = await openCompactWindow()
      if (next && !next.closed) {
        next.addEventListener(
          'pagehide',
          () => {
            setWidget(null)
            useUiStore.getState().setCompact(false)
          },
          { once: true },
        )
        setWidget(next)
      }
    } catch {
      // Browsers may refuse PiP. The same scene can still run inside this tab.
    } finally {
      opening.current = false
      useUiStore.getState().setCompact(true)
      setTool(null)
      setNotice(null)
      setEffect(null)
    }
  }

  function openPanel(next: Panel) {
    setTool(null)
    setStarterPot(null)
    setNotice(null)
    setPanel(next)
  }

  function closePanel() {
    setPanel(null)
    setNotice(null)
  }

  function visitFriend(friend: FriendEntry) {
    closePanel()
    setTool(null)
    setSeedPot(null)
    setPending(null)
    setEffect(null)
    setVisiting(friend)
  }

  function finishRestart() {
    useUiStore.getState().resetCatRoutine()
    setPanel(null)
    setTool(null)
    setSeedPot(null)
    setStarterPot(null)
    setPending(null)
    setEffect(null)
    const nextLanguage = useGameStore.getState().save.language
    setNotice({ text: translator(nextLanguage)('Đã bắt đầu vườn mới.') })
  }

  function report(result: SettledResult) {
    playGardenEffect(result.kind)
    setNotice({ text: resultMessage(result, tool, t) })
  }

  function handlePot(id: PotId, seed?: PlantId) {
    if (
      !tool &&
      !seed &&
      !isPotBlockedByBench(save, id) &&
      save.giftTransfer?.potId !== id &&
      save.pots[id] === null &&
      seedsForPot(save.seedCounts, id, save.largePot).length > 1
    ) {
      setSeedPot(id)
      return
    }
    setSeedPot(null)
    const at = Date.now()
    const result = useGameStore.getState().interact(id, tool, at, seed)
    if (result.kind === 'confirm-uproot') {
      setPending({ id, pot: result.pot })
      return
    }

    const current = useGameStore.getState().save
    if (result.kind === 'no-seeds' && !tool && canClaimStarterSeed(current)) {
      setStarterPot(id)
      setNotice(null)
      return
    }

    if (result.kind === 'planted') setStarterPot(null)
    report(result)
    const plant = current.pots[id]
    if (plant && (result.kind === 'growing' || result.kind === 'watered')) {
      const estimate = growthEstimate(plant, at, t)
      setNotice({
        text:
          result.kind === 'watered'
            ? t(
                'Đã tưới · lớn nhanh hơn {0}%. {1}',
                WATER_BONUS_PERCENT,
                estimate,
              )
            : estimate,
        durationMs: 3_200,
      })
    }
    if (
      'save' in result &&
      (result.kind === 'watered' || result.kind === 'harvested')
    ) {
      const { kind, plantId } = result
      setEffect((previous) => ({
        id,
        kind,
        text:
          kind === 'harvested' ? `+1 ${t(harvestName(plantId))}` : undefined,
        sequence: (previous?.sequence ?? 0) + 1,
      }))
    }
  }

  function trade(verb: 'buy' | 'sell' | 'unlock', id: PlantId) {
    const result = useGameStore.getState()[verb](id)
    if (result.kind !== 'confirm-uproot') report(result)
  }

  function confirmUproot() {
    if (!pending) return
    const result = useGameStore
      .getState()
      .uproot(pending.id, pending.pot, Date.now())
    setPending(null)
    if (result.kind !== 'confirm-uproot') report(result)
  }

  const scene = (
    <div className="garden-stage">
      <Balcony
        largePot={save.largePot}
        bench={save.bench === 'installed'}
        garden={{
          scene: save.scene,
          stool: stoolInstalled,
          teaTable: save.teaTable === 'installed',
          pots: save.pots,
          lamps: save.lamps,
          daylight: save.daylight,
          curtain: save.curtain === 'installed' ? curtainStyle : undefined,
        }}
        now={now}
        sceneWindow={widget ?? window}
        cat={{
          toolActive: !isCompact && tool !== null,
          yarnInstalled: save.yarnBall === 'installed',
          yarnCanPlay: panel === null && pending === null,
        }}
      >
        {isCompact ? (
          <>
            <button
              type="button"
              className="hud-item mode-button compact-friends-button"
              onClick={() => openPanel('mailbox')}
            >
              {t('Bạn bè')}
            </button>
            <button
              type="button"
              className="hud-item mode-button expand-button"
              onClick={expand}
            >
              {t('Mở rộng')}
            </button>
          </>
        ) : (
          <>
            <PotControls
              largePot={save.largePot}
              bench={save.bench}
              pots={save.pots}
              now={now}
              seeds={save.seedCounts}
              tool={tool}
              starterTarget={sowSlot}
              onPot={handlePot}
            />
            {effect && <PotFeedback key={effect.sequence} effect={effect} />}
          </>
        )}
      </Balcony>
    </div>
  )

  const home = (
    <>
      {isCompact ? (
        scene
      ) : (
        <Hud
          itemCount={seedCount + flowerCount}
          tool={tool}
          notice={
            panel === null && pending === null
              ? (notice?.text ??
                (sowSlot ? t('Bấm chậu sáng để gieo Cúc Rosie.') : ''))
              : ''
          }
          onClaimStarterSeed={
            panel === null &&
            tool === null &&
            starterPot !== null &&
            canClaimStarterSeed(save)
              ? () => {
                  if (useGameStore.getState().claimStarterSeed())
                    setNotice(null)
                }
              : undefined
          }
          onTool={(next) => {
            setTool((current) => (current === next ? null : next))
            setStarterPot(null)
            setNotice(null)
          }}
          onSettings={() => openPanel('settings')}
          onShop={() => openPanel('shop')}
          onInventory={() => openPanel('inventory')}
          onMailbox={() => openPanel('mailbox')}
          onCompact={compact}
          onExit={() => setNotice({ text: t('Nút Thoát') })}
        >
          {scene}
        </Hud>
      )}
      {!isCompact && (
        <>
          {tool && panel === null && pending === null && (
            <HeldTool tool={tool} />
          )}
          {panel === 'shop' && (
            <Shop
              now={now}
              notice={notice?.text ?? ''}
              onClose={closePanel}
              onChooseScene={(scene) => {
                const result = useGameStore.getState().chooseScene(scene)
                if (result.kind !== 'confirm-uproot') report(result)
              }}
              onBuyLamp={(hook) => {
                const result = useGameStore.getState().buyLamp(hook)
                if (result.kind !== 'confirm-uproot') report(result)
              }}
              onBuyFloorDecoration={(decoration) => {
                const result = useGameStore
                  .getState()
                  .buyFloorDecoration(decoration)
                if (result.kind !== 'confirm-uproot') report(result)
              }}
              onSetFloorDecorationPlaced={(decoration, placed) => {
                const result = useGameStore
                  .getState()
                  .setFloorDecorationPlaced(decoration, placed)
                if (result.kind !== 'confirm-uproot') report(result)
              }}
              onBuyPot={() => {
                const result = useGameStore.getState().buyPot()
                if (result.kind !== 'confirm-uproot') report(result)
              }}
              onBuyLargePot={() => {
                const result = useGameStore.getState().buyLargePot()
                if (result.kind !== 'confirm-uproot') report(result)
              }}
              onBuyHydroponic={() => {
                const result = useGameStore.getState().buyHydroponicTube()
                if (result.kind !== 'confirm-uproot') report(result)
              }}
              onBuyCurtain={() => {
                const result = useGameStore.getState().buyCurtain()
                if (result.kind !== 'confirm-uproot') report(result)
              }}
              onInstallCurtain={(installed) => {
                const result = useGameStore
                  .getState()
                  .setCurtainInstalled(installed)
                if (result.kind !== 'confirm-uproot') report(result)
              }}
              onBuy={(id) => trade('buy', id)}
              onUnlock={(id) => trade('unlock', id)}
              onSell={(id) => trade('sell', id)}
            />
          )}
          {panel === 'settings' && (
            <SettingsDialog onClose={closePanel} onRestart={finishRestart} />
          )}
          {panel === 'inventory' && <Inventory onClose={closePanel} />}
          {seedPot && (
            <GardenDialog
              title={t('Chọn hạt để gieo')}
              onClose={() => setSeedPot(null)}
            >
              <div className="dialog-actions">
                {seedsForPot(save.seedCounts, seedPot, save.largePot).map(
                  (id) => (
                    <button
                      key={id}
                      type="button"
                      className="trade-button"
                      onClick={() => handlePot(seedPot, id)}
                    >
                      {t(PLANTS[id].name)}
                    </button>
                  ),
                )}
              </div>
            </GardenDialog>
          )}
          {pending && (
            <GardenDialog
              title={t('Nhổ cây non?')}
              onClose={() => setPending(null)}
            >
              <p>
                {t(
                  'Chậu sẽ trống và bạn sẽ nhận lại 1 hạt {0} trong Túi đồ.',
                  t(PLANTS[pending.pot.plantId].name),
                )}
              </p>
              <div className="dialog-actions">
                <button
                  className="trade-button"
                  type="button"
                  onClick={() => setPending(null)}
                >
                  {t('Giữ cây')}
                </button>
                <button
                  className="trade-button"
                  type="button"
                  onClick={confirmUproot}
                >
                  {t('Nhổ cây')}
                </button>
              </div>
            </GardenDialog>
          )}
        </>
      )}
      {panel === 'mailbox' &&
        (isCompact ? (
          <CompactFriendsDialog onClose={closePanel} onVisit={visitFriend} />
        ) : (
          <MailboxDialog onClose={closePanel} now={now} onVisit={visitFriend} />
        ))}
    </>
  )

  const garden = (
    <main
      className="app"
      data-mode={isCompact ? 'compact' : 'full'}
      aria-label="Balcony Garden"
    >
      {visiting ? (
        <FriendGardenView
          key={visiting.id}
          friend={visiting}
          sceneWindow={widget ?? window}
          isCompact={isCompact}
          onHome={() => setVisiting(null)}
          onResize={isCompact ? expand : compact}
        />
      ) : (
        home
      )}
    </main>
  )
  if (!widget) return garden
  return (
    <>
      <main className="app">
        <button type="button" className="hud-item mode-button" onClick={expand}>
          {t('Mở rộng')}
        </button>
      </main>
      {createPortal(garden, widget.document.body)}
    </>
  )
}
