import type { Tool } from '../game/types'

// Shears can be held before cutting is available in the garden.
export type UiTool = Tool | 'shear'
