import originalDay from '../../art/assets/scene/background.jpg'
import originalCurtain from '../../art/assets/decor/original-curtain.webp'
import originalLamp from '../../art/assets/decor/original-lamp.webp'
import lakesideCurtain from '../../art/assets/decor/lakeside-village-curtain.webp'
import lakesideLamp from '../../art/assets/decor/lakeside-village-lamp.webp'
import teaCurtain from '../../art/assets/decor/misty-tea-hills-curtain.webp'
import teaLamp from '../../art/assets/decor/misty-tea-hills-lamp.webp'
import lanternCurtain from '../../art/assets/decor/lantern-river-curtain.webp'
import lanternLamp from '../../art/assets/decor/lantern-river-lamp.webp'
import lighthouseCurtain from '../../art/assets/decor/seabreeze-lighthouse-curtain.webp'
import lighthouseLamp from '../../art/assets/decor/seabreeze-lighthouse-lamp.webp'
import originalNight from '../../art/assets/scene/background-night.png'
import originalRailing from '../../art/assets/scene/original-railing.webp'
import lakesideDay from '../../art/assets/scene/lakeside-village-day.webp'
import lakesideNight from '../../art/assets/scene/lakeside-village-night.webp'
import lakesideRailing from '../../art/assets/scene/lakeside-village-railing.webp'
import teaDay from '../../art/assets/scene/misty-tea-hills-day.webp'
import teaNight from '../../art/assets/scene/misty-tea-hills-night.webp'
import teaRailing from '../../art/assets/scene/misty-tea-hills-railing.webp'
import lanternDay from '../../art/assets/scene/lantern-river-day.webp'
import lanternNight from '../../art/assets/scene/lantern-river-night.webp'
import lanternRailing from '../../art/assets/scene/lantern-river-railing.webp'
import lighthouseDay from '../../art/assets/scene/seabreeze-lighthouse-day.webp'
import lighthouseNight from '../../art/assets/scene/seabreeze-lighthouse-night.webp'
import lighthouseRailing from '../../art/assets/scene/seabreeze-lighthouse-railing.webp'
import originalFloorPot from '../../art/assets/pots/original-floor.webp'
import originalHangingPot from '../../art/assets/pots/original-hanging.webp'
import lakesideFloorPot from '../../art/assets/pots/lakeside-village-floor.webp'
import lakesideHangingPot from '../../art/assets/pots/lakeside-village-hanging.webp'
import teaFloorPot from '../../art/assets/pots/misty-tea-hills-floor.webp'
import teaHangingPot from '../../art/assets/pots/misty-tea-hills-hanging.webp'
import lanternFloorPot from '../../art/assets/pots/lantern-river-floor.webp'
import lanternHangingPot from '../../art/assets/pots/lantern-river-hanging.webp'
import lighthouseFloorPot from '../../art/assets/pots/seabreeze-lighthouse-floor.webp'
import lighthouseHangingPot from '../../art/assets/pots/seabreeze-lighthouse-hanging.webp'

export const originalSceneArt = {
  day: originalDay,
  night: originalNight,
  railing: originalRailing,
  floorPot: originalFloorPot,
  hangingPot: originalHangingPot,
  curtain: originalCurtain,
  lamp: originalLamp,
}

const scenes = new Map<string, typeof originalSceneArt>([
  [
    'lakeside-village',
    {
      day: lakesideDay,
      night: lakesideNight,
      railing: lakesideRailing,
      floorPot: lakesideFloorPot,
      hangingPot: lakesideHangingPot,
      curtain: lakesideCurtain,
      lamp: lakesideLamp,
    },
  ],
  [
    'misty-tea-hills',
    {
      day: teaDay,
      night: teaNight,
      railing: teaRailing,
      floorPot: teaFloorPot,
      hangingPot: teaHangingPot,
      curtain: teaCurtain,
      lamp: teaLamp,
    },
  ],
  [
    'lantern-river',
    {
      day: lanternDay,
      night: lanternNight,
      railing: lanternRailing,
      floorPot: lanternFloorPot,
      hangingPot: lanternHangingPot,
      curtain: lanternCurtain,
      lamp: lanternLamp,
    },
  ],
  [
    'seabreeze-lighthouse',
    {
      day: lighthouseDay,
      night: lighthouseNight,
      railing: lighthouseRailing,
      floorPot: lighthouseFloorPot,
      hangingPot: lighthouseHangingPot,
      curtain: lighthouseCurtain,
      lamp: lighthouseLamp,
    },
  ],
])

// The opening tab owns the art preview, including its Compact window.
const search = typeof window === 'undefined' ? '' : window.location.search
export const homeSceneArt =
  scenes.get(new URLSearchParams(search).get('scene') ?? '') ?? originalSceneArt
