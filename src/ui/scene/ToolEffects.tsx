import { useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { FlowerIcon } from '../../art/FlowerIcon'
import type { PlantId } from '../../game/config/plants'
import type { PotId } from '../../game/types'
import { screenY, rootHeight, potSize, type Point, stageWidth } from './layout'

export function HeldTool({ tool }: { tool: 'shovel' | 'shear' }) {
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
      <img src={`/ui/hud/${tool}.webp`} alt="" />
    </div>
  )
}

export type PotEffect = {
  id: PotId
  plantId: PlantId
}

export function PotFeedback({
  effect,
  stage,
  position,
}: {
  effect: PotEffect
  stage: React.RefObject<HTMLDivElement | null>
  position: Point
}) {
  const badge = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const scene = stage.current
    const node = badge.current
    if (!scene || !node) return
    function align() {
      if (!scene || !node) return
      const rect = scene.getBoundingClientRect()
      const scale = rect.width / stageWidth
      node.style.left = `${rect.left + position.x * scale}px`
      node.style.top = `${rect.top + (screenY(position.y) - rootHeight - potSize * 0.75) * scale}px`
      node.style.fontSize = `${potSize * 0.75 * scale}px`
    }
    align()
    window.addEventListener('resize', align)
    return () => window.removeEventListener('resize', align)
  }, [position, stage])
  // Keep the reward above the shovel canvas, outside the screen's stacking context.
  return createPortal(
    <div ref={badge} className="pot-effect" aria-hidden="true">
      <span>+</span>
      <FlowerIcon id={effect.plantId} />
    </div>,
    document.body,
  )
}
