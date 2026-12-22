import { expect, it } from 'vitest'
import { createInitialSave } from '../../store/save'
import { inventoryItems } from './items'

it('excludes placed pots, planted crops and the active background', () => {
  const save = createInitialSave()
  save.pots.left = { plantId: 'rosie', plantedAt: 0 }
  expect(inventoryItems(save, 'pot')).toEqual([])
  expect(inventoryItems(save, 'decoration')).toEqual([])
  expect(inventoryItems(save, 'seed')).toEqual([])
})

it('keeps seed and harvest stock separate and hides zero counts', () => {
  const save = createInitialSave()
  save.seedCounts = { rosie: 2, 'plant-2': 0 }
  save.harvestCounts = { rosie: 1 }
  expect(inventoryItems(save, 'seed')).toEqual([
    { source: 'seedCounts', id: 'rosie', count: 2 },
    { source: 'harvestCounts', id: 'rosie', count: 1 },
  ])
})

it('shows only the stack of purchased pots in the pot tab', () => {
  const save = { ...createInitialSave(), sparePots: 3 }
  expect(inventoryItems(save, 'pot')).toEqual([
    { source: 'sparePots', id: 'pot', count: 3 },
  ])
  expect(inventoryItems(save, 'seed')).toEqual([])
})
