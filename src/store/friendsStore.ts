import { create } from 'zustand'
import {
  findPlayer,
  friendsConfigured,
  normalizeFriendCode,
  readMailbox,
  removeFriend,
  respondToInvite,
  sendInvite,
  type LookupKind,
  type Mailbox,
} from '../multiplayer/friendsApi'

type Action = 'refresh' | 'find' | 'send' | 'respond' | 'remove'
type FriendError = 'not-configured' | 'bad-code' | 'connection'

interface FriendsStore {
  mailbox: Mailbox | null
  match: { code: string; kind: LookupKind } | null
  busy: Action | null
  error: FriendError | null
  refresh: (quiet?: boolean) => Promise<boolean>
  find: (code: string) => Promise<boolean>
  send: (code: string) => Promise<boolean>
  respond: (id: string, accept: boolean) => Promise<boolean>
  remove: (id: string) => Promise<boolean>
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

  return {
    mailbox: null,
    match: null,
    busy: null,
    error: null,
    refresh: (quiet = false) =>
      run(
        'refresh',
        async () => {
          updateMailbox(await readMailbox())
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
  }
})
