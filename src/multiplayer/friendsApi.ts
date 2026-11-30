import type { SupabaseClient } from '@supabase/supabase-js'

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

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

export const friendsConfigured = Boolean(url && key)

let connection: Promise<SupabaseClient> | undefined

async function getClient() {
  if (!url || !key) throw new Error('Missing Supabase configuration')
  connection ??= import('@supabase/supabase-js')
    .then(({ createClient }) =>
      createClient(url, key, {
        auth: { storageKey: `balcony-garden-auth:${new URL(url).host}` },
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
