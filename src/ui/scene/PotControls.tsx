import { useTranslation } from '../i18n'
import { isHanging, POT_IDS } from '../../game/config/economy'
import { seedsForPot } from '../../game/systems/garden'
import { getPlantStage } from '../../game/systems/growth'
import type { GameSave, PotId, Tool } from '../../game/types'
import { potLayout, stageHeight, stageWidth } from './layout'

interface PotControlsProps {
  pots: GameSave['pots']
  now: number
  seeds: GameSave['seedCounts']
  tool: Tool | null
  onPot: (id: PotId) => void
}

export function PotControls({
  pots,
  now,
  seeds,
  tool,
  onPot,
}: PotControlsProps) {
  const t = useTranslation()
  return (
    <div
      className="pot-controls absolute inset-0"
      data-tool={tool ?? undefined}
    >
      {POT_IDS.map((id, index) => {
        const pot = pots[id]
        if (pot === undefined) return null
        const {
          x,
          y: potImageY,
          size: potSize,
          baseY: potBaseY,
        } = potLayout(id)
        const stage = getPlantStage(pot, now)
        const wet =
          pot?.wetUntil !== undefined &&
          Math.max(now, pot.growthCheckpoint?.at ?? pot.plantedAt) <
            pot.wetUntil
        const status =
          stage === 'mature'
            ? pot?.plantId === 'pothos'
              ? t('Dây leo rũ · có thể thu hoạch')
              : t('Trưởng thành')
            : wet
              ? t('Đang lớn · đã tưới')
              : t('Đang lớn')
        const hint =
          pot === null && tool === null && seedsForPot(seeds, id).length > 0
        return (
          <button
            key={id}
            type="button"
            className="pot-button"
            data-hanging={isHanging(id) || undefined}
            aria-label={`${id === 'hangingLeft' ? t('Chậu treo trái') : id === 'hangingRight' ? t('Chậu treo phải') : id === 'hanging' ? t('Chậu treo') : t('Chậu {0}', index + 1)}${pot ? `: ${status}` : ''}`}
            style={{
              left: `${(x / stageWidth) * 100}%`,
              top: `${((potImageY - potSize * 1.5) / stageHeight) * 100}%`,
              width: `${((potSize * 1.64) / stageWidth) * 100}%`,
              height: `${((potBaseY - potImageY + potSize * 1.5) / stageHeight) * 100}%`,
            }}
            onClick={() => onPot(id)}
          >
            {hint && <span className="pot-hint">{t('Chạm để gieo')}</span>}
            {pot && (
              <span className="pot-label">
                {stage === 'mature' && pot.plantId === 'pothos'
                  ? t('Thu hoạch được')
                  : status}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
