import { PLANT_IDS } from '../../game/config/plants'
import type { GameSave } from '../../game/types'

export const categories = ['seed', 'pot', 'decoration'] as const
export type Category = (typeof categories)[number]

export function inventoryItems(save: GameSave, category: Category) {
  if (category === 'pot')
    return save.sparePots > 0
      ? [{ source: 'sparePots', id: 'pot', count: save.sparePots } as const]
      : []
  if (category !== 'seed') return []
  return (['seedCounts', 'harvestCounts'] as const).flatMap((source) =>
    PLANT_IDS.flatMap((id) => {
      const count = save[source][id] ?? 0
      return count > 0 ? [{ source, id, count } as const] : []
    }),
  )
}
