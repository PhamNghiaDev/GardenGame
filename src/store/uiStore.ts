import { create } from 'zustand'
import type { CatAction } from '../game/config/pets'
import type { CatPrey } from '../game/systems/catChase'
import type { GameSave } from '../game/types'
import {
  claimCatYarnBond,
  pauseCat,
  recordCatStoolPlacement,
  resumeCat,
  updateCatChase,
  updateCatFlowerVisit,
  updateCatYarn,
  type CatRoutine,
} from '../game/systems/pets'
import { useGameStore } from './gameStore'

interface UiStore {
  isCompact: boolean
  setCompact: (isCompact: boolean) => void
  catRoutine: CatRoutine
  resetCatRoutine: () => void
  recordStoolPlacement: (now: number) => void
  trackCatActivities: (
    now: number,
    prey: CatPrey | null | undefined,
    pots: GameSave['pots'] | undefined,
    canPlayYarn: boolean,
  ) => CatRoutine
  interactWithCat: (now: number, action: CatAction | 'open' | 'close') => void
}

export const useUiStore = create<UiStore>((set, get) => ({
  isCompact: false,
  setCompact: (isCompact) => set({ isCompact }),
  catRoutine: { offsetMs: 0 },
  resetCatRoutine: () => set({ catRoutine: { offsetMs: 0 } }),
  recordStoolPlacement: (now) =>
    set(({ catRoutine }) => ({
      catRoutine: recordCatStoolPlacement(catRoutine, now),
    })),
  trackCatActivities: (now, prey, pots, canPlayYarn) => {
    const current = get().catRoutine
    const credited = canPlayYarn ? claimCatYarnBond(current, now) : current
    const yarn = updateCatYarn(credited, now, canPlayYarn)
    const catRoutine = updateCatFlowerVisit(
      updateCatChase(yarn, now, prey),
      now,
      pots,
    )
    if (catRoutine !== current) set({ catRoutine })
    if (credited !== current) useGameStore.getState().awardCatBond('yarn')
    return catRoutine
  },
  interactWithCat: (now, action) => {
    const current = get().catRoutine
    const menuOpen = !!current.interaction && !current.interaction.action
    if (action !== 'open' && !menuOpen) return
    const catRoutine =
      action === 'close'
        ? resumeCat(current, now)
        : pauseCat(current, now, action === 'open' ? undefined : action)
    if (catRoutine !== current) set({ catRoutine })
    if (
      (action === 'pet' || action === 'feed') &&
      catRoutine.interaction?.action === action &&
      catRoutine.interaction.startedAt === now
    )
      useGameStore.getState().awardCatBond(action)
  },
}))
