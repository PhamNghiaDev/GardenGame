import { FlowerIcon } from '../../art/FlowerIcon'
import { PLANTS } from '../../game/config/plants'
import { useGameStore } from '../../store/gameStore'
import { Art } from '../hud/Art'
import { inventoryItems, type Category } from './items'

export { categories, type Category } from './items'

export function Inventory({ category }: { category: Category }) {
  const save = useGameStore((s) => s.save)
  return (
    <div className="item-grid">
      {inventoryItems(save, category).map(({ source, id, count }) => {
        const seed = source === 'seedCounts'
        const label = seed ? 'Hạt giống' : 'Hoa đã thu hoạch'
        return (
          <div
            className="item-tile"
            key={source + id}
            role="img"
            aria-label={label + ' ' + PLANTS[id].name + ' ×' + count}
          >
            <FlowerIcon id={id} />
            {seed && <Art file="inventory/button_seed" />}
            <b>{count}</b>
          </div>
        )
      })}
    </div>
  )
}
