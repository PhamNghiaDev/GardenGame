import {
  CAT_ACTION_DURATION_MS,
  CAT_BELLY_REST_FRAMES,
  CAT_BELLY_REST_START_MS,
  CAT_BENCH_BOTTOM,
  CAT_CHASE,
  CAT_FLOOR_BOTTOM,
  CAT_FLOWER_SNIFF,
  CAT_GROOMING_EVERY_CYCLES,
  CAT_GROOMING_FRAMES,
  CAT_GROOMING_START_MS,
  CAT_JUMP_ARC_HEIGHT,
  CAT_JUMP_UPDATE_MS,
  CAT_REST_SPOTS,
  CAT_ROUTINE,
  CAT_SEAT_EVERY_CYCLES,
  CAT_SEAT_EXIT,
  CAT_SEAT_MOTION,
  CAT_STOOL_BOTTOM,
  CAT_WALK_FRAME_MS,
  CAT_WALK_UPDATE_MS,
  CAT_YARN,
  type CatAction,
  type CatSeat,
  type CatSeats,
} from '../config/pets'
import type { GameSave } from '../types'
import {
  catChaseEnd,
  getCatChaseFrame,
  interruptCatChase,
  type CatChase,
  type CatPrey,
} from './catChase'
import {
  catFlowerApproach,
  chooseCatFlower,
  isCatFlowerAvailable,
  type CatFlower,
} from './catFlower'
import {
  catYarnEnd,
  getCatYarnFrame,
  initialYarnBall,
  interruptCatYarn,
  yarnBallAt,
  type CatYarnPlay,
  type YarnBallPosition,
} from './catYarn'

type CatInteraction = { startedAt: number } & (
  { action?: CatAction } | { action: 'sniffing'; flower: CatFlower }
)

export interface CatRoutine {
  offsetMs: number
  interaction?: CatInteraction
  seats?: CatSeats
  seatPlacedAt?: Partial<Record<CatSeat, number>>
  skippedSeatCycle?: number
  seatExit?: {
    startedAt: number
    endsAt: number
    fromX: number
    fromBottom: number
    landingX: number
    walkingAt: number
  }
  chase?: CatChase
  lastChaseAt?: number
  lastFlowerVisitCycle?: number
  yarnPlay?: CatYarnPlay
  yarnRest?: YarnBallPosition
  lastYarnPlayAt?: number
}

const cycleMs = CAT_ROUTINE.reduce((total, step) => total + step.durationMs, 0)
const groomingMs = CAT_GROOMING_FRAMES.reduce(
  (total, frame) => total + frame.durationMs,
  0,
)
const [sitting, walkLeft, loaf, ...afterLoaf] = CAT_ROUTINE
const groomingRoutine = [
  { ...sitting, durationMs: CAT_GROOMING_START_MS },
  ...CAT_GROOMING_FRAMES.map((frame) => ({ ...sitting, ...frame })),
  {
    ...sitting,
    durationMs: sitting.durationMs - CAT_GROOMING_START_MS - groomingMs,
  },
  ...CAT_ROUTINE.slice(1),
]
const bellyRestMs = CAT_BELLY_REST_FRAMES.reduce(
  (total, frame) => total + frame.durationMs,
  0,
)
const bellyRoutine = [
  sitting,
  walkLeft,
  { ...loaf, durationMs: CAT_BELLY_REST_START_MS },
  ...CAT_BELLY_REST_FRAMES.map((frame) => ({ ...loaf, ...frame })),
  {
    ...loaf,
    durationMs: loaf.durationMs - CAT_BELLY_REST_START_MS - bellyRestMs,
  },
  ...afterLoaf,
]
const sleepIndex = CAT_ROUTINE.findIndex((step) => step.pose === 'sleeping')
const beforeSleep = CAT_ROUTINE.slice(0, sleepIndex)
const napStartsAt = beforeSleep.reduce(
  (total, step) => total + step.durationMs,
  0,
)
function tripToSeat({
  approach,
  leave,
  seat,
  facing,
}: (typeof CAT_SEAT_MOTION)[CatSeat]) {
  const travelMs = [...approach, ...leave].reduce(
    (total, step) => total + step.durationMs,
    0,
  )
  return [
    ...approach,
    {
      pose: 'sleeping',
      durationMs: cycleMs - napStartsAt - travelMs,
      spot: seat,
      facing,
    },
    ...leave,
  ] as const
}

const seatTrips = {
  stool: tripToSeat(CAT_SEAT_MOTION.stool),
  bench: tripToSeat(CAT_SEAT_MOTION.bench),
}

function napSeat(routine: CatRoutine, cycle: number) {
  if (cycle % CAT_SEAT_EVERY_CYCLES !== 0 || routine.skippedSeatCycle === cycle)
    return undefined

  const napAt = cycle * cycleMs + napStartsAt
  const bench =
    routine.seats?.bench && (routine.seatPlacedAt?.bench ?? -Infinity) <= napAt
  const stool =
    routine.seats?.stool && (routine.seatPlacedAt?.stool ?? -Infinity) <= napAt
  if (bench && (!stool || cycle % (CAT_SEAT_EVERY_CYCLES * 2) === 0))
    return 'bench'
  if (stool) return 'stool'
  return undefined
}

function spotBottom(spot: keyof typeof CAT_REST_SPOTS) {
  if (spot === 'benchSeat') return CAT_BENCH_BOTTOM
  if (spot === 'stoolSeat') return CAT_STOOL_BOTTOM
  return CAT_FLOOR_BOTTOM
}

function jumpArc(progress: number) {
  return 4 * CAT_JUMP_ARC_HEIGHT * progress * (1 - progress)
}

function actionDuration(action: CatAction | 'sniffing') {
  return action === 'sniffing'
    ? CAT_FLOWER_SNIFF.durationMs
    : CAT_ACTION_DURATION_MS[action]
}

function interactionPaused(
  interaction: CatInteraction | undefined,
  now: number,
) {
  return (
    !!interaction &&
    (!interaction.action ||
      now - interaction.startedAt < actionDuration(interaction.action))
  )
}

function routineTime(
  now: number,
  { offsetMs, interaction, chase, yarnPlay, seatExit }: CatRoutine,
) {
  if (seatExit) return Math.max(now, seatExit.endsAt) - offsetMs
  if (chase)
    return (
      now -
      offsetMs -
      Math.max(0, Math.min(now, catChaseEnd(chase)) - chase.startedAt)
    )
  if (yarnPlay)
    return (
      now -
      offsetMs -
      Math.max(0, Math.min(now, catYarnEnd(yarnPlay)) - yarnPlay.startedAt)
    )
  if (!interaction) return now - offsetMs

  const elapsed = Math.max(0, now - interaction.startedAt)
  const pausedMs = interaction.action
    ? Math.min(elapsed, actionDuration(interaction.action))
    : elapsed
  return now - offsetMs - pausedMs
}

function completeCatChase(routine: CatRoutine, now: number): CatRoutine {
  const { chase } = routine
  if (!chase || now < catChaseEnd(chase)) return routine
  return {
    ...routine,
    offsetMs: routine.offsetMs + catChaseEnd(chase) - chase.startedAt,
    chase: undefined,
  }
}

function completeCatYarn(routine: CatRoutine, now: number): CatRoutine {
  const { yarnPlay } = routine
  if (!yarnPlay) return routine
  const end = catYarnEnd(yarnPlay)
  if (now < end) return routine
  return {
    ...routine,
    offsetMs: routine.offsetMs + end - yarnPlay.startedAt,
    yarnPlay: undefined,
    yarnRest: yarnBallAt(yarnPlay, end),
  }
}

export function claimCatYarnBond(routine: CatRoutine, now: number): CatRoutine {
  const play = routine.yarnPlay
  if (!play || play.bondAwarded || yarnBallAt(play, now).x === play.from.x)
    return routine
  return { ...routine, yarnPlay: { ...play, bondAwarded: true } }
}

export function updateCatYarn(
  routine: CatRoutine,
  now: number,
  canPlay: boolean,
): CatRoutine {
  const ready = completeCatYarn(routine, now)
  if (ready.yarnPlay) {
    if (canPlay) return ready
    const yarnPlay = interruptCatYarn(ready.yarnPlay, now)
    return yarnPlay === ready.yarnPlay
      ? ready
      : completeCatYarn({ ...ready, yarnPlay }, now)
  }
  if (
    !canPlay ||
    ready.chase ||
    interactionPaused(ready.interaction, now) ||
    now - (ready.lastYarnPlayAt ?? -Infinity) < CAT_YARN.cooldownMs
  )
    return ready
  const time = routineTime(now, ready)
  const idle = ((time % cycleMs) + cycleMs) % cycleMs
  if (
    idle < CAT_YARN.idleBeforeMs ||
    idle >= sitting.durationMs ||
    getCatFrame(ready, now).pose !== 'sitting'
  )
    return ready
  return {
    ...ready,
    offsetMs: now - time,
    interaction: undefined,
    yarnPlay: { startedAt: now, from: ready.yarnRest ?? initialYarnBall },
    lastYarnPlayAt: now,
  }
}

export function updateCatChase(
  routine: CatRoutine,
  now: number,
  prey: CatPrey | null | undefined,
): CatRoutine {
  const ready = completeCatChase(routine, now)
  if (ready.yarnPlay) return ready
  if (ready.chase) {
    if (prey === undefined || prey === ready.chase.kind) return ready
    const chase = interruptCatChase(ready.chase, now)
    return chase === ready.chase ? ready : { ...ready, chase }
  }
  if (!prey || now - (ready.lastChaseAt ?? -Infinity) < CAT_CHASE.cooldownMs)
    return ready
  if (interactionPaused(ready.interaction, now)) return ready
  const time = routineTime(now, ready)
  const idle = ((time % cycleMs) + cycleMs) % cycleMs
  if (idle < CAT_CHASE.idleBeforeMs || idle >= sitting.durationMs) return ready
  return {
    ...ready,
    offsetMs: now - time,
    interaction: undefined,
    chase: { kind: prey, startedAt: now },
    lastChaseAt: now,
  }
}

export function updateCatFlowerVisit(
  routine: CatRoutine,
  now: number,
  pots: GameSave['pots'] | undefined,
): CatRoutine {
  const { interaction } = routine
  if (interactionPaused(interaction, now)) {
    if (
      interaction?.action === 'sniffing' &&
      !isCatFlowerAvailable(interaction.flower, pots, now)
    )
      return resumeCat(routine, now)
    return routine
  }
  if (!pots || routine.chase || routine.yarnPlay) return routine
  const time = routineTime(now, routine)
  const cycle = Math.floor(time / cycleMs)
  const elapsed = time - cycle * cycleMs
  if (
    cycle % CAT_FLOWER_SNIFF.everyCycles !== 0 ||
    routine.lastFlowerVisitCycle === cycle ||
    elapsed < sitting.durationMs ||
    elapsed >= napStartsAt
  )
    return routine
  const frame = getCatFrame(routine, now)
  if (frame.pose !== 'walking') return routine
  const flower = chooseCatFlower(
    pots,
    now,
    cycle / CAT_FLOWER_SNIFF.everyCycles,
  )
  if (!flower) return routine
  const approach = catFlowerApproach(flower.slot)
  if (
    frame.facing !== approach.facing ||
    Math.abs(frame.x - approach.x) > CAT_FLOWER_SNIFF.arrivalTolerance
  )
    return routine
  return {
    ...routine,
    offsetMs: now - time,
    lastFlowerVisitCycle: cycle,
    interaction: { action: 'sniffing', startedAt: now, flower },
  }
}

export function updateCatSeats(
  routine: CatRoutine,
  now: number,
  seats: CatSeats,
  reducedMotion = false,
): CatRoutine {
  const ready =
    routine.seatExit && now >= routine.seatExit.endsAt
      ? { ...routine, seatExit: undefined }
      : routine
  const previous = ready.seats
  if (!previous) return { ...ready, seats }
  if (previous.bench === seats.bench && previous.stool === seats.stool)
    return ready

  const time = routineTime(now, ready)
  const seatPlacedAt = { ...ready.seatPlacedAt }
  if (seats.bench && !previous.bench) seatPlacedAt.bench = time
  if (seats.stool && !previous.stool) seatPlacedAt.stool = time
  const next = { ...ready, seats, seatPlacedAt }
  if (ready.seatExit) return next

  const frame = getCatFrame(ready, now, reducedMotion)
  if (!frame.napSeat || seats[frame.napSeat]) return next

  const cycle = Math.floor(time / cycleMs)
  const raised = frame.bottom > CAT_FLOOR_BOTTOM
  const landingX = raised
    ? CAT_REST_SPOTS[CAT_SEAT_MOTION[frame.napSeat].base]
    : frame.x
  const walkingAt =
    now + (raised ? CAT_SEAT_EXIT.jumpMs + CAT_SEAT_EXIT.landMs : 0)
  const walkMs = Math.max(
    CAT_SEAT_EXIT.minWalkMs,
    Math.round(
      Math.abs(landingX - CAT_REST_SPOTS.right) *
        CAT_SEAT_EXIT.walkMsPerPercent,
    ),
  )
  const endsAt = walkingAt + walkMs
  return {
    ...next,
    interaction: undefined,
    skippedSeatCycle: cycle,
    offsetMs: endsAt - (cycle * cycleMs + napStartsAt),
    seatExit: {
      startedAt: now,
      endsAt,
      fromX: frame.x,
      fromBottom: frame.bottom,
      landingX,
      walkingAt,
    },
  }
}

export function pauseCat(
  current: CatRoutine,
  now: number,
  action?: CatAction,
): CatRoutine {
  const routine = completeCatYarn(completeCatChase(current, now), now)
  if (routine.chase || routine.yarnPlay || routine.seatExit) return routine
  if (action === 'belly-rub' && !getCatFrame(routine, now).canRubBelly)
    return routine
  return {
    ...routine,
    offsetMs: now - routineTime(now, routine),
    interaction: { startedAt: now, action },
  }
}

export function resumeCat(current: CatRoutine, now: number): CatRoutine {
  const routine = completeCatYarn(completeCatChase(current, now), now)
  if (routine.chase || routine.yarnPlay) return routine
  return {
    ...routine,
    offsetMs: now - routineTime(now, routine),
    interaction: undefined,
  }
}

export function getCatFrame(
  routine: CatRoutine,
  now: number,
  reducedMotion = false,
) {
  const { yarnPlay } = routine
  const yarnFrame = yarnPlay && getCatYarnFrame(yarnPlay, now, reducedMotion)
  if (yarnFrame)
    return {
      ...yarnFrame,
      bottom: CAT_FLOOR_BOTTOM,
      onSeat: undefined,
      napSeat: undefined,
      airborne: false,
      chasing: false,
      playingYarn: true,
      prey: undefined,
      runFrame: 0,
      flowerSlot: undefined,
      sniffFrame: 0,
      canRubBelly: false,
      menuOpen: false,
    } as const
  const yarnBall = yarnPlay
    ? yarnBallAt(yarnPlay, now)
    : (routine.yarnRest ?? initialYarnBall)
  const exit = routine.seatExit
  if (exit && now < exit.endsAt) {
    const elapsed = Math.max(0, now - exit.startedAt)
    const hopping =
      exit.walkingAt > exit.startedAt && elapsed < CAT_SEAT_EXIT.jumpMs
    const walking = now >= exit.walkingAt
    const progress = hopping ? elapsed / CAT_SEAT_EXIT.jumpMs : 0
    const walkProgress = walking
      ? (now - exit.walkingAt) / (exit.endsAt - exit.walkingAt)
      : 0
    const airborne = hopping && !reducedMotion
    const x = airborne
      ? exit.fromX + (exit.landingX - exit.fromX) * progress
      : exit.landingX +
        (reducedMotion
          ? 0
          : (CAT_REST_SPOTS.right - exit.landingX) * walkProgress)
    return {
      pose: airborne
        ? 'jump-down'
        : walking && !reducedMotion
          ? 'walking'
          : 'crouch',
      x,
      bottom: airborne
        ? exit.fromBottom +
          (CAT_FLOOR_BOTTOM - exit.fromBottom) * progress +
          jumpArc(progress)
        : CAT_FLOOR_BOTTOM,
      facing: (
        hopping
          ? exit.landingX >= exit.fromX
          : CAT_REST_SPOTS.right >= exit.landingX
      )
        ? 'right'
        : 'left',
      onSeat: undefined,
      napSeat: undefined,
      airborne,
      chasing: false,
      playingYarn: false,
      yarnBall,
      prey: undefined,
      runFrame: 0,
      flowerSlot: undefined,
      sniffFrame: 0,
      canRubBelly: false,
      menuOpen: false,
      walkFrame: walking
        ? Math.floor((now - exit.walkingAt) / CAT_WALK_FRAME_MS) % 4
        : 0,
      nextMs: Math.min(
        exit.endsAt - now,
        airborne ? CAT_JUMP_UPDATE_MS : CAT_WALK_UPDATE_MS,
      ),
    } as const
  }
  const chaseFrame =
    routine.chase && getCatChaseFrame(routine.chase, now, reducedMotion)
  if (chaseFrame)
    return {
      ...chaseFrame,
      onSeat: undefined,
      napSeat: undefined,
      flowerSlot: undefined,
      sniffFrame: 0,
      playingYarn: false,
      yarnBall,
    }
  const time = routineTime(now, routine)
  let stepElapsed = ((time % cycleMs) + cycleMs) % cycleMs
  const cycle = Math.floor(time / cycleMs)
  const groomingCycle = cycle % CAT_GROOMING_EVERY_CYCLES === 0
  const seat = stepElapsed >= napStartsAt ? napSeat(routine, cycle) : undefined
  const floorSteps = groomingCycle
    ? reducedMotion
      ? CAT_ROUTINE
      : groomingRoutine
    : bellyRoutine
  const steps = seat ? seatTrips[seat] : floorSteps
  if (seat) stepElapsed -= napStartsAt
  let step: (typeof steps)[number] = sitting
  for (const candidate of steps) {
    if (stepElapsed < candidate.durationMs) {
      step = candidate
      break
    }
    stepElapsed -= candidate.durationMs
  }
  const startX = CAT_REST_SPOTS[step.spot]
  const walking = step.pose === 'walking'
  const moving = walking && !reducedMotion
  const jumping = step.pose === 'jump-up' || step.pose === 'jump-down'
  const airborne = jumping && !reducedMotion
  const progress = stepElapsed / step.durationMs
  const x =
    'to' in step && !reducedMotion
      ? startX + (CAT_REST_SPOTS[step.to] - startX) * progress
      : startX
  const bottomStart = spotBottom(step.spot)
  const onSeat =
    !airborne && bottomStart !== CAT_FLOOR_BOTTOM ? seat : undefined
  let bottom = bottomStart
  if (airborne && 'to' in step) {
    bottom += (spotBottom(step.to) - bottomStart) * progress + jumpArc(progress)
  }
  const remaining = step.durationMs - stepElapsed
  const { interaction } = routine
  const action = interaction?.action
  const actionElapsed = interaction
    ? Math.max(0, now - interaction.startedAt)
    : 0
  const actionLeft = action ? actionDuration(action) - actionElapsed : 0
  const sniffing = interaction?.action === 'sniffing' && actionLeft > 0
  const menuOpen = !!interaction && !action
  const canRubBelly = step.pose === 'belly-up' && actionLeft <= 0
  const restPose =
    reducedMotion && jumping
      ? 'crouch'
      : reducedMotion && step.pose === 'belly-roll'
        ? 'loaf'
        : step.pose
  const frameMs = airborne
    ? CAT_JUMP_UPDATE_MS
    : moving
      ? CAT_WALK_UPDATE_MS
      : remaining

  return {
    x,
    bottom,
    onSeat,
    napSeat: seat,
    airborne,
    chasing: false,
    playingYarn: false,
    yarnBall,
    prey: undefined,
    runFrame: 0,
    flowerSlot: sniffing ? interaction.flower.slot : undefined,
    sniffFrame: sniffing
      ? Math.floor(actionElapsed / CAT_FLOWER_SNIFF.frameMs) % 2
      : 0,
    facing: step.facing,
    pose:
      action && actionLeft > 0
        ? action
        : menuOpen && !canRubBelly
          ? 'sitting'
          : restPose,
    canRubBelly,
    walkFrame: moving ? Math.floor(stepElapsed / CAT_WALK_FRAME_MS) % 4 : 0,
    nextMs: menuOpen
      ? null
      : actionLeft > 0
        ? sniffing
          ? Math.min(
              actionLeft,
              CAT_FLOWER_SNIFF.frameMs -
                (actionElapsed % CAT_FLOWER_SNIFF.frameMs),
            )
          : actionLeft
        : Math.min(remaining, frameMs),
    menuOpen,
  } as const
}
