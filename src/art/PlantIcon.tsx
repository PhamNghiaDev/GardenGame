import { isVine } from '../game/config/plants'
import type { PlantId } from '../game/config/plants'
import rosie from './assets/rosie/harvest.png'
import { vineArt } from './vineArt'
import { PothosIcon } from './PothosArtwork'

export function PlantIcon({ id }: { id: PlantId }) {
  if (id === 'pothos') return <PothosIcon />
  if (isVine(id)) return <img alt="" src={vineArt[id].mature.src} />
  return id === 'rosie' ? <img alt="" src={rosie} /> : null
}
