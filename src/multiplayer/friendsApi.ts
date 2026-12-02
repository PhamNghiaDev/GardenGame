import type { SupabaseClient } from '@supabase/supabase-js'
import type { PlantId } from '../game/config/plants'
import type { GiftTransfer } from '../game/types'
import type { GardenPreview } from '../game/systems/gardenPreview'

export type FriendKind = 'incoming' | 'outgoing' | 'friend'
export type LookupKind = FriendKind | 'available' | 'self' | 'not-found'

export interface FriendEntry {
  id: string
  code: string
  kind: FriendKind
}

export interface Mailbox {
  code: string
  entries: FriendEntry[]
}

export interface PlantGift {
  id: string
  plantId: PlantId
  senderCode: string
}

export type FriendGarden =
  | { status: 'unavailable' | 'not-shared' }
  | { status: 'ready'; garden: GardenPreview }

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

const authStorageKey =
  url && key && URL.canParse(url)
    ? `balcony-garden-auth:${new URL(url).host}`
    : undefined
export const friendsConfigured = authStorageKey !== undefined

let connection: Promise<SupabaseClient> | undefined

async function getClient() {
  if (!url || !key) throw new Error('Missing Supabase configuration')
  connection ??= import('@supabase/supabase-js')
    .then(({ createClient }) =>
      createClient(url, key, {
        auth: { storageKey: authStorageKey },
      }),
    )
    .catch((error: unknown) => {
      connection = undefined
      throw error
    })
  return connection
}

let joining: Promise<void> | undefined

async function rpc<T>(name: string, args?: Record<string, string | boolean>) {
  const client = await getClient()
  if (!joining) {
    async function ensureSession() {
      const { data, error } = await client.auth.getSession()
      if (error) throw error
      if (data.session) return
      const { error: signInError } = await client.auth.signInAnonymously()
      if (signInError) throw signInError
    }
    joining = navigator.locks
      ? navigator.locks.request(`balcony-garden-join:${url}`, ensureSession)
      : ensureSession()
  }
  const pending = joining
  try {
    await pending
  } finally {
    if (joining === pending) joining = undefined
  }

  const { data, error } = await client.rpc(name, args)
  if (error) throw error
  return data as T
}

export async function publishGardenPreview(garden: GardenPreview) {
  // Players who have never joined the mailbox can keep the entire game offline.
  if (!authStorageKey || !localStorage.getItem(authStorageKey)) return false
  const client = await getClient()
  const { data, error } = await client.auth.getSession()
  if (error) throw error
  if (!data.session) return false
  const result = await client.rpc('publish_garden_preview', { preview: garden })
  if (result.error) throw result.error
  return result.data === true
}

export function readFriendGarden(friendshipId: string, signal: AbortSignal) {
  return getClient().then(async (client) => {
    const { data, error } = await client
      .rpc('visit_friend_garden_v2', { friendship_id: friendshipId })
      .abortSignal(signal)
    if (error) throw error
    return data as FriendGarden
  })
}

export function normalizeFriendCode(code: string) {
  return code.replace(/[\s-]/g, '').toUpperCase()
}

export function readMailbox() {
  return rpc<Mailbox>('garden_mailbox')
}

export function findPlayer(code: string) {
  return rpc<LookupKind>('find_garden_player', { friend_code: code })
}

export function sendInvite(code: string) {
  return rpc<null>('send_garden_invite', { friend_code: code })
}

export function respondToInvite(id: string, accept: boolean) {
  return rpc<null>('respond_garden_invite', {
    invite_id: id,
    accept_invite: accept,
  })
}

export function removeFriend(id: string) {
  return rpc<null>('remove_garden_friend', { friendship_id: id })
}

export function readPlantGifts() {
  return rpc<PlantGift[]>('garden_plant_gifts_v2')
}

export function transferPlantGift(transfer: GiftTransfer) {
  const common = {
    request_id: transfer.operationId,
    account_code: transfer.accountCode,
    gift_plant: transfer.plantId,
  }
  type Receipt = 'done' | 'unavailable' | 'wrong-account'
  return transfer.kind === 'send'
    ? rpc<Receipt>('send_garden_plant_gift', {
        ...common,
        target_friendship_id: transfer.friendshipId,
      })
    : rpc<Receipt>('claim_garden_plant_gift', {
        ...common,
        target_gift_id: transfer.giftId,
      })
}
