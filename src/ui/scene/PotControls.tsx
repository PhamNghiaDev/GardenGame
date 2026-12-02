import { isVine, needsLargePot } from '../../game/config/plants'
import { useTranslation } from '../i18n'
import { isHanging, POT_IDS } from '../../game/config/economy'
import { seedsForPot } from '../../game/systems/garden'
import { getPlantStage } from '../../game/systems/growth'
import type { GameSave, PotId, Tool } from '../../game/types'
import { potLayout, stageHeight, stageWidth } from './layout'
import { potLabel } from './potLabel'

interface PotControlsProps {
  pots: GameSave['pots']
  largePot: boolean
  now: number
  seeds: GameSave['seedCounts']
  tool: Tool | null
  onPot: (id: PotId) => void
}

export function PotControls({
  pots,
  largePot,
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
      {POT_IDS.map((id) => {
        const pot = pots[id]
        if (pot === undefined) return null
        const {
          x,
          y: potImageY,
          size: potSize,
          baseY: potBaseY,
        } = potLayout(id, largePot)
        const stage = getPlantStage(pot, now)
        const wet =
          pot?.wetUntil !== undefined &&
          Math.max(now, pot.growthCheckpoint?.at ?? pot.plantedAt) <
            pot.wetUntil
        const status =
          stage === 'mature'
            ? pot && isVine(pot.plantId)
              ? t('Dây leo rũ · có thể thu hoạch')
              : pot && needsLargePot(pot.plantId)
                ? t('Đã ra quả · có thể thu hoạch')
                : t('Trưởng thành')
            : wet
              ? t('Đang lớn · đã tưới')
              : t('Đang lớn')
        const hint =
          pot === null &&
          tool === null &&
          seedsForPot(seeds, id, largePot).length > 0
        return (
          <button
            key={id}
            type="button"
            className="pot-button"
            data-hanging={isHanging(id) || undefined}
            title={pot && tool === null ? status : undefined}
            aria-label={`${potLabel(id, t, largePot)}${pot ? `: ${status}` : ''}`}
            style={{
              left: `${(x / stageWidth) * 100}%`,
              top: `${((potImageY - potSize * 1.5) / stageHeight) * 100}%`,
              width: `${((potSize * 1.64) / stageWidth) * 100}%`,
              height: `${((potBaseY - potImageY + potSize * 1.5) / stageHeight) * 100}%`,
            }}
            onClick={() => onPot(id)}
          >
            {hint && <span className="pot-hint">{t('Chạm để gieo')}</span>}
          </button>
        )
      })}
    </div>
  )
}
