import { POT_IDS } from '../../game/config/economy'
import {
  defaults,
  snapPot,
  occupied,
  type Layout,
} from '../../game/systems/layout'
export * from '../../game/systems/layout'
export const layoutKey = 'balcony-garden:pot-layout:v1'
export function readLayout(): Layout {
  try {
    const data = JSON.parse(localStorage.getItem(layoutKey) ?? 'null')
    const layout = { ...defaults }
    for (const id of POT_IDS) {
      const point = data?.[id]
      if (!Number.isFinite(point?.x) || !Number.isFinite(point?.y))
        return defaults
      layout[id] = snapPot(point)
    }
    return POT_IDS.some((id) => occupied(layout, id, layout[id]))
      ? defaults
      : layout
  } catch {
    return defaults
  }
}
