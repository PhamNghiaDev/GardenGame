import pot from '../../art/assets/scene/pot.png'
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
        if (source === 'sparePots')
          return (
            <div
              className="item-tile"
              key={id}
              data-spare-pot=""
              role="img"
              aria-label={'Chậu ×' + count}
            >
              <img
                draggable={false}
                className="inventory-pot"
                src={pot}
                alt=""
              />
              <b>{count}</b>
            </div>
          )
        const seed = source === 'seedCounts'
        const label = seed ? 'Hạt giống' : 'Hoa đã thu hoạch'
        return (
          <div
            className="item-tile"
            data-seed={seed ? id : undefined}
            key={source + id}
            role="img"
            aria-label={label + ' ' + PLANTS[id].name + ' ×' + count}
          >
            {seed && <Art file="shop/seed_pack" />}
            <FlowerIcon id={id} />
            <b>{count}</b>
          </div>
        )
      })}
    </div>
  )
}
