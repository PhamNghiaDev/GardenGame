import { create } from 'zustand'
import { reserveGift, settleGift } from '../game/systems/gifts'
import type { GiftTransfer, PlantedPot, PotId } from '../game/types'
import {
  findPlayer,
  friendsConfigured,
  normalizeFriendCode,
  readFriendGarden,
  readMailbox,
  readPlantGifts,
  removeFriend,
  respondToInvite,
  sendInvite,
  transferPlantGift,
  type LookupKind,
  type Mailbox,
  type PlantGift,
} from '../multiplayer/friendsApi'
import { useGameStore } from './gameStore'
import { giftRevisionIsCurrent } from './save'

type Action = 'refresh' | 'find' | 'send' | 'respond' | 'remove' | 'gift'
type FriendError =
  | 'not-configured'
  | 'bad-code'
  | 'connection'
  | 'gift-unavailable'
  | 'gift-account'
  | 'gift-storage'
type GiftChoice =
  | { kind: 'send'; friendshipId: string; potId: PotId; plant: PlantedPot }
  | { kind: 'claim'; gift: PlantGift; potId: PotId | null }

interface FriendsStore {
  mailbox: Mailbox | null
  gifts: PlantGift[]
  match: { code: string; kind: LookupKind } | null
  busy: Action | null
  error: FriendError | null
  refresh: (quiet?: boolean) => Promise<boolean>
  find: (code: string) => Promise<boolean>
  send: (code: string) => Promise<boolean>
  respond: (id: string, accept: boolean) => Promise<boolean>
  remove: (id: string) => Promise<boolean>
  sendGift: (
    friendshipId: string,
    potId: PotId,
    plant: PlantedPot,
  ) => Promise<boolean>
  claimGift: (gift: PlantGift, potId: PotId | null) => Promise<boolean>
  retryGift: () => Promise<boolean>
  visitGarden: typeof readFriendGarden
}

export const useFriendsStore = create<FriendsStore>((set, get) => {
  function updateMailbox(mailbox: Mailbox) {
    const match = get().match
    if (!match) {
      set({ mailbox })
      return
    }
    const entry = mailbox.entries.find(({ code }) => code === match.code)
    const kind =
      entry?.kind ??
      (match.kind === 'incoming' ||
      match.kind === 'outgoing' ||
      match.kind === 'friend'
        ? 'available'
        : match.kind)
    set({ mailbox, match: { ...match, kind } })
  }

  async function run(action: Action, work: () => Promise<void>, quiet = false) {
    if (get().busy) return false
    if (!friendsConfigured) {
      set({ error: 'not-configured' })
      return false
    }
    set({ busy: action, ...(quiet ? {} : { error: null }) })
    try {
      await work()
      return true
    } catch {
      set({ error: 'connection' })
      return false
    } finally {
      set({ busy: null })
    }
  }

  async function handleGift(choice?: GiftChoice) {
    let completed = false
    await run('gift', async () => {
      async function processGift() {
        if (!giftRevisionIsCurrent(useGameStore.getState().save)) {
          await useGameStore.persist.rehydrate()
        }
        const { save, updateGift } = useGameStore.getState()
        const accountCode = get().mailbox?.code
        let transfer = save.giftTransfer

        if (choice && !transfer && accountCode) {
          const operationId = crypto.randomUUID()
          const next: GiftTransfer =
            choice.kind === 'send'
              ? {
                  kind: 'send',
                  operationId,
                  accountCode,
                  friendshipId: choice.friendshipId,
                  potId: choice.potId,
                  plantId: choice.plant.plantId,
                  plantedAt: choice.plant.plantedAt,
                }
              : {
                  kind: 'claim',
                  operationId,
                  accountCode,
                  giftId: choice.gift.id,
                  plantId: choice.gift.plantId,
                  potId: choice.potId,
                }
          try {
            if (
              !updateGift((garden) => reserveGift(garden, next, Date.now()))
            ) {
              set({ error: 'gift-unavailable' })
              return
            }
          } catch {
            set({ error: 'gift-storage' })
            return
          }
          transfer = next
        } else if (choice || !transfer) {
          set({ error: 'gift-unavailable' })
          return
        }

        if (transfer.accountCode !== accountCode) {
          set({ error: 'gift-account' })
          return
        }
        const { operationId } = transfer
        const receipt = await transferPlantGift(transfer)
        if (receipt === 'wrong-account') {
          set({ error: 'gift-account' })
          return
        }
        try {
          if (
            !updateGift((garden) =>
              settleGift(garden, operationId, receipt === 'done', Date.now()),
            )
          )
            return
        } catch {
          set({ error: 'gift-storage' })
          return
        }
        if (receipt === 'unavailable') {
          set({ error: 'gift-unavailable' })
        } else {
          completed = true
        }
        if (transfer.kind === 'claim') {
          const { giftId } = transfer
          set(({ gifts }) => ({
            gifts: gifts.filter(({ id }) => id !== giftId),
          }))
        }
      }
      if (navigator.locks)
        await navigator.locks.request('balcony-garden-gift', processGift)
      else await processGift()
    })
    return completed
  }

  return {
    mailbox: null,
    gifts: [],
    match: null,
    busy: null,
    error: null,
    refresh: (quiet = false) =>
      run(
        'refresh',
        async () => {
          const [mailbox, gifts] = await Promise.all([
            readMailbox(),
            readPlantGifts(),
          ])
          updateMailbox(mailbox)
          set({ gifts })
          if (get().error === 'connection' && quiet) set({ error: null })
        },
        quiet,
      ),
    find: (query) =>
      run('find', async () => {
        const code = normalizeFriendCode(query)
        set({ match: null })
        if (!/^[A-F0-9]{12}$/.test(code)) {
          set({ error: 'bad-code' })
          return
        }
        set({ match: { code, kind: await findPlayer(code) } })
      }),
    send: (code) =>
      run('send', async () => {
        await sendInvite(code)
        updateMailbox(await readMailbox())
      }),
    respond: (id, accept) =>
      run('respond', async () => {
        await respondToInvite(id, accept)
        updateMailbox(await readMailbox())
      }),
    remove: (id) =>
      run('remove', async () => {
        await removeFriend(id)
        const mailbox = get().mailbox
        if (mailbox) {
          updateMailbox({
            ...mailbox,
            entries: mailbox.entries.filter((entry) => entry.id !== id),
          })
        }
      }),
    sendGift: (friendshipId, potId, plant) =>
      handleGift({ kind: 'send', friendshipId, potId, plant }),
    claimGift: (gift, potId) => handleGift({ kind: 'claim', gift, potId }),
    retryGift: () => handleGift(),
    visitGarden: readFriendGarden,
  }
})
