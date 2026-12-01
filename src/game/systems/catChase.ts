import {
  CAT_CHASE,
  CAT_FLOOR_BOTTOM,
  CAT_REST_SPOTS,
  CAT_WALK_FRAME_MS,
} from '../config/pets'

export type CatPrey = 'butterfly' | 'firefly'

export interface CatChase {
  kind: CatPrey
  startedAt: number
  interruptedAt?: number
}

const runAt = CAT_CHASE.noticeMs
const pawAt = runAt + CAT_CHASE.runMs
const watchAt = pawAt + CAT_CHASE.pawMs
const returnAt = watchAt + CAT_CHASE.watchMs
const startX = CAT_REST_SPOTS.right
const turnX = CAT_CHASE.turnX

export function catChaseEnd(chase: CatChase) {
  if (chase.interruptedAt === undefined)
    return chase.startedAt + returnAt + CAT_CHASE.returnMs
  const distance = startX - approachX(chase.interruptedAt - chase.startedAt)
  return (
    chase.interruptedAt +
    Math.round((CAT_CHASE.returnMs * distance) / (startX - turnX))
  )
}

export function interruptCatChase(chase: CatChase, now: number) {
  if (chase.interruptedAt !== undefined || now >= chase.startedAt + returnAt)
    return chase
  return { ...chase, interruptedAt: now }
}

function mix(from: number, to: number, progress: number) {
  return from + (to - from) * progress
}

function ease(progress: number) {
  return progress * progress * (3 - 2 * progress)
}

function approachX(elapsed: number) {
  const runProgress = Math.max(
    0,
    Math.min(1, (elapsed - runAt) / CAT_CHASE.runMs),
  )
  return mix(startX, turnX, ease(runProgress))
}

export function getCatChaseFrame(
  chase: CatChase,
  now: number,
  reducedMotion: boolean,
) {
  const end = catChaseEnd(chase)
  if (now < chase.startedAt || now >= end) return undefined
  const elapsed = now - chase.startedAt
  const returnStartsAt = chase.interruptedAt ?? chase.startedAt + returnAt
  const returning = now >= returnStartsAt
  const returnElapsed = now - returnStartsAt
  const x = returning
    ? mix(
        approachX(returnStartsAt - chase.startedAt),
        startX,
        ease(returnElapsed / (end - returnStartsAt)),
      )
    : approachX(elapsed)
  const pose = returning
    ? 'walking'
    : elapsed < runAt
      ? 'crouch'
      : elapsed < pawAt
        ? 'running'
        : elapsed < watchAt
          ? 'pawing'
          : 'crouch'
  const flyingAway = elapsed >= pawAt
  const flightProgress = (elapsed - pawAt) / (returnAt - pawAt)
  const entering = elapsed < runAt
  const bob = Math.sin(elapsed / CAT_CHASE.strideMs) * CAT_CHASE.insectBob
  const prey = returning
    ? undefined
    : {
        kind: chase.kind,
        x:
          x -
          CAT_CHASE.insectLead -
          (flyingAway ? CAT_CHASE.insectDrift * flightProgress : 0),
        y: flyingAway
          ? mix(
              CAT_CHASE.insectLowY,
              CAT_CHASE.insectExitY,
              ease(flightProgress),
            ) + bob
          : mix(
              CAT_CHASE.insectEntryY,
              CAT_CHASE.insectLowY,
              ease(Math.min(1, elapsed / runAt)),
            ) + bob,
        opacity: flyingAway
          ? Math.min(1, (1 - flightProgress) * 3)
          : entering
            ? Math.min(1, (elapsed / runAt) * 3)
            : 1,
      }

  return {
    pose: reducedMotion ? 'sitting' : pose,
    x: reducedMotion ? startX : x,
    bottom: CAT_FLOOR_BOTTOM,
    facing: returning ? 'right' : 'left',
    onStool: false,
    airborne: false,
    canRubBelly: false,
    menuOpen: false,
    chasing: true,
    walkFrame: returning
      ? Math.floor(returnElapsed / CAT_WALK_FRAME_MS) % 4
      : 0,
    runFrame: Math.floor(Math.max(0, elapsed - runAt) / CAT_CHASE.strideMs) % 2,
    prey: reducedMotion ? undefined : prey,
    nextMs: reducedMotion ? end - now : Math.min(CAT_CHASE.updateMs, end - now),
  } as const
}
