export const SCENES = {
  original: { name: 'Ban công gốc', price: 0 },
  'lakeside-village': { name: 'Làng ven hồ', price: 240 },
  'misty-tea-hills': { name: 'Đồi trà trong sương', price: 360 },
  'lantern-river': { name: 'Phố đèn lồng', price: 540 },
  'seabreeze-lighthouse': { name: 'Hải đăng đón gió', price: 720 },
} as const

export type SceneId = keyof typeof SCENES
export const SCENE_IDS = Object.keys(SCENES) as SceneId[]
export function isSceneId(value: unknown): value is SceneId {
  return typeof value === 'string' && Object.hasOwn(SCENES, value)
}
