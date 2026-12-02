import {
  HYDROPONIC_SLOT,
  LARGE_POT_SLOT,
  POT_IDS,
} from '../../game/config/economy'
import type { PotId } from '../../game/types'
import type { Translate } from '../i18n'

export function potLabel(id: PotId, t: Translate, largePot = false) {
  if (id === HYDROPONIC_SLOT) return t('Ống thủy canh')
  if (id === LARGE_POT_SLOT && largePot) return t('Chậu lớn')
  if (id === 'hangingLeft') return t('Chậu treo trái')
  if (id === 'hangingRight') return t('Chậu treo phải')
  if (id === 'hanging') return t('Chậu treo')
  return t('Chậu {0}', POT_IDS.indexOf(id) + 1)
}
