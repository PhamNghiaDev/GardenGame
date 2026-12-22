import { placeSpare, type Layout, type Point } from '../game/systems/layout'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PlantId } from '../game/config/plants'
import type { GameSave, PotId, Tool } from '../game/types'
import {
  buySeed,
  buyShopCart,
  sellFlower,
  usePot,
} from '../game/systems/garden'
import type { GardenResult, ShopCart } from '../game/systems/garden'
import { recordGrowth } from '../game/systems/growth'
import {
  createInitialSave,
  migrateSave,
  readGameSave,
  SAVE_KEY,
  SAVE_VERSION,
  saveStorage,
} from './save'

interface GameStore {
  save: GameSave
  placePot: (legacy: Layout, cursor: Point) => boolean
  movePot: (positions: Layout) => void
  setMuted: (muted: boolean) => void
  buy: (id: PlantId) => GardenResult
  buyCart: (cart: ShopCart) => GardenResult
  sell: (id: PlantId) => GardenResult
  interact: (
    id: PotId,
    tool: Tool | null,
    now: number,
    seed?: PlantId,
  ) => GardenResult
  checkpoint: (now: number, force?: boolean) => void
}

let canWriteSave = false

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => {
      function commit(result: GardenResult) {
        if ('save' in result) set({ save: result.save })
        return result
      }

      return {
        save: createInitialSave(),
        placePot: (legacy, cursor) => {
          const prev = get().save
          const save = placeSpare(prev, legacy, cursor)
          if (save === prev) return false
          set({ save })
          return true
        },
        movePot: (positions) =>
          set(({ save }) => ({ save: { ...save, positions } })),
        setMuted: (muted) =>
          set(({ save }) => ({ save: { ...save, audioMuted: muted } })),
        buy: (id) => commit(buySeed(get().save, id)),
        buyCart: (cart) => commit(buyShopCart(get().save, cart)),
        sell: (id) => commit(sellFlower(get().save, id)),
        interact: (id, tool, now, seed) =>
          commit(usePot(get().save, id, tool, now, seed)),
        checkpoint: (now, force = false) => {
          const current = get().save
          const save = recordGrowth(current, now, force)
          if (save !== current) set({ save })
        },
      }
    },
    {
      name: SAVE_KEY,
      version: SAVE_VERSION,
      storage: {
        ...saveStorage,
        setItem: (key, value) => {
          if (canWriteSave) return saveStorage.setItem(key, value)
        },
      },
      partialize: ({ save }) => save,
      migrate: migrateSave,
      merge: (persisted, current) => {
        const save =
          persisted === undefined ? current.save : readGameSave(persisted)
        canWriteSave = true
        return { ...current, save }
      },
      onRehydrateStorage: () => {
        canWriteSave = false
        return (_state, error) => {
          if (error)
            console.warn(
              'Không đọc được save. Dữ liệu trong bộ nhớ trình duyệt được giữ lại.',
              error,
            )
        }
      },
    },
  ),
)
