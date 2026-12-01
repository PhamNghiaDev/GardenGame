export const CAT_BOND_MAX = 100

export const CAT_BOND_MILESTONES = [
  { points: 0, name: 'Làm quen' },
  { points: 20, name: 'Quen mặt' },
  { points: 50, name: 'Thân thiết' },
  { points: CAT_BOND_MAX, name: 'Bạn thân' },
] as const

export const CAT_BOND_GAIN = { pet: 2, feed: 3, yarn: 4 } as const
export type CatBondAction = keyof typeof CAT_BOND_GAIN
