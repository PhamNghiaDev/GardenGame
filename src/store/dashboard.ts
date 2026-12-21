import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PlantId } from '../game/config/plants'

const mailKinds = [
  'friendGift',
  'friendInvite',
  'friend',
  'event',
  'developerGift',
  'developerNotice',
  'loginReward',
] as const

type Event = { kind: (typeof mailKinds)[number]; name: string }
type Letter = Event & { at: number; read: boolean }

function isMail(value: unknown): value is Letter {
  if (!value || typeof value !== 'object') return false
  const entry = value as Partial<Letter>
  return (
    mailKinds.some((kind) => kind === entry.kind) &&
    typeof entry.name === 'string' &&
    typeof entry.at === 'number' &&
    typeof entry.read === 'boolean'
  )
}

export type Profile = {
  name: string
  resolution: number
  avatar: PlantId | null
}

interface Dashboard {
  profile: Profile
  friends: string[]
  letters: Letter[]
  archivedActivity: unknown[]
  configure: (profile: Profile) => void
  add: (name: string) => void
  remove: (name: string) => void
  notify: (event: Event) => void
  read: (letter?: Letter) => void
  clear: () => void
}

// Local UI data is independent of the garden save. Contacts are previews only.
export const useDashboard = create<Dashboard>()(
  persist(
    (set, get) => ({
      profile: { name: '', resolution: 1920, avatar: null },
      friends: [],
      letters: [],
      archivedActivity: [],
      configure: (profile) => set({ profile }),
      add: (name) => {
        const trimmed = name.trim()
        if (
          !trimmed ||
          get().friends.some((f) => f.toLowerCase() === trimmed.toLowerCase())
        )
          return
        set(({ friends }) => ({ friends: [trimmed, ...friends] }))
        get().notify({ kind: 'friend', name: trimmed })
      },
      remove: (name) =>
        set(({ friends }) => ({ friends: friends.filter((f) => f !== name) })),
      notify: (event) => {
        const letter = { ...event, at: Date.now(), read: false }
        if (!isMail(letter)) return
        set(({ letters }) => ({
          letters: [letter, ...letters].slice(0, 100),
        }))
      },
      read: (letter) =>
        set(({ letters }) => ({
          letters: letters.map((l) =>
            !letter || letter === l ? { ...l, read: true } : l,
          ),
        })),
      clear: () => set({ letters: [] }),
    }),
    {
      name: 'balcony-garden:dashboard:v1',
      merge: (saved, current) => {
        const data = saved as Partial<Dashboard> | undefined
        const entries = Array.isArray(data?.letters) ? data.letters : []
        return {
          ...current,
          ...data,
          letters: entries.filter(isMail).slice(0, 100),
          // Keep old activity out of the inbox without discarding local history.
          archivedActivity: [
            ...(data?.archivedActivity ?? []),
            ...entries.filter((entry) => !isMail(entry)),
          ],
        }
      },
    },
  ),
)
