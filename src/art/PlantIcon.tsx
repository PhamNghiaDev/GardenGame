import { isVine } from '../game/config/plants'
import type { PlantId } from '../game/config/plants'
import rosie from './assets/rosie/harvest.png'
import { vineArt } from './vineArt'
import { collectionArt } from './collectionArt'
import { PothosIcon } from './PothosArtwork'

export function PlantIcon({ id }: { id: PlantId }) {
  if (id === 'pothos') return <PothosIcon />
  if (isVine(id)) return <img alt="" src={vineArt[id].mature.src} />
  return (
    <img alt="" src={id === 'rosie' ? rosie : collectionArt[id].mature.src} />
  )
}
