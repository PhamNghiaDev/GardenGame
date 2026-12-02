import { describe, expect, it } from 'vitest'
import { DEFAULT_AUDIO } from '../config/audio'
import { DEFAULT_DAYLIGHT } from '../config/daylight'
import { DEFAULT_RESOLUTION } from '../config/display'
import { STARTER_PLANT, STARTING_COINS } from '../config/economy'
import { PLANTS } from '../config/plants'
import type { GameSave, GiftTransfer } from '../types'
import { buyFloorDecoration, setFloorDecorationPlaced, usePot } from './garden'
import {
  giftablePlants,
  giftPlantingSlots,
  reserveGift,
  settleGift,
} from './gifts'
import { getPlantStage } from './growth'

const now = 200_000

function freshGarden(): GameSave {
  return {
    scene: 'original',
    ownedScenes: ['original'],
    daylight: DEFAULT_DAYLIGHT,
    language: 'vi',
    resolution: DEFAULT_RESOLUTION,
    lamps: [],
    curtain: 'not-owned',
    stool: 'not-owned',
    teaTable: 'not-owned',
    yarnBall: 'not-owned',
    bench: 'not-owned',
    catBond: 0,
    largePot: false,
    coins: STARTING_COINS,
    seedCounts: {},
    harvestCounts: {},
    unlockedPlantIds: [STARTER_PLANT],
    starterStep: 'offer',
    pots: { left: null, center: null, right: null },
    audio: DEFAULT_AUDIO,
    audioMuted: false,
  }
}
const send = {
  kind: 'send',
  operationId: '10000000-0000-4000-8000-000000000001',
  accountCode: 'AAAAAAAAAAAA',
  friendshipId: '20000000-0000-4000-8000-000000000001',
  plantId: 'rosie',
  potId: 'left',
  plantedAt: now - PLANTS.rosie.matureAfterMs,
} as const satisfies GiftTransfer

const claim = {
  kind: 'claim',
  operationId: '10000000-0000-4000-8000-000000000002',
  accountCode: 'BBBBBBBBBBBB',
  giftId: send.operationId,
  plantId: 'pothos',
  potId: 'hanging',
} as const satisfies GiftTransfer

describe('gifting plants', () => {
  it.each([
    ['dwarf-orange', 'center'],
    ['lettuce', 'hydroponic'],
  ] as const)(
    'gifts mature %s and lets the recipient harvest it or replant it in %s',
    (plantId, potId) => {
      const plantedAt = now - PLANTS[plantId].matureAfterMs
      const sender = { ...freshGarden(), largePot: true }
      sender.pots[potId] = { plantId, plantedAt }
      const offer = { ...send, plantId, potId, plantedAt }
      expect(giftablePlants(sender, now - 1)).toEqual([])
      expect(reserveGift(sender, offer, now - 1)).toBeUndefined()
      expect(giftablePlants(sender, now)).toEqual([
        { potId, plant: sender.pots[potId] },
      ])
      const outgoing = reserveGift(sender, offer, now)!
      expect(usePot(outgoing, potId, 'shovel', now).kind).toBe('gift-pending')
      expect(
        settleGift(outgoing, offer.operationId, true, now)?.pots[potId],
      ).toBeNull()

      const receiver = freshGarden()
      const incoming = { ...claim, plantId, potId }
      expect(giftPlantingSlots(receiver, plantId)).toEqual([])
      expect(reserveGift(receiver, incoming, now)).toBeUndefined()
      const harvest = reserveGift(receiver, { ...incoming, potId: null }, now)!
      const collected = settleGift(harvest, incoming.operationId, true, now)!
      expect(collected.harvestCounts[plantId]).toBe(1)
      expect(collected.pots).toEqual(receiver.pots)
      expect(
        settleGift(collected, incoming.operationId, true, now),
      ).toBeUndefined()

      receiver.largePot = true
      receiver.pots.hydroponic = null
      expect(giftPlantingSlots(receiver, plantId)).toEqual([potId])
      expect(
        reserveGift(receiver, { ...incoming, potId: 'left' }, now),
      ).toBeUndefined()
      const reserved = reserveGift(receiver, incoming, now)!
      const replanted = settleGift(reserved, incoming.operationId, true, now)!
      expect(getPlantStage(replanted.pots[potId]!, now)).toBe('mature')
      expect(replanted.harvestCounts[plantId]).toBeUndefined()
      expect(giftPlantingSlots(replanted, plantId)).toEqual([])
    },
  )

  it('keeps the bench and pending gift from occupying the left pot together', () => {
    const gift = { ...claim, plantId: 'rosie', potId: 'left' } as const
    const stored = { ...freshGarden(), bench: 'stored' } as const
    const pending = reserveGift(stored, gift, now)
    if (!pending) throw new Error('Expected a pending gift')
    expect(setFloorDecorationPlaced(pending, 'bench', true).kind).toBe(
      'bench-needs-empty-pot',
    )
    const purchase = buyFloorDecoration(
      { ...pending, bench: 'not-owned', coins: 500 },
      'bench',
    )
    expect('save' in purchase && purchase.save.bench).toBe('stored')
    const placed = { ...stored, bench: 'installed' } as const
    expect(giftPlantingSlots(placed, 'rosie')).toEqual(['center', 'right'])
    expect(reserveGift(placed, gift, now)).toBeUndefined()
  })

  it('offers only mature plants in a pot and protects the chosen plant until confirmation', () => {
    const save = freshGarden()
    save.pots.left = { plantId: 'rosie', plantedAt: send.plantedAt }
    save.pots.center = { plantId: 'rosie', plantedAt: now }
    save.harvestCounts.rosie = 3
    expect(giftablePlants(save, now).map(({ potId }) => potId)).toEqual([
      'left',
    ])
    expect(reserveGift(save, send, now - 1)).toBeUndefined()
    expect(reserveGift(save, { ...send, potId: 'right' }, now)).toBeUndefined()
    const pending = reserveGift(save, send, now)!
    expect(usePot(pending, 'left', 'shovel', now).kind).toBe('gift-pending')
    expect(reserveGift(pending, send, now)).toBeUndefined()
    expect(settleGift(pending, send.operationId, false, now)?.pots).toEqual(
      save.pots,
    )

    const completed = settleGift(pending, send.operationId, true, now)!
    expect(completed.pots.left).toBeNull()
    expect(completed.pots.center).toEqual(save.pots.center)
    expect(completed.harvestCounts).toEqual(save.harvestCounts)
    expect(settleGift(completed, send.operationId, true, now)).toBeUndefined()
  })

  it('replants a gift only in a suitable empty unlocked pot and keeps it mature', () => {
    const save = freshGarden()
    expect(giftPlantingSlots(save, 'pothos')).toEqual([])
    expect(reserveGift(save, claim, now)).toBeUndefined()
    expect(
      reserveGift(save, { ...claim, potId: 'center' }, now),
    ).toBeUndefined()
    save.pots.hanging = null
    expect(giftPlantingSlots(save, 'pothos')).toEqual(['hanging'])
    const pending = reserveGift(save, claim, now)!
    expect(usePot(pending, 'hanging', null, now).kind).toBe('gift-pending')
    const grown = settleGift(pending, claim.operationId, true, now)!
    expect(getPlantStage(grown.pots.hanging!, now - 1000)).toBe('mature')
    expect(grown.harvestCounts).toEqual({})
    expect(reserveGift(grown, claim, now)).toBeUndefined()
  })

  it('harvests a gift exactly once even without a compatible pot', () => {
    const save = freshGarden()
    const pending = reserveGift(save, { ...claim, potId: null }, now)!
    const collected = settleGift(pending, claim.operationId, true, now)!
    expect(collected.harvestCounts).toEqual({ pothos: 1 })
    expect(collected.pots).toEqual(save.pots)
    expect(collected.coins).toBe(save.coins)
    expect(settleGift(collected, claim.operationId, true, now)).toBeUndefined()
    expect(
      reserveGift(collected, { ...claim, potId: null }, now),
    ).toBeUndefined()
  })
})
