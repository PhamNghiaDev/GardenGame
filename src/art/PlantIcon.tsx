import { isVine } from '../game/config/plants'
import type { PlantId } from '../game/config/plants'
import rosie from './assets/rosie/harvest.png'
import orange from './assets/dwarf-orange/harvest.webp'
import orangeSeed from './assets/dwarf-orange/seed.webp'
import lettuce from './assets/lettuce/harvest.webp'
import lettuceSeed from './assets/lettuce/seed.webp'
import { vineArt } from './vineArt'
import { collectionArt } from './collectionArt'
import { PothosIcon } from './PothosArtwork'

export function PlantIcon({
  id,
  seed = false,
}: {
  id: PlantId
  seed?: boolean
}) {
  if (id === 'lettuce') return <img src={seed ? lettuceSeed : lettuce} alt="" />
  if (id === 'dwarf-orange')
    return <img src={seed ? orangeSeed : orange} alt="" />
  if (id === 'pothos') return <PothosIcon />
  if (isVine(id)) return <img alt="" src={vineArt[id].mature.src} />
  return (
    <img alt="" src={id === 'rosie' ? rosie : collectionArt[id].mature.src} />
  )
}
