import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const OWNER_NAME_MAX = 16

interface ProfileStore {
  ownerName: string
  setOwnerName: (ownerName: string) => void
}

// Kept apart from the garden save so naming the gardener needs no save migration.
export const useProfileStore = create<ProfileStore>()(
  persist(
    (set) => ({
      ownerName: '',
      setOwnerName: (ownerName) =>
        set({ ownerName: ownerName.slice(0, OWNER_NAME_MAX) }),
    }),
    { name: 'balcony-garden-profile' },
  ),
)
