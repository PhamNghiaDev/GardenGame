import pearlsSeed from './assets/string-of-pearls/seed.webp'
import pearlsSprout from './assets/string-of-pearls/sprout.webp'
import pearlsLeafy from './assets/string-of-pearls/leafy.webp'
import pearlsMature from './assets/string-of-pearls/mature.webp'
import heartsSeed from './assets/string-of-hearts/seed.webp'
import heartsSprout from './assets/string-of-hearts/sprout.webp'
import heartsLeafy from './assets/string-of-hearts/leafy.webp'
import heartsMature from './assets/string-of-hearts/mature.webp'
import paperSeed from './assets/bougainvillea/seed.webp'
import paperSprout from './assets/bougainvillea/sprout.webp'
import paperLeafy from './assets/bougainvillea/leafy.webp'
import paperMature from './assets/bougainvillea/mature.webp'
import bellsSeed from './assets/purple-bell-vine/seed.webp'
import bellsSprout from './assets/purple-bell-vine/sprout.webp'
import bellsLeafy from './assets/purple-bell-vine/leafy.webp'
import bellsMature from './assets/purple-bell-vine/mature.webp'

export const vineArt = {
  'string-of-pearls': {
    seed: { src: pearlsSeed, width: 90, height: 56, rootY: 54 },
    sprout: { src: pearlsSprout, width: 86, height: 142, rootY: 136 },
    leafy: { src: pearlsLeafy, width: 270, height: 136, rootY: 110 },
    mature: { src: pearlsMature, width: 345, height: 360, rootY: 83 },
  },
  'string-of-hearts': {
    seed: { src: heartsSeed, width: 90, height: 54, rootY: 52 },
    sprout: { src: heartsSprout, width: 86, height: 126, rootY: 120 },
    leafy: { src: heartsLeafy, width: 270, height: 162, rootY: 131 },
    mature: { src: heartsMature, width: 345, height: 383, rootY: 69 },
  },
  bougainvillea: {
    seed: { src: paperSeed, width: 90, height: 55, rootY: 53 },
    sprout: { src: paperSprout, width: 86, height: 107, rootY: 103 },
    leafy: { src: paperLeafy, width: 270, height: 160, rootY: 130 },
    mature: { src: paperMature, width: 345, height: 358, rootY: 93 },
  },
  'purple-bell-vine': {
    seed: { src: bellsSeed, width: 90, height: 65, rootY: 63 },
    sprout: { src: bellsSprout, width: 86, height: 102, rootY: 98 },
    leafy: { src: bellsLeafy, width: 270, height: 189, rootY: 153 },
    mature: { src: bellsMature, width: 345, height: 356, rootY: 96 },
  },
}
