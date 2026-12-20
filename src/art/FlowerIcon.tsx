import { useId } from 'react'
import { ROSE_ID, type PlantId } from '../game/config/plants'
import rosie from './assets/rosie/harvest.png'
import rose from './assets/rose/stage-3.png'

export function FlowerIcon({ id }: { id: PlantId }) {
  const clip = useId()
  if (id === 'rosie') return <img className="flower-icon" src={rosie} alt="" />
  if (id !== ROSE_ID) return null

  // Use the top bloom as a sprite, excluding the stem and neighbouring buds.
  return (
    <svg className="flower-icon" viewBox="119 0 184 180" aria-hidden="true">
      <defs>
        <clipPath id={clip}>
          <path d="M119 0 H303 V130 L271 130 Q254 149 229 137 L220 150 L214 153 L207 174 H153 L119 162 Z" />
        </clipPath>
      </defs>
      <image href={rose} width="512" height="512" clipPath={`url(#${clip})`} />
    </svg>
  )
}
