export const SCENES = {
  original: { name: 'Ban công gốc', price: 0 },
  'lakeside-village': { name: 'Làng ven hồ', price: 240 },
  'misty-tea-hills': { name: 'Đồi trà trong sương', price: 360 },
  'lantern-river': { name: 'Phố đèn lồng', price: 540 },
  'seabreeze-lighthouse': { name: 'Hải đăng đón gió', price: 720 },
} as const

export const BALCONY_SIZE = { width: 1920, height: 1440 }
export const POT_CENTER_X = {
  left: 390,
  center: 930,
  right: 1470,
  hanging: 930,
  hangingLeft: 450,
  hangingRight: 1430,
  hydroponic: 675,
} as const
export const STOOL_LAYOUT = { x: 1647, y: 1169, width: 220, height: 183 }
export const BENCH_LAYOUT = { x: 210, y: 1253, width: 360, height: 134 }
export const STOOL_SEAT = {
  x: STOOL_LAYOUT.x + STOOL_LAYOUT.width / 2,
  y: STOOL_LAYOUT.y + STOOL_LAYOUT.height * 0.28,
}
export const BENCH_SEAT = {
  x: BENCH_LAYOUT.x + BENCH_LAYOUT.width * 0.52,
  y: BENCH_LAYOUT.y + BENCH_LAYOUT.height * 0.25,
}

export type SceneId = keyof typeof SCENES
export const SCENE_IDS = Object.keys(SCENES) as SceneId[]
export function isSceneId(value: unknown): value is SceneId {
  return typeof value === 'string' && Object.hasOwn(SCENES, value)
}
