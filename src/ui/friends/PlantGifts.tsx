import { useId, useState } from 'react'
import { PlantIcon } from '../../art/PlantIcon'
import {
  harvestName,
  needsHydroponics,
  needsLargePot,
  PLANTS,
} from '../../game/config/plants'
import { giftablePlants, giftPlantingSlots } from '../../game/systems/gifts'
import type { PotId } from '../../game/types'
import type { FriendEntry, PlantGift } from '../../multiplayer/friendsApi'
import { useFriendsStore } from '../../store/friendsStore'
import { useGameStore } from '../../store/gameStore'
import { useTranslation } from '../i18n'
import { potLabel } from '../scene/potLabel'

export function GiftOffer({
  friend,
  now,
  onCancel,
  onSent,
}: {
  friend: FriendEntry
  now: number
  onCancel: () => void
  onSent: (message: string) => void
}) {
  const t = useTranslation()
  const id = useId()
  const [potId, setPotId] = useState('')
  const save = useGameStore((state) => state.save)
  const busy = useFriendsStore((state) => state.busy)
  const sendGift = useFriendsStore((state) => state.sendGift)
  const plants = giftablePlants(save, now)
  const choice = plants.find((item) => item.potId === potId)

  return (
    <form
      className="mailbox-confirm"
      onSubmit={(event) => {
        event.preventDefault()
        if (!choice) return
        void sendGift(friend.id, choice.potId, choice.plant).then((sent) => {
          if (sent)
            onSent(
              t(
                'Đã tặng {0} cho {1}.',
                t(PLANTS[choice.plant.plantId].name),
                friend.code,
              ),
            )
        })
      }}
    >
      {plants.length ? (
        <label htmlFor={id} className="mailbox-gift-select">
          {t('Chọn cây trưởng thành')}
          <select
            id={id}
            value={choice?.potId ?? ''}
            onChange={(event) => setPotId(event.currentTarget.value)}
          >
            <option value="">{t('Chọn cây trong chậu')}</option>
            {plants.map(({ potId, plant }) => (
              <option value={potId} key={potId}>
                {t(PLANTS[plant.plantId].name)} ·{' '}
                {potLabel(potId, t, save.largePot)}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <p>{t('Bạn chưa có cây trưởng thành trong chậu để tặng.')}</p>
      )}
      {choice && <p>{t('Cây sẽ rời chậu của bạn khi gửi thành công.')}</p>}
      <div className="mailbox-reply">
        <button
          type="button"
          className="trade-button mailbox-neutral"
          onClick={onCancel}
        >
          {t('Hủy')}
        </button>
        <button
          type="submit"
          className="trade-button mailbox-primary"
          disabled={!choice || busy !== null || !!save.giftTransfer}
        >
          {t('Gửi cây')}
        </button>
      </div>
    </form>
  )
}

function GiftCard({
  gift,
  onClaimed,
}: {
  gift: PlantGift
  onClaimed: (message: string) => void
}) {
  const t = useTranslation()
  const [potId, setPotId] = useState('')
  const save = useGameStore((state) => state.save)
  const busy = useFriendsStore((state) => state.busy)
  const claimGift = useFriendsStore((state) => state.claimGift)
  const slots = giftPlantingSlots(save, gift.plantId)
  const target = slots.find((slot) => slot === potId)
  const disabled = busy !== null || !!save.giftTransfer
  const name = t(PLANTS[gift.plantId].name)

  async function claim(slot: PotId | null) {
    if (await claimGift(gift, slot)) {
      onClaimed(
        slot === null
          ? t('Đã thu hoạch {0} vào Túi đồ.', t(harvestName(gift.plantId)))
          : t('Đã trồng lại {0} trưởng thành.', name),
      )
    }
  }

  return (
    <li className="mailbox-gift-card">
      <div className="mailbox-gift-heading">
        <PlantIcon id={gift.plantId} />
        <div>
          <strong>{name}</strong>
          <p>{t('Từ {0} · Trưởng thành', gift.senderCode)}</p>
        </div>
      </div>
      <div className="mailbox-gift-actions">
        <button
          className="trade-button mailbox-primary"
          type="button"
          disabled={disabled}
          onClick={() => void claim(null)}
        >
          {t('Thu hoạch vào Túi đồ')}
        </button>
        {slots.length ? (
          <div className="mailbox-gift-plant">
            <select
              aria-label={t('Chọn chậu trống phù hợp')}
              value={target ?? ''}
              onChange={(event) => setPotId(event.currentTarget.value)}
            >
              <option value="">{t('Chọn chậu trống phù hợp')}</option>
              {slots.map((slot) => (
                <option value={slot} key={slot}>
                  {potLabel(slot, t, save.largePot)}
                </option>
              ))}
            </select>
            <button
              className="trade-button mailbox-neutral"
              type="button"
              disabled={!target || disabled}
              onClick={() => target && void claim(target)}
            >
              {t('Trồng lại')}
            </button>
          </div>
        ) : (
          <p>
            {needsLargePot(gift.plantId)
              ? t('Cần chậu lớn còn trống để trồng lại.')
              : needsHydroponics(gift.plantId)
                ? t('Cần ống thủy canh còn trống để trồng lại.')
                : t('Chưa có chậu trống phù hợp.')}
          </p>
        )}
      </div>
    </li>
  )
}

export function GiftInbox({
  onClaimed,
}: {
  onClaimed: (message: string) => void
}) {
  const t = useTranslation()
  const gifts = useFriendsStore((state) => state.gifts)
  if (!gifts.length) return null

  return (
    <section className="mailbox-list">
      <h3>{t('Quà từ bạn bè')}</h3>
      <ul>
        {gifts.map((gift) => (
          <GiftCard key={gift.id} gift={gift} onClaimed={onClaimed} />
        ))}
      </ul>
    </section>
  )
}
