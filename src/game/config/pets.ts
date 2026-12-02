import { BALCONY_SIZE, BENCH_SEAT, STOOL_SEAT } from './scenes'

export const CAT_REST_SPOTS = {
  left: 34.4,
  right: 62.6,
  stoolBase: 85.6,
  stoolSeat: (STOOL_SEAT.x * 100) / BALCONY_SIZE.width,
  benchBase: 30.8,
  benchSeat: (BENCH_SEAT.x * 100) / BALCONY_SIZE.width,
} as const
export const CAT_FLOOR_BOTTOM = 2.2
export const CAT_STOOL_BOTTOM =
  ((BALCONY_SIZE.height - STOOL_SEAT.y) * 100) / BALCONY_SIZE.height
export const CAT_BENCH_BOTTOM =
  ((BALCONY_SIZE.height - BENCH_SEAT.y) * 100) / BALCONY_SIZE.height

export const CAT_ROUTINE = [
  { pose: 'sitting', durationMs: 9_000, spot: 'right', facing: 'left' },
  {
    pose: 'walking',
    durationMs: 4_800,
    spot: 'right',
    facing: 'left',
    to: 'left',
  },
  { pose: 'loaf', durationMs: 9_000, spot: 'left', facing: 'left' },
  {
    pose: 'walking',
    durationMs: 4_800,
    spot: 'left',
    facing: 'right',
    to: 'right',
  },
  { pose: 'sleeping', durationMs: 22_000, spot: 'right', facing: 'left' },
  { pose: 'waking', durationMs: 550, spot: 'right', facing: 'left' },
  { pose: 'stretching', durationMs: 1_150, spot: 'right', facing: 'left' },
  { pose: 'yawning', durationMs: 850, spot: 'right', facing: 'left' },
] as const

export const CAT_GROOMING_EVERY_CYCLES = 2
export const CAT_GROOMING_START_MS = 3_000
export const CAT_GROOMING_FRAMES = [
  { pose: 'paw-raised', durationMs: 300 },
  { pose: 'paw-lick', durationMs: 400 },
  { pose: 'paw-raised', durationMs: 140 },
  { pose: 'paw-lick', durationMs: 380 },
  { pose: 'face-wipe-low', durationMs: 230 },
  { pose: 'face-wipe-high', durationMs: 470 },
  { pose: 'face-wipe-low', durationMs: 250 },
  { pose: 'paw-raised', durationMs: 220 },
] as const

export const CAT_BELLY_REST_START_MS = 1_000
export const CAT_BELLY_REST_FRAMES = [
  { pose: 'belly-roll', durationMs: 480 },
  { pose: 'belly-up', durationMs: 6_500 },
  { pose: 'belly-roll', durationMs: 480 },
] as const

export const CAT_SEAT_EVERY_CYCLES = 2
export type CatSeat = 'bench' | 'stool'
export type CatSeats = Record<CatSeat, boolean>

function seatMotion(
  base: 'stoolBase' | 'benchBase',
  seat: 'stoolSeat' | 'benchSeat',
  facing: 'left' | 'right',
  walkMs: number,
) {
  const facingBack = facing === 'left' ? 'right' : 'left'
  const approach = [
    {
      pose: 'walking',
      durationMs: walkMs,
      spot: 'right',
      to: base,
      facing,
    },
    { pose: 'crouch', durationMs: 430, spot: base, facing },
    {
      pose: 'jump-up',
      durationMs: 660,
      spot: base,
      to: seat,
      facing,
    },
    { pose: 'loaf', durationMs: 550, spot: seat, facing },
  ] as const
  const leave = [
    { pose: 'waking', durationMs: 550, spot: seat, facing },
    { pose: 'crouch', durationMs: 420, spot: seat, facing: facingBack },
    {
      pose: 'jump-down',
      durationMs: 620,
      spot: seat,
      to: base,
      facing: facingBack,
    },
    { pose: 'crouch', durationMs: 280, spot: base, facing: facingBack },
    {
      pose: 'walking',
      durationMs: walkMs,
      spot: base,
      to: 'right',
      facing: facingBack,
    },
  ] as const
  return { approach, leave, base, seat, facing }
}

export const CAT_SEAT_MOTION = {
  stool: seatMotion('stoolBase', 'stoolSeat', 'right', 3_100),
  bench: seatMotion('benchBase', 'benchSeat', 'left', 4_200),
}
export const CAT_SEAT_EXIT = {
  jumpMs: 580,
  landMs: 260,
  walkMsPerPercent: 115,
  minWalkMs: 240,
}
export const CAT_JUMP_ARC_HEIGHT = 5.5
export const CAT_JUMP_UPDATE_MS = 24

export const CAT_CHASE = {
  idleBeforeMs: 6_000,
  cooldownMs: 60_000,
  noticeMs: 780,
  runMs: 1_320,
  pawMs: 880,
  watchMs: 580,
  returnMs: 2_450,
  updateMs: 32,
  strideMs: 125,
  turnX: 45.5,
  insectLead: 7.5,
  insectEntryY: 72,
  insectLowY: 88,
  insectExitY: 73,
  insectDrift: 5,
  insectBob: 1.1,
} as const

export const CAT_FLOWER_SNIFF = {
  everyCycles: 2,
  durationMs: 1_800,
  frameMs: 450,
  standOffset: 11.2,
  endClearance: 1.3,
  arrivalTolerance: 0.38,
} as const

export const CAT_YARN = {
  idleBeforeMs: 1_000,
  cooldownMs: 72_000,
  leftX: 46.2,
  rightX: 55.2,
  pawOffset: 6.3,
  followOffset: 5.7,
  minWalkMs: 360,
  walkMsPerPercent: 135,
  readyMs: 420,
  tapLeadMs: 135,
  rollMs: 1_050,
  followMs: 1_000,
  watchMs: 420,
  updateMs: 32,
  ballWidth: 4.2,
  ballBottom: 1.65,
  rollDegreesPerPercent: 32,
} as const

export const CAT_WALK_FRAME_MS = 160
export const CAT_WALK_UPDATE_MS = 40
export const CAT_IDLE_CHECK_MS = 400
export const CAT_ACTION_DURATION_MS = {
  pet: 2_600,
  feed: 5_400,
  'belly-rub': 2_800,
} as const
export type CatAction = keyof typeof CAT_ACTION_DURATION_MS
