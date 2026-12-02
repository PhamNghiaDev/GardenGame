import { expect, it } from 'vitest'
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
  CAT_REST_SPOTS,
  CAT_ROUTINE,
  CAT_SEAT_MOTION,
  CAT_STOOL_BOTTOM,
  CAT_SEAT_EVERY_CYCLES,
  CAT_SEAT_EXIT,
  CAT_YARN,
} from '../config/pets'
import type { GameSave, PotId } from '../types'
import { catChaseEnd } from './catChase'
import { catFlowerApproach, chooseCatFlower } from './catFlower'
import { catYarnEnd, initialYarnBall } from './catYarn'
import {
  claimCatYarnBond,
  getCatFrame,
  pauseCat,
  updateCatSeats,
  resumeCat,
  updateCatChase,
  updateCatFlowerVisit,
  updateCatYarn,
} from './pets'

const initial = { offsetMs: 0 }
const stoolSeats = { stool: true, bench: false }
const benchSeats = { stool: false, bench: true }
const bothSeats = { stool: true, bench: true }
const emptySeats = { stool: false, bench: false }
const stoolRoutine = { ...initial, seats: stoolSeats }
const { approach: stoolApproach, leave: stoolLeave } = CAT_SEAT_MOTION.stool
const walkStartsAt = CAT_ROUTINE[0].durationMs
const walkEndsAt = walkStartsAt + CAT_ROUTINE[1].durationMs
const wakeStartsAt = CAT_ROUTINE.slice(0, 5).reduce(
  (total, step) => total + step.durationMs,
  0,
)
const cycleMs = CAT_ROUTINE.reduce((total, step) => total + step.durationMs, 0)
const walkRightStartsAt = walkEndsAt + CAT_ROUTINE[2].durationMs
const bellyRollAt = cycleMs + walkEndsAt + CAT_BELLY_REST_START_MS
const bellyUpAt = bellyRollAt + CAT_BELLY_REST_FRAMES[0].durationMs
const walkToStoolAt = wakeStartsAt - CAT_ROUTINE[4].durationMs
const jumpToStoolAt =
  walkToStoolAt + stoolApproach[0].durationMs + stoolApproach[1].durationMs
const sleepOnStoolAt =
  walkToStoolAt +
  stoolApproach.reduce((duration, step) => duration + step.durationMs, 0)

it('walks between spots, changes foot position and eventually sleeps', () => {
  expect(getCatFrame(initial, 0).pose).toBe('sitting')
  expect(getCatFrame(initial, walkStartsAt)).toMatchObject({
    x: CAT_REST_SPOTS.right,
    pose: 'walking',
  })
  expect(getCatFrame(initial, walkStartsAt + 200).walkFrame).toBe(1)
  expect(getCatFrame(initial, (walkStartsAt + walkEndsAt) / 2).x).toBeCloseTo(
    (CAT_REST_SPOTS.left + CAT_REST_SPOTS.right) / 2,
  )
  expect(getCatFrame(initial, walkEndsAt)).toMatchObject({
    x: CAT_REST_SPOTS.left,
    pose: 'loaf',
  })
  const sleepAt =
    walkEndsAt + CAT_ROUTINE[2].durationMs + CAT_ROUTINE[3].durationMs
  expect(getCatFrame(initial, sleepAt)).toMatchObject({
    x: CAT_REST_SPOTS.right,
    pose: 'sleeping',
  })
  expect(getCatFrame(initial, wakeStartsAt - 1).pose).toBe('sleeping')
})

it('wakes, stretches and yawns at the sleeping spot before resuming the routine', () => {
  let now = wakeStartsAt
  for (const step of CAT_ROUTINE.slice(5)) {
    expect(getCatFrame(initial, now)).toMatchObject({
      pose: step.pose,
      x: CAT_REST_SPOTS.right,
      nextMs: step.durationMs,
    })
    expect(getCatFrame(initial, now + step.durationMs - 1, true)).toMatchObject(
      {
        pose: step.pose,
        x: CAT_REST_SPOTS.right,
        nextMs: 1,
      },
    )
    now += step.durationMs
  }
  expect(getCatFrame(initial, now)).toMatchObject({
    pose: 'sitting',
    x: CAT_REST_SPOTS.right,
  })
  expect(getCatFrame(initial, now + walkStartsAt).pose).toBe('walking')
})

it('resumes the same wake-up pose after petting', () => {
  const midStretch = wakeStartsAt + CAT_ROUTINE[5].durationMs + 100
  const petted = pauseCat(initial, midStretch, 'pet')
  const afterPet = midStretch + CAT_ACTION_DURATION_MS.pet
  expect(getCatFrame(petted, afterPet - 1).pose).toBe('pet')
  expect(getCatFrame(petted, afterPet)).toEqual(
    getCatFrame(initial, midStretch),
  )
  expect(
    getCatFrame(petted, afterPet + CAT_ROUTINE[6].durationMs - 100).pose,
  ).toBe('yawning')
})

it('alternates ordinary rests with grooming and keeps the cat on the same spot', () => {
  let now = CAT_GROOMING_START_MS
  expect(getCatFrame(initial, now - 1)).toMatchObject({
    pose: 'sitting',
    nextMs: 1,
  })
  for (const frame of CAT_GROOMING_FRAMES) {
    expect(getCatFrame(initial, now)).toMatchObject({
      pose: frame.pose,
      facing: 'left',
      x: CAT_REST_SPOTS.right,
      nextMs: frame.durationMs,
    })
    expect(getCatFrame(initial, now, true).pose).toBe('sitting')
    now += frame.durationMs
  }
  expect(getCatFrame(initial, now).pose).toBe('sitting')
  expect(getCatFrame(initial, walkStartsAt).pose).toBe('walking')
  expect(getCatFrame(initial, cycleMs + CAT_GROOMING_START_MS).pose).toBe(
    'sitting',
  )
  expect(
    getCatFrame(
      initial,
      cycleMs * CAT_GROOMING_EVERY_CYCLES + CAT_GROOMING_START_MS,
    ).pose,
  ).toBe('paw-raised')
})

it('returns to the same grooming frame after feeding', () => {
  const midLick = CAT_GROOMING_START_MS + CAT_GROOMING_FRAMES[0].durationMs + 50
  const feeding = pauseCat(initial, midLick, 'feed')
  const finished = midLick + CAT_ACTION_DURATION_MS.feed
  expect(getCatFrame(feeding, finished - 1).pose).toBe('feed')
  expect(getCatFrame(feeding, finished)).toEqual(getCatFrame(initial, midLick))
})

it('rolls onto its back during alternate rests and returns to the same spot', () => {
  expect(getCatFrame(initial, bellyUpAt - cycleMs).pose).toBe('loaf')
  expect(getCatFrame(initial, bellyRollAt).pose).toBe('belly-roll')
  expect(getCatFrame(initial, bellyRollAt, true).pose).toBe('loaf')
  expect(getCatFrame(initial, bellyUpAt, true)).toMatchObject({
    pose: 'belly-up',
    canRubBelly: true,
    x: CAT_REST_SPOTS.left,
  })
  const rollBackAt = bellyUpAt + CAT_BELLY_REST_FRAMES[1].durationMs
  expect(getCatFrame(initial, rollBackAt)).toMatchObject({
    pose: 'belly-roll',
    canRubBelly: false,
    x: CAT_REST_SPOTS.left,
  })
  expect(
    getCatFrame(initial, rollBackAt + CAT_BELLY_REST_FRAMES[2].durationMs).pose,
  ).toBe('loaf')
})

it('holds the belly-up rest while choosing an action and resumes it after a rub', () => {
  const openedAt = bellyUpAt + CAT_BELLY_REST_FRAMES[1].durationMs - 1
  const menu = pauseCat(initial, openedAt)
  const rubbedAt = openedAt + 10_000
  expect(getCatFrame(menu, rubbedAt)).toMatchObject({
    pose: 'belly-up',
    menuOpen: true,
    canRubBelly: true,
    nextMs: null,
  })
  const rubbing = pauseCat(menu, rubbedAt, 'belly-rub')
  const finishedAt = rubbedAt + CAT_ACTION_DURATION_MS['belly-rub']
  expect(getCatFrame(rubbing, finishedAt - 1)).toMatchObject({
    pose: 'belly-rub',
    canRubBelly: false,
    x: CAT_REST_SPOTS.left,
  })
  expect(getCatFrame(rubbing, finishedAt)).toMatchObject({
    pose: 'belly-up',
    canRubBelly: true,
    nextMs: 1,
  })
  expect(getCatFrame(rubbing, finishedAt + 1).pose).toBe('belly-roll')
})

it('rejects belly rubs while sitting, rolling, or already being rubbed', () => {
  expect(pauseCat(initial, 0, 'belly-rub')).toBe(initial)
  expect(pauseCat(initial, bellyRollAt, 'belly-rub')).toBe(initial)
  const rubbing = pauseCat(initial, bellyUpAt, 'belly-rub')
  expect(pauseCat(rubbing, bellyUpAt + 100, 'belly-rub')).toBe(rubbing)
})

it('walks to the stool, jumps along an arc, naps and jumps back to the floor', () => {
  const withStool = (now: number) => getCatFrame(stoolRoutine, now)
  expect(withStool(walkToStoolAt)).toMatchObject({
    pose: 'walking',
    x: CAT_REST_SPOTS.right,
    bottom: CAT_FLOOR_BOTTOM,
  })
  expect(withStool(jumpToStoolAt)).toMatchObject({
    pose: 'jump-up',
    x: CAT_REST_SPOTS.stoolBase,
    bottom: CAT_FLOOR_BOTTOM,
    airborne: true,
  })
  const nearApex = withStool(jumpToStoolAt + stoolApproach[2].durationMs * 0.75)
  expect(nearApex.x).toBeGreaterThan(CAT_REST_SPOTS.stoolBase)
  expect(nearApex.x).toBeLessThan(CAT_REST_SPOTS.stoolSeat)
  expect(nearApex.bottom).toBeGreaterThan(CAT_STOOL_BOTTOM)
  expect(withStool(sleepOnStoolAt)).toMatchObject({
    pose: 'sleeping',
    x: CAT_REST_SPOTS.stoolSeat,
    bottom: CAT_STOOL_BOTTOM,
    onSeat: 'stool',
    airborne: false,
  })
  const jumpDownAt =
    cycleMs -
    stoolLeave
      .slice(2)
      .reduce((duration, step) => duration + step.durationMs, 0)
  expect(withStool(jumpDownAt)).toMatchObject({
    pose: 'jump-down',
    bottom: CAT_STOOL_BOTTOM,
    onSeat: undefined,
    airborne: true,
  })
  expect(withStool(jumpDownAt + stoolLeave[2].durationMs)).toMatchObject({
    pose: 'crouch',
    x: CAT_REST_SPOTS.stoolBase,
    bottom: CAT_FLOOR_BOTTOM,
    airborne: false,
  })
  expect(withStool(cycleMs + sleepOnStoolAt)).toMatchObject({
    pose: 'sleeping',
    x: CAT_REST_SPOTS.right,
    onSeat: undefined,
  })
})

it('stays on the floor when the stool is stored or placed after the visit would start', () => {
  const empty = updateCatSeats(initial, 0, emptySeats)
  const placed = updateCatSeats(empty, sleepOnStoolAt - 1, stoolSeats)
  for (const routine of [empty, placed]) {
    expect(getCatFrame(routine, sleepOnStoolAt)).toMatchObject({
      pose: 'sleeping',
      x: CAT_REST_SPOTS.right,
      bottom: CAT_FLOOR_BOTTOM,
      onSeat: undefined,
    })
  }
  const nextVisitAt = CAT_SEAT_EVERY_CYCLES * cycleMs + sleepOnStoolAt
  expect(getCatFrame(placed, nextVisitAt).onSeat).toBe('stool')
})

it('keeps the new resting spot during a menu pause and respects reduced motion', () => {
  expect(getCatFrame(stoolRoutine, jumpToStoolAt + 200, true)).toMatchObject({
    pose: 'crouch',
    bottom: CAT_FLOOR_BOTTOM,
    airborne: false,
  })
  const menu = pauseCat(stoolRoutine, sleepOnStoolAt)
  const now = sleepOnStoolAt + 10_000
  expect(getCatFrame(menu, now)).toMatchObject({
    x: CAT_REST_SPOTS.stoolSeat,
    onSeat: 'stool',
    menuOpen: true,
  })
  expect(getCatFrame(resumeCat(menu, now), now, true)).toMatchObject({
    pose: 'sleeping',
    x: CAT_REST_SPOTS.stoolSeat,
    onSeat: 'stool',
  })
})

const benchApproach = CAT_SEAT_MOTION.bench.approach
const benchLeave = CAT_SEAT_MOTION.bench.leave
const jumpToBenchAt =
  walkToStoolAt + benchApproach[0].durationMs + benchApproach[1].durationMs
const sleepOnBenchAt =
  walkToStoolAt + benchApproach.reduce((ms, step) => ms + step.durationMs, 0)

it('alternates the bench and stool across furniture naps, with floor naps in between', () => {
  const both = updateCatSeats(initial, 0, bothSeats)
  const takeoff = getCatFrame(both, jumpToBenchAt + 200)
  expect(takeoff).toMatchObject({
    pose: 'jump-up',
    facing: 'left',
    airborne: true,
  })
  expect(takeoff.x).toBeLessThan(CAT_REST_SPOTS.benchBase)
  expect(getCatFrame(both, sleepOnBenchAt)).toMatchObject({
    pose: 'sleeping',
    onSeat: 'bench',
    x: CAT_REST_SPOTS.benchSeat,
    bottom: CAT_BENCH_BOTTOM,
  })
  const leaveAt =
    cycleMs - benchLeave.slice(2).reduce((ms, step) => ms + step.durationMs, 0)
  expect(getCatFrame(both, leaveAt)).toMatchObject({
    pose: 'jump-down',
    facing: 'right',
    airborne: true,
  })
  expect(getCatFrame(both, cycleMs + sleepOnBenchAt).onSeat).toBeUndefined()
  expect(
    getCatFrame(both, CAT_SEAT_EVERY_CYCLES * cycleMs + sleepOnBenchAt).onSeat,
  ).toBe('stool')
  expect(getCatFrame(both, jumpToBenchAt + 200, true)).toMatchObject({
    pose: 'crouch',
    bottom: CAT_FLOOR_BOTTOM,
    airborne: false,
  })
})

it('alights near a stored bench, returns to the floor and uses the stool on the next eligible nap', () => {
  const both = updateCatSeats(initial, 0, bothSeats)
  const frame = getCatFrame(both, sleepOnBenchAt)
  const removed = updateCatSeats(both, sleepOnBenchAt, stoolSeats)
  const exit = removed.seatExit
  if (!exit) throw new Error('Expected the cat to hop off')
  expect(getCatFrame(removed, sleepOnBenchAt)).toMatchObject({
    x: frame.x,
    bottom: frame.bottom,
    pose: 'jump-down',
    onSeat: undefined,
  })
  expect(
    getCatFrame(removed, sleepOnBenchAt + CAT_SEAT_EXIT.jumpMs),
  ).toMatchObject({
    x: CAT_REST_SPOTS.benchBase,
    bottom: CAT_FLOOR_BOTTOM,
    pose: 'crouch',
  })
  expect(getCatFrame(removed, exit.endsAt)).toMatchObject({
    pose: 'sleeping',
    x: CAT_REST_SPOTS.right,
    onSeat: undefined,
  })
  const nextNap =
    exit.endsAt +
    CAT_SEAT_EVERY_CYCLES * cycleMs +
    sleepOnStoolAt -
    walkToStoolAt
  expect(getCatFrame(removed, nextNap).onSeat).toBe('stool')
})

it('waits until another nap to use a newly placed bench and leaves the bench with reduced motion', () => {
  const empty = updateCatSeats(initial, 0, emptySeats)
  const late = updateCatSeats(empty, sleepOnBenchAt, benchSeats)
  expect(getCatFrame(late, sleepOnBenchAt).onSeat).toBeUndefined()
  const nextNap = CAT_SEAT_EVERY_CYCLES * cycleMs + sleepOnBenchAt
  expect(getCatFrame(late, nextNap).onSeat).toBe('bench')
  const stored = updateCatSeats(late, nextNap, emptySeats, true)
  expect(getCatFrame(stored, nextNap, true)).toMatchObject({
    bottom: CAT_FLOOR_BOTTOM,
    onSeat: undefined,
    airborne: false,
  })
})

it('waits for visible insects and a late idle moment before chasing', () => {
  const idleAt = CAT_CHASE.idleBeforeMs
  expect(updateCatChase(initial, idleAt, null)).toBe(initial)
  expect(updateCatChase(initial, idleAt, undefined)).toBe(initial)
  expect(updateCatChase(initial, idleAt - 1, 'butterfly')).toBe(initial)
  expect(updateCatChase(initial, walkStartsAt, 'butterfly')).toBe(initial)
  const paused = pauseCat(initial, idleAt)
  expect(updateCatChase(paused, idleAt + 100, 'butterfly')).toBe(paused)
  expect(updateCatChase(initial, idleAt, 'butterfly').chase?.kind).toBe(
    'butterfly',
  )
})

it.each(['butterfly', 'firefly'] as const)(
  'runs after a %s, paws gently and returns to the same idle spot',
  (kind) => {
    const idleAt = CAT_CHASE.idleBeforeMs
    const active = updateCatChase(initial, idleAt, kind)
    const runAt = idleAt + CAT_CHASE.noticeMs
    const pawAt = runAt + CAT_CHASE.runMs
    const returningAt = pawAt + CAT_CHASE.pawMs + CAT_CHASE.watchMs
    const end = returningAt + CAT_CHASE.returnMs
    expect(getCatFrame(active, idleAt)).toMatchObject({
      pose: 'crouch',
      x: CAT_REST_SPOTS.right,
      prey: { kind },
    })
    const running = getCatFrame(active, runAt + CAT_CHASE.strideMs)
    expect(running).toMatchObject({
      pose: 'running',
      runFrame: 1,
      prey: { kind },
    })
    expect(running.x).toBeLessThan(CAT_REST_SPOTS.right)
    expect(running.prey?.x).toBeLessThan(running.x)
    expect(getCatFrame(active, pawAt)).toMatchObject({
      pose: 'pawing',
      x: CAT_CHASE.turnX,
      prey: { kind },
    })
    expect(getCatFrame(active, returningAt)).toMatchObject({
      pose: 'walking',
      facing: 'right',
      prey: undefined,
    })
    expect(pauseCat(active, pawAt, 'pet')).toBe(active)
    expect(getCatFrame(active, pawAt, true)).toMatchObject({
      pose: 'sitting',
      prey: undefined,
      x: CAT_REST_SPOTS.right,
    })
    const finished = updateCatChase(active, end, kind)
    expect(finished.chase).toBeUndefined()
    expect(getCatFrame(finished, end)).toEqual(getCatFrame(initial, idleAt))
    expect(updateCatChase(finished, end + cycleMs, kind)).toBe(finished)
  },
)

it('returns smoothly from the current spot if insects disappear while running', () => {
  const at = CAT_CHASE.idleBeforeMs
  const active = updateCatChase(initial, at, 'firefly')
  const lostAt = at + CAT_CHASE.noticeMs + CAT_CHASE.runMs / 2
  const before = getCatFrame(active, lostAt)
  expect(updateCatChase(active, lostAt, undefined)).toBe(active)
  const returning = updateCatChase(active, lostAt, null)
  expect(getCatFrame(returning, lostAt)).toMatchObject({
    x: before.x,
    prey: undefined,
    pose: 'walking',
    facing: 'right',
  })
  expect(getCatFrame(returning, lostAt + 200).x).toBeGreaterThan(before.x)
  const end = catChaseEnd(returning.chase!)
  expect(getCatFrame(updateCatChase(returning, end, null), end)).toEqual(
    getCatFrame(initial, at),
  )
})

const emptyPots = { left: null, center: null, right: null }
const matureRosie = { plantId: 'rosie', plantedAt: -200_000 } as const

function flowerArrival(slot: PotId) {
  const { x, facing } = catFlowerApproach(slot)
  const walk = facing === 'left' ? CAT_ROUTINE[1] : CAT_ROUTINE[3]
  const start = facing === 'left' ? walkStartsAt : walkRightStartsAt
  const from = CAT_REST_SPOTS[walk.spot]
  const to = CAT_REST_SPOTS[walk.to]
  return start + Math.round(walk.durationMs * ((x - from) / (to - from)))
}

it('selects visible blooms from both floor and hanging pots', () => {
  const pots = {
    left: { ...matureRosie, plantedAt: -5_000 },
    center: { plantId: 'plant-5', plantedAt: -200_000 },
    right: { plantId: 'plant-4', plantedAt: -200_000 },
    hangingLeft: { plantId: 'purple-bell-vine', plantedAt: -200_000 },
  } satisfies GameSave['pots']
  expect(chooseCatFlower(pots, 0, 0)?.slot).toBe('right')
  expect(chooseCatFlower(pots, 0, 1)?.slot).toBe('hangingLeft')
  expect(
    chooseCatFlower({ ...pots, right: null, hangingLeft: null }, 0, 0),
  ).toBeUndefined()
})

it.each(['left', 'center', 'right', 'hangingRight'] as const)(
  'pauses beside a blossom in %s, then resumes the same walk',
  (slot) => {
    const pots = { ...emptyPots, [slot]: matureRosie }
    const now = flowerArrival(slot)
    const before = getCatFrame(initial, now)
    const sniffing = updateCatFlowerVisit(initial, now, pots)
    expect(getCatFrame(sniffing, now)).toMatchObject({
      pose: 'sniffing',
      x: before.x,
      facing: catFlowerApproach(slot).facing,
      flowerSlot: slot,
      sniffFrame: 0,
    })
    expect(getCatFrame(sniffing, now + CAT_FLOWER_SNIFF.frameMs)).toMatchObject(
      {
        x: before.x,
        sniffFrame: 1,
      },
    )
    const end = now + CAT_FLOWER_SNIFF.durationMs
    expect(getCatFrame(sniffing, end)).toEqual(before)
    expect(updateCatFlowerVisit(sniffing, end, pots)).toBe(sniffing)
    expect(updateCatFlowerVisit(initial, now + cycleMs, pots)).toBe(initial)
  },
)

it('continues walking from the same point when a bloom is removed or replaced', () => {
  const now = flowerArrival('center')
  const pots = { ...emptyPots, center: matureRosie }
  const sniffing = updateCatFlowerVisit(initial, now, pots)
  const then = now + 600
  const before = getCatFrame(sniffing, then)
  const replacement = {
    ...pots,
    center: { ...matureRosie, plantedAt: -90_000 },
  }
  for (const changed of [emptyPots, replacement, undefined]) {
    const walking = updateCatFlowerVisit(sniffing, then, changed)
    expect(getCatFrame(walking, then)).toMatchObject({
      pose: 'walking',
      x: before.x,
      flowerSlot: undefined,
    })
  }
  expect(updateCatFlowerVisit(initial, now, emptyPots)).toBe(initial)
  expect(
    updateCatFlowerVisit(pauseCat(initial, now), now, pots).interaction?.action,
  ).toBeUndefined()
})

it('plays with a placed ball from an idle spot and waits between visits', () => {
  const start = CAT_YARN.idleBeforeMs
  expect(updateCatYarn(initial, start, false)).toBe(initial)
  expect(updateCatYarn(initial, start - 1, true)).toBe(initial)
  expect(updateCatYarn(initial, walkStartsAt, true)).toBe(initial)
  const menu = pauseCat(initial, start)
  expect(updateCatYarn(menu, start, true)).toBe(menu)

  const play = updateCatYarn(initial, start, true)
  const tapAt = start + CAT_YARN.minWalkMs + CAT_YARN.readyMs
  const rollAt = tapAt + CAT_YARN.tapLeadMs
  expect(getCatFrame(play, start)).toMatchObject({
    x: CAT_REST_SPOTS.right,
    pose: 'walking',
    playingYarn: true,
    yarnBall: initialYarnBall,
  })
  expect(getCatFrame(play, tapAt)).toMatchObject({
    pose: 'yarn-push',
    yarnBall: initialYarnBall,
  })
  const rolling = getCatFrame(play, rollAt + CAT_YARN.rollMs / 2)
  expect(rolling.yarnBall.x).toBeLessThan(CAT_YARN.rightX)
  expect(rolling.yarnBall.x).toBeGreaterThan(CAT_YARN.leftX)
  expect(rolling.yarnBall.rotation).toBeLessThan(0)
  expect(getCatFrame(play, rollAt + CAT_YARN.rollMs + 1)).toMatchObject({
    pose: 'walking',
    yarnBall: { x: CAT_YARN.leftX },
  })
  expect(updateCatChase(play, rollAt, 'butterfly')).toBe(play)
  expect(pauseCat(play, rollAt, 'pet')).toBe(play)

  const end = catYarnEnd(play.yarnPlay!)
  const finished = updateCatYarn(play, end, true)
  expect(getCatFrame(finished, end)).toMatchObject({
    pose: 'sitting',
    x: CAT_REST_SPOTS.right,
    playingYarn: false,
    yarnBall: { x: CAT_YARN.leftX },
  })
  expect(updateCatYarn(finished, end + cycleMs, true)).toBe(finished)
  const next = updateCatYarn(finished, end + 2 * cycleMs, true)
  const nextEnd = catYarnEnd(next.yarnPlay!)
  expect(getCatFrame(next, nextEnd).yarnBall.x).toBeCloseTo(CAT_YARN.rightX)
})

it('keeps the ball where it stopped and walks back if play is interrupted', () => {
  const start = CAT_YARN.idleBeforeMs
  const play = updateCatYarn(initial, start, true)
  const haltedAt =
    start + CAT_YARN.minWalkMs + CAT_YARN.readyMs + CAT_YARN.tapLeadMs + 100
  const during = getCatFrame(play, haltedAt)
  const halted = updateCatYarn(play, haltedAt, false)
  const following = getCatFrame(halted, haltedAt)
  expect(following).toMatchObject({
    pose: 'walking',
    x: during.x,
    yarnBall: during.yarnBall,
  })
  expect(getCatFrame(halted, haltedAt + 100).yarnBall).toEqual(during.yarnBall)
  const end = catYarnEnd(halted.yarnPlay!)
  expect(getCatFrame(updateCatYarn(halted, end, false), end)).toMatchObject({
    pose: 'sitting',
    x: CAT_REST_SPOTS.right,
    yarnBall: during.yarnBall,
  })
})

it('credits a roll once and skips a play interrupted before the ball moved', () => {
  const start = CAT_YARN.idleBeforeMs
  const play = updateCatYarn(initial, start, true)
  const rollAt =
    start + CAT_YARN.minWalkMs + CAT_YARN.readyMs + CAT_YARN.tapLeadMs
  expect(claimCatYarnBond(play, rollAt)).toBe(play)
  const credited = claimCatYarnBond(play, rollAt + 50)
  expect(credited.yarnPlay?.bondAwarded).toBe(true)
  expect(claimCatYarnBond(credited, rollAt + 200)).toBe(credited)
  const interrupted = updateCatYarn(play, rollAt - 50, false)
  expect(claimCatYarnBond(interrupted, rollAt + 50)).toBe(interrupted)
})

it.each(['pet', 'feed'] as const)(
  'pauses in place for %s and resumes from that position',
  (action) => {
    const now = walkStartsAt + 1_000
    const { x } = getCatFrame(initial, now)
    const menu = pauseCat(initial, now)
    expect(getCatFrame(menu, now + 500)).toMatchObject({
      x,
      pose: 'sitting',
      menuOpen: true,
      nextMs: null,
    })
    const interaction = pauseCat(menu, now + 500, action)
    expect(getCatFrame(interaction, now + 900)).toMatchObject({
      x,
      pose: action,
      menuOpen: false,
    })
    const end = now + 500 + CAT_ACTION_DURATION_MS[action]
    expect(getCatFrame(interaction, end)).toMatchObject({ x, pose: 'walking' })
    expect(getCatFrame(interaction, end + 200).x).toBeLessThan(x)
  },
)

it('can dismiss the menu and renders stationary frames with reduced motion', () => {
  const at = walkStartsAt + 800
  const paused = pauseCat(initial, at)
  const resumed = resumeCat(paused, at + 5_000)
  expect(getCatFrame(resumed, at + 5_000)).toMatchObject({
    x: getCatFrame(initial, at).x,
    pose: 'walking',
  })
  expect(getCatFrame(initial, at, true)).toMatchObject({
    x: CAT_REST_SPOTS.right,
    walkFrame: 0,
  })
})
