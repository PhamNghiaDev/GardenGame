import { POT_IDS } from '../../game/config/economy'
import type { PotId } from '../../game/types'
import type { Translate } from '../i18n'

export function potLabel(id: PotId, t: Translate) {
  if (id === 'hangingLeft') return t('Chậu treo trái')
  if (id === 'hangingRight') return t('Chậu treo phải')
  if (id === 'hanging') return t('Chậu treo')
  return t('Chậu {0}', POT_IDS.indexOf(id) + 1)
}
