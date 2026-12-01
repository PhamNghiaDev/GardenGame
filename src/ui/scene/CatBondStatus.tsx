import { getCatBondProgress } from '../../game/systems/catBond'
import { useGameStore } from '../../store/gameStore'
import { useTranslation } from '../i18n'

export function CatBondStatus() {
  const t = useTranslation()
  const points = useGameStore((state) => state.save.catBond)
  const { current, next } = getCatBondProgress(points)
  const total = next
    ? t('{0} / {1} điểm', points, next.points)
    : t('{0} điểm', points)
  return (
    <div className="cat-bond">
      <div className="cat-bond-heading">
        <strong>
          <span aria-hidden="true">♥</span> {t('Độ thân thiết')}
        </strong>
        <span className="cat-bond-level">{t(current.name)}</span>
      </div>
      <progress
        aria-label={
          next ? t('Tiến độ tới {0}', t(next.name)) : t('Độ thân thiết')
        }
        aria-valuetext={total}
        max={next?.points ?? current.points}
        value={points}
      />
      <div className="cat-bond-caption">
        <span>{total}</span>
        <span>
          {next ? t('Tiếp theo · {0}', t(next.name)) : t('Đã đạt mốc cao nhất')}
        </span>
      </div>
    </div>
  )
}
