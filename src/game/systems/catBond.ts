import {
  CAT_BOND_GAIN,
  CAT_BOND_MAX,
  CAT_BOND_MILESTONES,
  type CatBondAction,
} from '../config/catBond'
import type { GameSave } from '../types'

export function getCatBondProgress(points: number) {
  let current: (typeof CAT_BOND_MILESTONES)[number] = CAT_BOND_MILESTONES[0]
  for (const milestone of CAT_BOND_MILESTONES) {
    if (points < milestone.points) return { current, next: milestone }
    current = milestone
  }
  return { current, next: undefined }
}

export function getCatBondAfterAction(
  save: Pick<GameSave, 'catBond' | 'yarnBall'>,
  action: CatBondAction,
) {
  if (action === 'yarn' && save.yarnBall !== 'installed') return save.catBond
  return Math.min(CAT_BOND_MAX, save.catBond + CAT_BOND_GAIN[action])
}
