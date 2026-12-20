import { useEffect, useState } from 'react'
import { ExitIcon, InventoryIcon } from './art/GardenIcons'
import { FlowerIcon } from './art/FlowerIcon'
import { PLANTS, PLANT_IDS } from './game/config/plants'
import type { PlantId } from './game/config/plants'
import type { GardenResult } from './game/systems/garden'
import type { PlantedPot, PotId, Tool } from './game/types'
import { useGameStore } from './store/gameStore'
import { SAVE_KEY } from './store/save'
import { useUiStore } from './store/uiStore'
import { GardenDialog } from './ui/GardenDialog'
import { Hud } from './ui/hud/Hud'
import { useDashboard } from './store/dashboard'
import { Intro, Settings } from './ui/hud/Settings'
import { SceneClock } from './ui/hud/SceneClock'
import { Visit } from './ui/scene/Visit'
import { seekScene } from './store/sceneClock'
import {
  depthOrder,
  layoutKey,
  readLayout,
  occupied,
  type Point,
} from './ui/scene/layout'
import { Balcony } from './ui/scene/Balcony'
import { PotControls } from './ui/scene/PotControls'
import { HeldTool, PotFeedback } from './ui/scene/ToolEffects'
import type { PotEffect } from './ui/scene/ToolEffects'
import { useGrowthTime } from './ui/scene/useGrowthTime'
import { Shop } from './ui/shop/Shop'

type SettledResult = Exclude<GardenResult, { kind: 'confirm-uproot' }>
type Panel = 'shop' | 'settings' | { sow: PotId }

function resultMessage(result: SettledResult): string | null {
  if ('save' in result) {
    const name = PLANTS[result.plantId].name
    const messages = {
      bought: `Đã mua hạt ${name}`,
      sold: `Đã bán ${name} · +${PLANTS[result.plantId].sellPrice} vàng`,
      planted: `Đã gieo hạt ${name}`,
    }
    return result.kind === 'bought' ||
      result.kind === 'sold' ||
      result.kind === 'planted'
      ? messages[result.kind]
      : null
  }

  const messages = {
    locked: 'Loài cây này đang khóa.',
    'low-coins': 'Chưa đủ vàng để mua hạt.',
    'no-harvest': 'Chưa có hoa này trong túi.',
    'no-seeds': 'Chưa có hạt giống. Ghé cửa hàng nhé.',
    empty: null,
    growing: 'Cây đang lớn. Bạn có thể tưới để cây lớn nhanh hơn.',
    mature: 'Cây đã trưởng thành. Dùng xẻng để thu hoạch.',
    'pot-changed': null,
  }
  return messages[result.kind]
}

export function App() {
  const isCompact = useUiStore((state) => state.isCompact)
  const [playing, setPlaying] = useState(
    () => isCompact || new URLSearchParams(location.search).has('preview'),
  )
  const [visiting, setVisiting] = useState('')
  const resolution = useDashboard((s) => s.profile.resolution)
  const [tool, setTool] = useState<Tool | null>(null)
  const [panel, setPanel] = useState<Panel | null>(null)
  const [pending, setPending] = useState<{ id: PotId; pot: PlantedPot } | null>(
    null,
  )
  const [notice, setNotice] = useState<{ text: string } | null>(null)
  const [effect, setEffect] = useState<
    (PotEffect & { sequence: number }) | null
  >(null)
  const save = useGameStore((state) => state.save)
  const [positions, setPositions] = useState(readLayout)
  const [drag, setDrag] = useState<{ id: PotId; point: Point } | null>(null)
  const layout = drag ? { ...positions, [drag.id]: drag.point } : positions
  const order = depthOrder(layout, drag?.id)

  function place(id: PotId, point: Point) {
    setDrag(null)
    if (occupied(positions, id, point)) {
      setNotice({ text: 'Chỗ này đã có chậu. Thử dịch sang bên nhé.' })
      return
    }
    const next = { ...positions, [id]: point }
    setPositions(next)
    try {
      localStorage.setItem(layoutKey, JSON.stringify(next))
    } catch {
      setNotice({ text: 'Không lưu được vị trí chậu trên trình duyệt.' })
    }
  }
  const now = useGrowthTime(save.pots)
  const seeds = PLANT_IDS.filter((id) => (save.seedCounts[id] ?? 0) > 0)
  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      if (document.querySelector('dialog[open]')) return
      if (event.key === 'Escape') {
        setVisiting('')
        setTool(null)
        setPanel(null)
        setPending(null)
      }
      if (
        event.target instanceof HTMLInputElement ||
        event.isComposing ||
        event.key.toLowerCase() !== 'c' ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        event.repeat
      )
        return
      const ui = useUiStore.getState()
      setDrag(null)
      setVisiting('')
      setPlaying(true)
      ui.setCompact(!ui.isCompact)
      setTool(null)
      setPanel(null)
      setPending(null)
      setNotice(null)
      setEffect(null)
    }

    function syncSave(event: StorageEvent) {
      if (event.key === layoutKey) setPositions(readLayout())
      if (event.key === SAVE_KEY && event.newValue !== null)
        void useGameStore.persist.rehydrate()
    }

    window.addEventListener('keydown', handleKey)
    window.addEventListener('storage', syncSave)
    return () => {
      window.removeEventListener('keydown', handleKey)
      window.removeEventListener('storage', syncSave)
    }
  }, [])

  useEffect(() => {
    if (!notice) return
    const timeout = setTimeout(() => setNotice(null), 1_800)
    return () => clearTimeout(timeout)
  }, [notice])

  useEffect(() => {
    if (!effect) return
    const timeout = setTimeout(() => setEffect(null), 1_300)
    return () => clearTimeout(timeout)
  }, [effect])

  function openPanel(next: Panel) {
    setTool(null)
    setNotice(null)
    setPanel(next)
  }

  function closePanel() {
    setPanel(null)
    setNotice(null)
  }

  function report(result: SettledResult) {
    const text = resultMessage(result)
    setNotice(text ? { text } : null)
  }

  function handlePot(id: PotId, seed?: PlantId) {
    if (visiting) return
    if (!tool && !save.pots[id] && !seed && seeds.length > 1) {
      openPanel({ sow: id })
      return
    }
    const result = useGameStore.getState().interact(id, tool, Date.now(), seed)
    if (result.kind === 'confirm-uproot') {
      setPending({ id, pot: result.pot })
      return
    }

    if (!tool) report(result)
    if (
      'save' in result &&
      (result.kind === 'watered' || result.kind === 'harvested')
    ) {
      const { kind, plantId } = result
      if (kind === 'harvested')
        useDashboard.getState().notify({ kind, plantId })
      setEffect((previous) => ({
        id,
        kind,
        plantId,
        sequence: (previous?.sequence ?? 0) + 1,
      }))
    }
  }

  function trade(verb: 'buy' | 'sell', id: PlantId) {
    const result = useGameStore.getState()[verb](id)
    if (
      'save' in result &&
      (result.kind === 'bought' || result.kind === 'sold')
    )
      useDashboard.getState().notify({ kind: result.kind, plantId: id })
    if (result.kind !== 'confirm-uproot') report(result)
  }

  function confirmUproot() {
    if (!pending) return
    useGameStore.getState().uproot(pending.id, pending.pot, Date.now())
    setPending(null)
  }

  return (
    <main
      className="app"
      data-mode={isCompact ? 'compact' : 'full'}
      aria-label="Balcony Garden"
    >
      <div
        className="screen"
        style={{ maxWidth: isCompact ? 1920 : resolution }}
      >
        {!playing && !isCompact ? (
          <Intro
            play={() => {
              seekScene(0)
              setPlaying(true)
            }}
            settings={() => openPanel('settings')}
          />
        ) : (
          <>
            <div className="garden-stage">
              {visiting ? (
                <Visit now={now} />
              ) : (
                <>
                  <Balcony
                    layout={layout}
                    order={order}
                    pots={save.pots}
                    now={now}
                  />
                  {!isCompact && (
                    <>
                      <PotControls
                        layout={layout}
                        order={order}
                        onDrag={setDrag}
                        onPlace={place}
                        pots={save.pots}
                        now={now}
                        tool={tool}
                        onPot={handlePot}
                      />
                      {effect && (
                        <PotFeedback
                          position={layout[effect.id]}
                          key={effect.sequence}
                          effect={effect}
                        />
                      )}
                      {notice && panel === null && pending === null && (
                        <p role="status" className="garden-notice">
                          {notice.text}
                        </p>
                      )}
                    </>
                  )}
                </>
              )}
              {!isCompact && <SceneClock />}
            </div>
            {!isCompact && (
              <Hud
                tool={tool}
                onTool={(next) => {
                  setNotice(null)
                  setTool((current) => (current === next ? null : next))
                }}
                onShop={() => openPanel('shop')}
                onSettings={() => openPanel('settings')}
                visiting={visiting}
                visit={(name) => {
                  setVisiting(name)
                  setTool(null)
                  setNotice(null)
                  setEffect(null)
                  setDrag(null)
                }}
              />
            )}
          </>
        )}
      </div>
      {panel === 'settings' && <Settings close={closePanel} />}
      {!isCompact && (
        <>
          {tool && panel === null && pending === null && (
            <HeldTool tool={tool} />
          )}
          {panel === 'shop' && (
            <Shop
              notice={notice?.text ?? ''}
              onClose={closePanel}
              onBuy={(id) => trade('buy', id)}
              onSell={(id) => trade('sell', id)}
            />
          )}

          {panel && typeof panel === 'object' && (
            <GardenDialog title="Chọn hạt để gieo" onClose={closePanel}>
              <div className="shop-list">
                {seeds.map((id) => (
                  <button
                    type="button"
                    className="shop-row cursor-pointer"
                    key={id}
                    onClick={() => {
                      closePanel()
                      handlePot(panel.sow, id)
                    }}
                  >
                    <FlowerIcon id={id} />
                    <strong>{PLANTS[id].name}</strong>
                    <span className="ml-auto">×{save.seedCounts[id]}</span>
                  </button>
                ))}
              </div>
            </GardenDialog>
          )}
          {pending && (
            <GardenDialog
              title="Nhổ cây non?"
              className="uproot-dialog"
              iconOnly
              onClose={() => setPending(null)}
            >
              <div className="uproot-preview" aria-hidden="true">
                <FlowerIcon id={pending.pot.plantId} />
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4 12h16m-7-7 7 7-7 7" />
                </svg>
                <InventoryIcon />
              </div>
              <div className="dialog-actions">
                <button
                  className="dialog-close"
                  type="button"
                  aria-label="Giữ cây"
                  onClick={() => setPending(null)}
                >
                  <ExitIcon />
                </button>
                <button
                  className="trade-button"
                  type="button"
                  aria-label="Nhổ cây"
                  onClick={confirmUproot}
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m4 12 5 5L20 6" />
                  </svg>
                </button>
              </div>
            </GardenDialog>
          )}
        </>
      )}
    </main>
  )
}
