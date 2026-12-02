import { canPlantInPot, SHARED_POT_IDS } from '../config/economy'
import { isHomeOnlyPlant, PLANTS, type PlantId } from '../config/plants'
import type { GameSave, GiftTransfer } from '../types'
import { getPlantStage } from './growth'
import { isPotBlockedByBench } from './garden'

export function giftablePlants(save: GameSave, now: number) {
  return SHARED_POT_IDS.flatMap((potId) => {
    const plant = save.pots[potId]
    return plant &&
      !isHomeOnlyPlant(plant.plantId) &&
      getPlantStage(plant, now) === 'mature' &&
      save.giftTransfer?.potId !== potId
      ? [{ potId, plant }]
      : []
  })
}

export function giftPlantingSlots(save: GameSave, plantId: PlantId) {
  if (isHomeOnlyPlant(plantId)) return []
  return SHARED_POT_IDS.filter(
    (id) =>
      save.pots[id] === null &&
      !isPotBlockedByBench(save, id) &&
      canPlantInPot(plantId, id) &&
      save.giftTransfer?.potId !== id,
  )
}

export function reserveGift(
  save: GameSave,
  transfer: GiftTransfer,
  now: number,
) {
  if (
    save.giftTransfer ||
    isHomeOnlyPlant(transfer.plantId) ||
    save.giftRevision === `${transfer.operationId}:settled`
  )
    return undefined
  if (transfer.kind === 'send') {
    const plant = save.pots[transfer.potId]
    if (
      plant?.plantId !== transfer.plantId ||
      plant.plantedAt !== transfer.plantedAt ||
      getPlantStage(plant, now) !== 'mature'
    )
      return undefined
  } else if (
    transfer.potId !== null &&
    !giftPlantingSlots(save, transfer.plantId).some(
      (id) => id === transfer.potId,
    )
  ) {
    return undefined
  }
  return { ...save, giftTransfer: transfer, giftRevision: transfer.operationId }
}

export function settleGift(
  save: GameSave,
  operationId: string,
  completed: boolean,
  now: number,
) {
  const transfer = save.giftTransfer
  if (transfer?.operationId !== operationId) return undefined

  const next = { ...save, giftRevision: `${operationId}:settled` }
  delete next.giftTransfer
  if (!completed) return next

  const { potId, plantId } = transfer
  if (transfer.kind === 'send') {
    return { ...next, pots: { ...save.pots, [transfer.potId]: null } }
  }
  if (potId === null) {
    return {
      ...next,
      harvestCounts: {
        ...save.harvestCounts,
        [plantId]: (save.harvestCounts[plantId] ?? 0) + 1,
      },
    }
  }
  return {
    ...next,
    pots: {
      ...save.pots,
      [potId]: {
        plantId,
        plantedAt: now,
        growthCheckpoint: { at: now, elapsedMs: PLANTS[plantId].matureAfterMs },
      },
    },
  }
}
