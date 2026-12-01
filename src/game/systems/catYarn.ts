import { CAT_REST_SPOTS, CAT_WALK_FRAME_MS, CAT_YARN } from '../config/pets'

export interface YarnBallPosition {
  x: number
  rotation: number
}

export interface CatYarnPlay {
  startedAt: number
  from: YarnBallPosition
  interruptedAt?: number
  bondAwarded?: true
}

export const initialYarnBall: YarnBallPosition = {
  x: CAT_YARN.rightX,
  rotation: 0,
}

const homeX = CAT_REST_SPOTS.right
const midpoint = (CAT_YARN.leftX + CAT_YARN.rightX) / 2

function walkTime(from: number, to: number) {
  return Math.max(
    CAT_YARN.minWalkMs,
    Math.round(Math.abs(to - from) * CAT_YARN.walkMsPerPercent),
  )
}

function timeline(play: CatYarnPlay) {
  const rollLeft = play.from.x >= midpoint
  const direction = rollLeft ? -1 : 1
  const destination = rollLeft ? CAT_YARN.leftX : CAT_YARN.rightX
  const pawX = play.from.x - direction * CAT_YARN.pawOffset
  const followX = destination - direction * CAT_YARN.followOffset
  const approachEnd = walkTime(homeX, pawX)
  const tapAt = approachEnd + CAT_YARN.readyMs
  const rollAt = tapAt + CAT_YARN.tapLeadMs
  const rollEnd = rollAt + CAT_YARN.rollMs
  const followEnd = rollEnd + CAT_YARN.followMs
  return {
    pawX,
    followX,
    destination,
    approachEnd,
    tapAt,
    rollAt,
    rollEnd,
    followEnd,
    returnAt: followEnd + CAT_YARN.watchMs,
    facing: rollLeft ? 'left' : 'right',
  } as const
}

function easeBetween(from: number, to: number, progress: number) {
  return from + (to - from) * progress * progress * (3 - 2 * progress)
}

function catXAt(route: ReturnType<typeof timeline>, elapsed: number) {
  if (elapsed < route.approachEnd)
    return easeBetween(
      homeX,
      route.pawX,
      Math.max(0, elapsed) / route.approachEnd,
    )
  if (elapsed < route.rollEnd) return route.pawX
  return easeBetween(
    route.pawX,
    route.followX,
    Math.min(1, (elapsed - route.rollEnd) / CAT_YARN.followMs),
  )
}

function returnRoute(play: CatYarnPlay, route: ReturnType<typeof timeline>) {
  const startsAt = play.interruptedAt ?? play.startedAt + route.returnAt
  const x = catXAt(route, startsAt - play.startedAt)
  return {
    startsAt,
    x,
    endsAt: startsAt + (x === homeX ? 0 : walkTime(x, homeX)),
  }
}

export function catYarnEnd(play: CatYarnPlay) {
  return returnRoute(play, timeline(play)).endsAt
}

export function interruptCatYarn(play: CatYarnPlay, now: number) {
  if (
    play.interruptedAt !== undefined ||
    now >= play.startedAt + timeline(play).returnAt
  )
    return play
  return { ...play, interruptedAt: now }
}

export function yarnBallAt(play: CatYarnPlay, now: number): YarnBallPosition {
  const route = timeline(play)
  const elapsed = Math.min(now, play.interruptedAt ?? now) - play.startedAt
  const progress = Math.max(
    0,
    Math.min(1, (elapsed - route.rollAt) / CAT_YARN.rollMs),
  )
  const distance = (route.destination - play.from.x) * (1 - (1 - progress) ** 3)
  return {
    x: play.from.x + distance,
    rotation:
      (play.from.rotation + distance * CAT_YARN.rollDegreesPerPercent) % 360,
  }
}

export function getCatYarnFrame(
  play: CatYarnPlay,
  now: number,
  reducedMotion: boolean,
) {
  const route = timeline(play)
  const returning = returnRoute(play, route)
  const elapsed = now - play.startedAt
  const remaining = returning.endsAt - now
  if (elapsed < 0 || remaining <= 0) return undefined
  const goingHome = now >= returning.startsAt
  const x = goingHome
    ? easeBetween(
        returning.x,
        homeX,
        (now - returning.startsAt) / (returning.endsAt - returning.startsAt),
      )
    : catXAt(route, elapsed)
  const pose =
    goingHome || elapsed < route.approachEnd
      ? 'walking'
      : elapsed < route.tapAt
        ? 'crouch'
        : elapsed < route.rollEnd
          ? 'yarn-push'
          : elapsed < route.followEnd
            ? 'walking'
            : 'crouch'
  return {
    x: reducedMotion ? homeX : x,
    pose: reducedMotion ? 'sitting' : pose,
    facing: goingHome
      ? 'right'
      : elapsed < route.approachEnd
        ? 'left'
        : route.facing,
    walkFrame: Math.floor(elapsed / CAT_WALK_FRAME_MS) % 4,
    nextMs: reducedMotion ? remaining : Math.min(CAT_YARN.updateMs, remaining),
    yarnBall: yarnBallAt(play, now),
  } as const
}
