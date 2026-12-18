import {
  checkout,
  type CartLine,
  type CheckoutResult,
} from '../game/systems/cart'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { validVolume, type AudioChannel } from '../game/config/audio'
import { validResolution, type Resolution } from '../game/config/display'
import type { PlantId } from '../game/config/plants'
import type { FloorDecoration } from '../game/config/economy'
import type { CatBondAction } from '../game/config/catBond'
import type { SceneId } from '../game/config/scenes'
import type { GameSave, PlantedPot, PotId, Tool } from '../game/types'
import {
  buyCurtain,
  buyFloorDecoration,
  setFloorDecorationPlaced,
  chooseScene,
  buySeed,
  claimStarterSeed,
  unlockPlant,
  buyLamp,
  buyHangingPot,
  buyLargePot,
  buyHydroponicTube,
  sellFlower,
  setCurtainInstalled,
  uprootPlant,
  usePot,
} from '../game/systems/garden'
import type { GardenResult } from '../game/systems/garden'
import { recordGrowth } from '../game/systems/growth'
import { getCatBondAfterAction } from '../game/systems/catBond'
import { clearButterflyVisit } from './butterflyVisit'
import {
  createInitialSave,
  giftRevisionIsCurrent,
  migrateSave,
  readGameSave,
  SAVE_KEY,
  SAVE_VERSION,
  saveStorage,
  writeGiftSave,
  writeRestartedSave,
} from './save'

interface GameStore {
  save: GameSave
  restartGarden: () => boolean
  updateGift: (update: (save: GameSave) => GameSave | undefined) => boolean
  setDaylight: (daylight: GameSave['daylight']) => void
  setLanguage: (language: GameSave['language']) => void
  setResolution: (resolution: Resolution) => void
  setMuted: (muted: boolean) => void
  setVolume: (channel: AudioChannel, volume: number) => void
  buyLamp: (hook: GameSave['lamps'][number]) => GardenResult
  buyCurtain: () => GardenResult
  buyFloorDecoration: (decoration: FloorDecoration) => GardenResult
  setFloorDecorationPlaced: (
    decoration: FloorDecoration,
    placed: boolean,
  ) => GardenResult
  chooseScene: (scene: SceneId) => GardenResult
  setCurtainInstalled: (installed: boolean) => GardenResult
  buyPot: () => GardenResult
  buyLargePot: () => GardenResult
  buyHydroponicTube: () => GardenResult
  claimStarterSeed: () => boolean
  checkout: (cart: readonly CartLine[]) => CheckoutResult['kind']
  buy: (id: PlantId) => GardenResult
  unlock: (id: PlantId) => GardenResult
  sell: (id: PlantId) => GardenResult
  interact: (
    id: PotId,
    tool: Tool | null,
    now: number,
    seed?: PlantId,
  ) => GardenResult
  uproot: (id: PotId, pot: PlantedPot, now: number) => GardenResult
  checkpoint: (now: number, force?: boolean) => void
  awardCatBond: (action: CatBondAction) => void
}

let canWriteSave = false

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => {
      function syncGiftRevision() {
        if (!giftRevisionIsCurrent(get().save))
          void useGameStore.persist.rehydrate()
      }

      function commit(result: GardenResult) {
        if ('save' in result && result.save !== get().save)
          set({ save: result.save })
        return result
      }

      return {
        save: createInitialSave(),
        restartGarden: () => {
          syncGiftRevision()
          if (get().save.giftTransfer) return false
          const save = createInitialSave()
          try {
            writeRestartedSave(save)
          } catch (error) {
            console.warn('Không lưu được vườn mới.', error)
            return false
          }
          clearButterflyVisit()
          // Explicit restart can replace a save that failed validation on load.
          canWriteSave = true
          set({ save })
          return true
        },
        updateGift: (update) => {
          syncGiftRevision()
          if (!canWriteSave) throw new Error('Garden save cannot be written')
          const current = get().save
          const save = update(current)
          if (!save) return false
          writeGiftSave(save, current)
          set({ save })
          return true
        },
        setDaylight: (daylight) =>
          set(({ save }) => ({ save: { ...save, daylight } })),
        setLanguage: (language) =>
          set(({ save }) => ({ save: { ...save, language } })),
        setResolution: (resolution) => {
          if (
            !validResolution(resolution) ||
            get().save.resolution === resolution
          )
            return
          set(({ save }) => ({ save: { ...save, resolution } }))
        },
        setMuted: (muted) =>
          set(({ save }) => ({ save: { ...save, audioMuted: muted } })),
        setVolume: (channel, volume) => {
          if (!validVolume(volume) || get().save.audio[channel] === volume)
            return
          set(({ save }) => ({
            save: { ...save, audio: { ...save.audio, [channel]: volume } },
          }))
        },
        buyLamp: (hook) => commit(buyLamp(get().save, hook)),
        buyCurtain: () => {
          syncGiftRevision()
          return commit(buyCurtain(get().save))
        },
        setCurtainInstalled: (installed) => {
          syncGiftRevision()
          return commit(setCurtainInstalled(get().save, installed))
        },
        buyPot: () => commit(buyHangingPot(get().save)),
        buyLargePot: () => {
          syncGiftRevision()
          return commit(buyLargePot(get().save))
        },
        buyHydroponicTube: () => {
          syncGiftRevision()
          return commit(buyHydroponicTube(get().save))
        },
        buyFloorDecoration: (decoration) => {
          syncGiftRevision()
          return commit(buyFloorDecoration(get().save, decoration))
        },
        setFloorDecorationPlaced: (decoration, placed) => {
          syncGiftRevision()
          return commit(
            setFloorDecorationPlaced(get().save, decoration, placed),
          )
        },
        chooseScene: (scene) => {
          syncGiftRevision()
          return commit(chooseScene(get().save, scene))
        },
        claimStarterSeed: () => {
          syncGiftRevision()
          const current = get().save
          const save = claimStarterSeed(current)
          if (save === current) return false
          set({ save })
          return true
        },
        checkout: (cart) => {
          syncGiftRevision()
          const result = checkout(get().save, cart)
          if (result.kind === 'paid') set({ save: result.save })
          return result.kind
        },
        buy: (id) => commit(buySeed(get().save, id)),
        unlock: (id) => {
          syncGiftRevision()
          return commit(unlockPlant(get().save, id))
        },
        sell: (id) => {
          syncGiftRevision()
          return commit(sellFlower(get().save, id))
        },
        interact: (id, tool, now, seed) => {
          syncGiftRevision()
          return commit(usePot(get().save, id, tool, now, seed))
        },
        uproot: (id, pot, now) => {
          syncGiftRevision()
          return commit(uprootPlant(get().save, id, pot, now))
        },
        checkpoint: (now, force = false) => {
          const current = get().save
          const save = recordGrowth(current, now, force)
          if (save !== current) set({ save })
        },
        awardCatBond: (action) => {
          syncGiftRevision()
          const save = get().save
          const catBond = getCatBondAfterAction(save, action)
          if (catBond !== save.catBond) set({ save: { ...save, catBond } })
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
