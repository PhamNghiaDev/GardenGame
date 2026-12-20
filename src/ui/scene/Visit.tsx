import { FlowerIcon } from '../../art/FlowerIcon'
import { ROSE_ID, PLANTS } from '../../game/config/plants'
import { POT_IDS } from '../../game/config/economy'
import { Balcony } from './Balcony'
import { depthOrder, railY, screenY, stageWidth, stageHeight } from './layout'

// A read-only local preview until friend gardens are available online.
const layout = {
  left: { x: 300, y: 1370 },
  center: { x: 921, y: railY },
  right: { x: 1550, y: 1270 },
}
const pots = {
  left: { plantId: ROSE_ID, plantedAt: 0 },
  center: { plantId: 'rosie', plantedAt: 0 },
  right: { plantId: ROSE_ID, plantedAt: 0 },
} as const

export function Visit({ now }: { now: number }) {
  return (
    <>
      <Balcony
        layout={layout}
        order={depthOrder(layout)}
        pots={pots}
        now={now}
      />
      {POT_IDS.map((id) => (
        <div
          key={id}
          className="inspect"
          tabIndex={0}
          aria-label={PLANTS[pots[id].plantId].name}
          style={{
            left: (layout[id].x / stageWidth) * 100 + '%',
            top: (screenY(layout[id].y) / stageHeight) * 100 + '%',
          }}
        >
          <FlowerIcon id={pots[id].plantId} />
        </div>
      ))}
    </>
  )
}
