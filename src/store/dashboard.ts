import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PlantId } from '../game/config/plants'

type Event =
  | { kind: 'harvested' | 'bought' | 'sold'; plantId: PlantId }
  | { kind: 'friend'; name: string }
type Letter = Event & { at: number; read: boolean }
export type Profile = {
  name: string
  resolution: number
  avatar: PlantId | null
}

interface Dashboard {
  profile: Profile
  friends: string[]
  letters: Letter[]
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
      notify: (event) =>
        set(({ letters }) => ({
          letters: [
            { ...event, at: Date.now(), read: false },
            ...letters,
          ].slice(0, 100),
        })),
      read: (letter) =>
        set(({ letters }) => ({
          letters: letters.map((l) =>
            !letter || letter === l ? { ...l, read: true } : l,
          ),
        })),
      clear: () => set({ letters: [] }),
    }),
    { name: 'balcony-garden:dashboard:v1' },
  ),
)
