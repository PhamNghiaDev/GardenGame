import { create } from 'zustand'
import type { CatAction, CatSeats } from '../game/config/pets'
import type { CatPrey } from '../game/systems/catChase'
import type { GameSave } from '../game/types'
import {
  claimCatYarnBond,
  pauseCat,
  resumeCat,
  updateCatChase,
  updateCatFlowerVisit,
  updateCatSeats,
  updateCatYarn,
  type CatRoutine,
} from '../game/systems/pets'
import { useGameStore } from './gameStore'

interface UiStore {
  isCompact: boolean
  setCompact: (isCompact: boolean) => void
  catRoutine: CatRoutine
  resetCatRoutine: () => void
  trackCatActivities: (
    now: number,
    prey: CatPrey | null | undefined,
    pots: GameSave['pots'] | undefined,
    canPlayYarn: boolean,
    seats: CatSeats,
    reducedMotion: boolean,
  ) => CatRoutine
  interactWithCat: (now: number, action: CatAction | 'open' | 'close') => void
}

export const useUiStore = create<UiStore>((set, get) => ({
  isCompact: false,
  setCompact: (isCompact) => set({ isCompact }),
  catRoutine: { offsetMs: 0 },
  resetCatRoutine: () => set({ catRoutine: { offsetMs: 0 } }),
  trackCatActivities: (now, prey, pots, canPlayYarn, seats, reducedMotion) => {
    const current = get().catRoutine
    const withSeats = updateCatSeats(current, now, seats, reducedMotion)
    const credited = canPlayYarn ? claimCatYarnBond(withSeats, now) : withSeats
    const yarn = updateCatYarn(credited, now, canPlayYarn)
    const catRoutine = updateCatFlowerVisit(
      updateCatChase(yarn, now, prey),
      now,
      pots,
    )
    if (catRoutine !== current) set({ catRoutine })
    if (credited !== withSeats) useGameStore.getState().awardCatBond('yarn')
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
