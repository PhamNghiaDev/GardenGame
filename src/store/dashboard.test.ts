import { expect, it, vi } from 'vitest'

it('keeps old activity out of unread mail and preserves contacts', async () => {
  const old = ['bought', 'sold', 'harvested'].map((kind) => ({
    kind,
    plantId: 'rosie',
    read: false,
    at: 1,
  }))
  const friend = { kind: 'friend', name: 'An', read: true, at: 2 }
  const state = { friends: ['An'], letters: [friend, ...old] }
  vi.stubGlobal('window', globalThis)
  vi.stubGlobal('localStorage', {
    getItem: () => JSON.stringify({ state, version: 0 }),
    setItem: vi.fn(),
  })
  try {
    const { useDashboard } = await import('./dashboard')
    const get = useDashboard.getState
    expect(get().letters).toEqual([friend])
    expect(get().archivedActivity).toEqual(old)
    expect(get().friends).toEqual(['An'])
    get().add('Mai')
    for (const kind of [
      'friendGift',
      'friendInvite',
      'event',
      'developerGift',
      'developerNotice',
      'loginReward',
    ] as const) {
      get().notify({ kind, name: 'Test' })
    }
    expect(get().letters.filter((l) => !l.read)).toHaveLength(7)
    get().read()
    expect(get().letters.every((l) => l.read)).toBe(true)
    get().clear()
    expect(get().letters).toEqual([])
    expect(get().archivedActivity).toEqual(old)
  } finally {
    vi.unstubAllGlobals()
  }
})
