import { useEffect, useRef } from 'react'
import type { CSSProperties } from 'react'
import { FlowerIcon } from '../../art/FlowerIcon'
import type { PlantId } from '../../game/config/plants'
import drop from '../../art/assets/scene/watering-drop.svg'
import type { PotId, Tool } from '../../game/types'
import {
  screenY,
  rootHeight,
  type Point,
  stageHeight,
  stageWidth,
} from './layout'

export function HeldTool({ tool }: { tool: Tool }) {
  const icon = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = icon.current
    if (!element) return

    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || !element) return
      element.style.left = `${event.clientX}px`
      element.style.top = `${event.clientY}px`
      element.hidden = false
    }
    function hide() {
      if (element) element.hidden = true
    }

    document.addEventListener('pointermove', move)
    document.documentElement.addEventListener('mouseleave', hide)
    return () => {
      document.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('mouseleave', hide)
    }
  }, [])

  return (
    <div
      ref={icon}
      className="held-tool"
      data-tool={tool}
      hidden
      aria-hidden="true"
    >
      <img
        src={
          tool === 'water' ? '/ui/hud/watering_can.webp' : '/ui/hud/shovel.webp'
        }
        alt=""
      />
    </div>
  )
}

export type PotEffect = {
  id: PotId
  kind: 'watered' | 'harvested'
  plantId: PlantId
}

export function PotFeedback({
  effect,
  position,
}: {
  effect: PotEffect
  position: Point
}) {
  return (
    <div
      className="pot-effect"
      aria-hidden="true"
      style={{
        left: `${(position.x / stageWidth) * 100}%`,
        top: `${((screenY(position.y) - rootHeight) / stageHeight) * 100}%`,
      }}
    >
      {effect.kind === 'harvested' ? (
        <span className="harvest-effect">
          <FlowerIcon id={effect.plantId} />
        </span>
      ) : (
        Array.from({ length: 14 }, (_, index) => (
          <img
            key={index}
            src={drop}
            alt=""
            className="watering-drop"
            style={
              {
                '--drop-offset': `${((index % 7) - 3) * 3}cqw`,
                '--drop-delay': `${(index * 61) % 380}ms`,
              } as CSSProperties
            }
          />
        ))
      )}
    </div>
  )
}
