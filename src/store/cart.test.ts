import { describe, expect, it } from 'vitest'
import { createInitialSave } from './save'
import {
  addToCart,
  cartTotal,
  checkout,
  removeFromCart,
  type CartItem,
  type CartLine,
} from '../game/systems/cart'

const rosie: CartItem = { kind: 'seed', id: 'rosie' }
const rich = () => ({ ...createInitialSave(), coins: 1_000 })

function fill(save = rich(), ...items: CartItem[]) {
  return items.reduce<CartLine[]>(
    (cart, item) => addToCart(save, cart, item),
    [],
  )
}

describe('cart', () => {
  it('stacks seeds and removes them one at a time', () => {
    const cart = fill(rich(), rosie, rosie)
    expect(cart).toEqual([{ item: rosie, quantity: 2 }])
    expect(cartTotal(cart)).toBe(40)
    expect(removeFromCart(cart, rosie)).toEqual([{ item: rosie, quantity: 1 }])
    expect(removeFromCart(removeFromCart(cart, rosie), rosie)).toEqual([])
  })

  it('never holds more than the shop can sell', () => {
    const pot: CartItem = { kind: 'hanging-pot' }
    expect(fill(rich(), pot, pot, pot, pot)[0]?.quantity).toBe(3)
    const curtain: CartItem = { kind: 'curtain' }
    expect(fill(rich(), curtain, curtain)[0]?.quantity).toBe(1)
    expect(fill(rich(), { kind: 'seed', id: 'pothos' })).toEqual([])
  })

  it('pays for everything at once', () => {
    const save = rich()
    const result = checkout(save, fill(save, rosie, rosie, { kind: 'curtain' }))
    expect(result).toMatchObject({
      kind: 'paid',
      save: {
        coins: 1_000 - 40 - 120,
        curtain: 'installed',
        seedCounts: { rosie: 2 },
      },
    })
  })

  it('buys nothing when the total is too high', () => {
    const save = createInitialSave()
    const cart = fill(save, rosie, { kind: 'curtain' })
    expect(checkout(save, cart)).toEqual({ kind: 'low-coins' })
  })

  it('rejects an order that is no longer available', () => {
    const save = rich()
    const cart = fill(save, { kind: 'curtain' })
    expect(checkout({ ...save, curtain: 'stored' }, cart)).toEqual({
      kind: 'unavailable',
    })
    expect(checkout(save, [])).toEqual({ kind: 'unavailable' })
  })
})
