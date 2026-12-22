import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type RefObject,
} from 'react'
import { useGameStore } from '../../store/gameStore'
import {
  placementAt,
  screenY,
  stageWidth,
  potSize,
  potHeight,
  type Layout,
  type Point,
} from './layout'

export function usePotPlacement(
  stage: RefObject<HTMLDivElement | null>,
  layout: Layout,
  enabled: boolean,
  onStart: () => void,
) {
  const [active, setActive] = useState(false)
  const [ghost, setGhost] = useState<(Point & { size: number }) | null>(null)
  const origin = useRef<(Point & { id: number }) | null>(null)
  function cancel() {
    origin.current = null
    setActive(false)
    setGhost(null)
  }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key.toLowerCase() === 'c') cancel()
    }
    window.addEventListener('keydown', key)
    window.addEventListener('blur', cancel)
    window.addEventListener('resize', cancel)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('blur', cancel)
      window.removeEventListener('resize', cancel)
    }
  }, [])
  function start(e: PointerEvent<HTMLElement>) {
    if (!e.isPrimary || e.button !== 0) return
    const tile =
      e.target instanceof Element && e.target.closest('[data-spare-pot]')
    if (!enabled || !tile) {
      if (active) cancel()
      return
    }
    e.preventDefault()
    onStart()
    tile.setPointerCapture(e.pointerId)
    origin.current = { x: e.clientX, y: e.clientY, id: e.pointerId }
    setActive(true)
  }
  function update(e: PointerEvent<HTMLElement>, finish = false) {
    const initial = origin.current
    if (initial?.id !== e.pointerId || !initial || !stage.current || !enabled)
      return
    const distance = Math.hypot(e.clientX - initial.x, e.clientY - initial.y)
    if (finish) {
      origin.current = null
      setGhost(null)
    }
    if (distance < 4) return
    const rect = stage.current.getBoundingClientRect()
    const scale = rect.width / stageWidth
    const cursor = {
      x: (e.clientX - rect.left) / scale,
      y: (e.clientY - rect.top) / scale,
    }
    if (finish) {
      if (useGameStore.getState().placePot(layout, cursor)) cancel()
      return
    }
    const point = placementAt(layout, cursor)
    setGhost(
      point
        ? {
            x: rect.left + point.x * scale,
            y: rect.top + (screenY(point.y) - potHeight + potSize / 2) * scale,
            size: potSize * scale,
          }
        : {
            x: e.clientX,
            y: e.clientY,
            size: Math.min(215 * scale, 68 * scale + distance),
          },
    )
  }
  return {
    active: active && enabled,
    ghost: enabled ? ghost : null,
    cancel,
    handlers: {
      onPointerDownCapture: start,
      onPointerMoveCapture: (e: PointerEvent<HTMLElement>) => update(e),
      onPointerUpCapture: (e: PointerEvent<HTMLElement>) => update(e, true),
      onPointerCancelCapture: cancel,
      onLostPointerCapture: (e: PointerEvent<HTMLElement>) => {
        if (origin.current?.id === e.pointerId) cancel()
      },
    },
  }
}
