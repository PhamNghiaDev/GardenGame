import { useState } from 'react'
import { useTranslation } from '../i18n'
import { PlantIcon } from '../../art/PlantIcon'
import decorationButton from '../../art/assets/ui/inventory/button_decoration.webp'
import potButton from '../../art/assets/ui/inventory/button_pot.webp'
import seedButton from '../../art/assets/ui/inventory/button_seed.webp'
import slot from '../../art/assets/ui/inventory/inventory_piece.webp'
import { HYDROPONIC_SLOT, isHanging, POT_IDS } from '../../game/config/economy'
import { harvestName, PLANT_IDS, PLANTS } from '../../game/config/plants'
import { SCENES } from '../../game/config/scenes'
import { useGameStore } from '../../store/gameStore'
import './inventory.css'

const categories = [
  { id: 'crops', label: 'Cây trồng', art: seedButton },
  { id: 'pots', label: 'Chậu', art: potButton },
  { id: 'decor', label: 'Trang trí', art: decorationButton },
] as const
type Category = (typeof categories)[number]['id']

export function Inventory() {
  const t = useTranslation()
  const save = useGameStore((state) => state.save)
  const [category, setCategory] = useState<Category>('crops')

  const seeds = PLANT_IDS.filter((id) => (save.seedCounts[id] ?? 0) > 0)
  const harvests = PLANT_IDS.filter((id) => (save.harvestCounts[id] ?? 0) > 0)
  const hanging = POT_IDS.filter(
    (id) => isHanging(id) && save.pots[id] !== undefined,
  ).length
  const pots = [
    hanging > 0 && { name: t('Chậu treo'), count: hanging },
    save.largePot && { name: t('Chậu lớn'), count: 1 },
    save.pots[HYDROPONIC_SLOT] !== undefined && {
      name: t('Ống thủy canh'),
      count: 1,
    },
  ].filter((item) => !!item)
  const decorations = [
    save.bench !== 'not-owned' && { name: t('Băng ghế gỗ'), count: 1 },
    save.stool !== 'not-owned' && { name: t('Ghế đẩu'), count: 1 },
    save.teaTable !== 'not-owned' && { name: t('Bàn trà'), count: 1 },
    save.yarnBall !== 'not-owned' && { name: t('Cuộn len'), count: 1 },
    save.curtain !== 'not-owned' && { name: t('Rèm'), count: 1 },
    save.lamps.length > 0 && { name: t('Đèn'), count: save.lamps.length },
  ].filter((item) => !!item)

  return (
    <div className="side-inventory">
      <div className="side-categories" role="group" aria-label={t('Túi đồ')}>
        {categories.map(({ id, label, art }) => (
          <button
            key={id}
            type="button"
            aria-label={t(label)}
            title={t(label)}
            aria-pressed={category === id}
            onClick={() => setCategory(id)}
          >
            <img src={art} alt="" />
          </button>
        ))}
      </div>

      {category === 'crops' && (
        <>
          <h3>{t('Hạt giống')}</h3>
          {seeds.length === 0 ? (
            <p>{t('Chưa có hạt giống. Ghé cửa hàng nhé.')}</p>
          ) : (
            <ul>
              {seeds.map((id) => (
                <Slot
                  key={id}
                  name={t('{0} (hạt)', t(PLANTS[id].name))}
                  count={save.seedCounts[id] ?? 0}
                >
                  <PlantIcon id={id} seed />
                </Slot>
              ))}
            </ul>
          )}
          <h3>{t('Đã thu hoạch')}</h3>
          {harvests.length === 0 ? (
            <p>{t('Dùng xẻng thu hoạch khi cây trưởng thành.')}</p>
          ) : (
            <ul>
              {harvests.map((id) => (
                <Slot
                  key={id}
                  name={t(harvestName(id))}
                  count={save.harvestCounts[id] ?? 0}
                >
                  <PlantIcon id={id} />
                </Slot>
              ))}
            </ul>
          )}
        </>
      )}

      {category === 'pots' &&
        (pots.length === 0 ? (
          <p>{t('Chưa mua thêm chậu.')}</p>
        ) : (
          <ul>
            {pots.map(({ name, count }) => (
              <Slot key={name} name={name} count={count} />
            ))}
          </ul>
        ))}

      {category === 'decor' && (
        <>
          <h3>{t('Đồ trang trí')}</h3>
          {decorations.length === 0 ? (
            <p>{t('Chưa có đồ trang trí.')}</p>
          ) : (
            <ul>
              {decorations.map(({ name, count }) => (
                <Slot key={name} name={name} count={count} />
              ))}
            </ul>
          )}
          <h3>{t('Phông cảnh')}</h3>
          <ul>
            {save.ownedScenes.map((id) => (
              <Slot key={id} name={t(SCENES[id].name)} count={1} />
            ))}
          </ul>
        </>
      )}
    </div>
  )
}

function Slot({
  name,
  count,
  children,
}: {
  name: string
  count: number
  children?: React.ReactNode
}) {
  return (
    <li title={name}>
      <span className="side-slot">
        <img src={slot} alt="" />
        <span className="side-slot-art">{children ?? name.slice(0, 1)}</span>
        <span className="side-slot-count">×{count}</span>
      </span>
      <span className="side-slot-name">{name}</span>
    </li>
  )
}
