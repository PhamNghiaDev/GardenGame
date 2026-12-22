import { useRef, type PointerEvent } from 'react'
import { Watering } from './Watering'
import { potIds } from '../../game/types'
import { getPlantStage } from '../../game/systems/growth'
import type { GameSave, PotId } from '../../game/types'
import type { UiTool } from '../tool'
import {
  screenY,
  balconyY,
  snapPot,
  stepPot,
  railY,
  controlHeight,
  type Layout,
  type Point,
  potSize,
  stageHeight,
  stageWidth,
} from './layout'

interface PotControlsProps {
  layout: Layout
  order: PotId[]
  onDrag: (preview: { id: PotId; point: Point } | null) => void
  onPlace: (id: PotId, point: Point) => void
  pots: GameSave['pots']
  now: number
  tool: UiTool | null
  onPot: (id: PotId) => void
}

export function PotControls({
  layout,
  order,
  onDrag,
  onPlace,
  pots,
  now,
  tool,
  onPot,
}: PotControlsProps) {
  const stage = useRef<HTMLDivElement>(null)
  const gesture = useRef<{
    pointer: number
    start: Point
    origin: Point
    scale: number
    moved: boolean
  } | null>(null)
  const suppressClick = useRef(false)

  function start(event: PointerEvent<HTMLButtonElement>, id: PotId) {
    if (!event.isPrimary || event.button !== 0 || gesture.current) return
    suppressClick.current = false
    if (tool) return
    const button = event.currentTarget
    button.setPointerCapture(event.pointerId)
    gesture.current = {
      pointer: event.pointerId,
      start: { x: event.clientX, y: event.clientY },
      origin: layout[id]!,
      scale: potSize / button.getBoundingClientRect().width,
      moved: false,
    }
  }

  function move(
    event: PointerEvent<HTMLButtonElement>,
    id: PotId,
    finish = false,
  ) {
    const g = gesture.current
    if (!g || event.pointerId !== g.pointer) return
    if (finish) gesture.current = null
    const dx = event.clientX - g.start.x
    const dy = event.clientY - g.start.y
    if (!g.moved && Math.hypot(dx, dy) < 5) return
    g.moved = true
    suppressClick.current = true
    const point = snapPot({
      x: g.origin.x + dx * g.scale,
      y: balconyY(screenY(g.origin.y) + dy * g.scale),
    })
    if (finish) onPlace(id, point)
    else onDrag({ id, point })
  }

  return (
    <div
      ref={stage}
      className="pot-controls absolute inset-0"
      data-tool={tool ?? undefined}
    >
      {tool === 'water' && <Watering stageRef={stage} onPot={onPot} />}
      {potIds(pots).map((id, index) => {
        const { x, y } = layout[id]!
        const pot = pots[id] ?? null
        const height = controlHeight(layout, id, !!pot)
        const stage = getPlantStage(pot, now)
        const wet =
          pot?.wetUntil !== undefined &&
          Math.max(now, pot.growthCheckpoint?.at ?? pot.plantedAt) <
            pot.wetUntil
        const status =
          stage === 'mature'
            ? 'Trưởng thành'
            : wet
              ? 'Đang lớn · đã tưới'
              : 'Đang lớn'
        return (
          <button
            key={id}
            type="button"
            className="pot-button"
            data-pot-id={id}
            aria-label={`Chậu ${index + 1}${pot ? `: ${status}` : ''}`}
            aria-description={y === railY ? 'Trên lan can' : 'Trên sàn'}
            title={
              tool
                ? undefined
                : 'Kéo lên lan can hoặc xuống sàn · Dùng phím mũi tên để chỉnh vị trí'
            }
            style={{
              left: `${(x / stageWidth) * 100}%`,
              top: `${((screenY(y) - height) / stageHeight) * 100}%`,
              width: `${(potSize / stageWidth) * 100}%`,
              height: `${(height / stageHeight) * 100}%`,
              zIndex: order.indexOf(id),
            }}
            onPointerDown={(e) => start(e, id)}
            onPointerMove={(e) => move(e, id)}
            onPointerUp={(e) => move(e, id, true)}
            onLostPointerCapture={(e) => {
              if (gesture.current?.pointer === e.pointerId) {
                gesture.current = null
                onDrag(null)
              }
            }}
            onKeyDown={(e) => {
              if (tool || gesture.current) return
              const dx =
                Number(e.key === 'ArrowRight') - Number(e.key === 'ArrowLeft')
              const dy =
                Number(e.key === 'ArrowDown') - Number(e.key === 'ArrowUp')
              if (!dx && !dy) return
              e.preventDefault()
              onPlace(id, stepPot(layout[id]!, dx, dy))
            }}
            onClick={(e) => {
              if (
                e.detail === 0 ||
                (!suppressClick.current && tool !== 'water')
              )
                onPot(id)
            }}
          />
        )
      })}
    </div>
  )
}
