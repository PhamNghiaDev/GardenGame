import { isVine, needsLargePot } from '../../game/config/plants'
import { useTranslation } from '../i18n'
import { isHanging, POT_IDS } from '../../game/config/economy'
import { isPotBlockedByBench, seedsForPot } from '../../game/systems/garden'
import { getPlantStage } from '../../game/systems/growth'
import type { GameSave, PotId, Tool } from '../../game/types'
import { potLayout, stageHeight, stageWidth } from './layout'
import { potLabel } from './potLabel'

interface PotControlsProps {
  pots: GameSave['pots']
  largePot: boolean
  bench: GameSave['bench']
  now: number
  seeds: GameSave['seedCounts']
  tool: Tool | null
  starterTarget?: PotId
  onPot: (id: PotId) => void
}

export function PotControls({
  pots,
  largePot,
  bench,
  now,
  seeds,
  tool,
  starterTarget,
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
        if (pot === undefined || isPotBlockedByBench({ bench }, id)) return null
        const { x, controls } = potLayout(id, largePot)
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
          (!starterTarget || starterTarget === id) &&
          seedsForPot(seeds, id, largePot).length > 0
        return (
          <button
            key={id}
            type="button"
            className="pot-button"
            data-hanging={isHanging(id) || undefined}
            data-starter-target={starterTarget === id || undefined}
            title={pot && tool === null ? status : undefined}
            aria-label={`${potLabel(id, t, largePot)}${pot ? `: ${status}` : starterTarget === id ? `: ${t('Gieo Cúc Rosie')}` : ''}`}
            style={{
              left: `${(x / stageWidth) * 100}%`,
              top: `${(controls.top / stageHeight) * 100}%`,
              width: `${(controls.width / stageWidth) * 100}%`,
              height: `${(controls.height / stageHeight) * 100}%`,
            }}
            onClick={() => onPot(id)}
          >
            {hint && (
              <span className="pot-hint">
                {starterTarget === id ? t('Gieo Cúc Rosie') : t('Chạm để gieo')}
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
