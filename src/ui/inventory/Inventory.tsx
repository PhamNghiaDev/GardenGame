import { useTranslation } from '../i18n'
import { CoinIcon } from '../../art/GardenIcons'
import { PothosIcon } from '../../art/PothosArtwork'
import type { PlantId } from '../../game/config/plants'
import rosieFlower from '../../art/assets/rosie/harvest.png'
import { PLANT_IDS, PLANTS } from '../../game/config/plants'
import { useGameStore } from '../../store/gameStore'
import { GardenDialog } from '../GardenDialog'

interface InventoryItemProps {
  name: string
  count: number
  plantId: PlantId
  price?: number
}

function InventoryItem({ name, count, plantId, price }: InventoryItemProps) {
  const t = useTranslation()
  return (
    <li className="inventory-card">
      <div className="inventory-item-art">
        {plantId === 'rosie' && <img src={rosieFlower} alt="" />}
        {plantId === 'pothos' && <PothosIcon />}
        <span className="inventory-quantity">
          <span className="sr-only">{t('Số lượng')} </span>
          <span aria-hidden="true">×</span>
          {count}
        </span>
      </div>
      {price !== undefined && (
        <span className="inventory-price">
          {t('Giá:')} <CoinIcon /> {price}
        </span>
      )}
      <strong className="inventory-name">{name}</strong>
    </li>
  )
}

export function Inventory({ onClose }: { onClose: () => void }) {
  const t = useTranslation()
  const seeds = useGameStore((state) => state.save.seedCounts)
  const flowers = useGameStore((state) => state.save.harvestCounts)
  const seedIds = PLANT_IDS.filter((id) => (seeds[id] ?? 0) > 0)
  const flowerIds = PLANT_IDS.filter((id) => (flowers[id] ?? 0) > 0)

  return (
    <GardenDialog
      title={t('Túi đồ')}
      onClose={onClose}
      className="inventory-dialog"
    >
      <section className="inventory-section">
        <h3 className="inventory-heading">{t('Hạt giống')}</h3>
        {seedIds.length === 0 ? (
          <p className="inventory-empty">
            {t('Chưa có hạt giống. Ghé cửa hàng nhé.')}
          </p>
        ) : (
          <ul className="inventory-grid">
            {seedIds.map((id) => (
              <InventoryItem
                key={id}
                name={t('{0} (hạt)', t(PLANTS[id].name))}
                count={seeds[id] ?? 0}
                plantId={id}
              />
            ))}
          </ul>
        )}
      </section>

      <section className="inventory-section">
        <h3 className="inventory-heading">{t('Hoa đã thu hoạch')}</h3>
        {flowerIds.length === 0 ? (
          <p className="inventory-empty">
            {t('Dùng xẻng thu hoạch khi cây trưởng thành.')}
          </p>
        ) : (
          <ul className="inventory-grid">
            {flowerIds.map((id) => (
              <InventoryItem
                key={id}
                name={t(PLANTS[id].name)}
                count={flowers[id] ?? 0}
                plantId={id}
                price={PLANTS[id].sellPrice}
              />
            ))}
          </ul>
        )}
      </section>
    </GardenDialog>
  )
}
