import { useEffect, useState, type PointerEvent } from 'react'
import { dawn, dayLength, dusk, night } from '../../game/systems/daylight'
import { seekScene, useSceneClock } from '../../store/sceneClock'

const percent = (ms: number) => (100 * ms) / dayLength + '%'
const colors = `#ffce60 0 ${percent(dusk)}, #f58e75 ${percent(dusk)} ${percent(night)}, #7779b4 ${percent(night)} ${percent(dawn)}, #8cd9dd ${percent(dawn)} 100%`

function turn(event: PointerEvent<SVGSVGElement>) {
  const dial = event.currentTarget
  if (!dial.hasPointerCapture(event.pointerId)) return
  const rect = dial.getBoundingClientRect()
  const x = event.clientX - rect.left - rect.width / 2
  const y = event.clientY - rect.top - rect.height / 2
  if (Math.hypot(x, y) < rect.width / 10) return
  const angle = Math.atan2(x, -y)
  seekScene(((angle / (2 * Math.PI) + 1) % 1) * dayLength)
}

export function SceneClock() {
  const { startedAt, position } = useSceneClock()
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 500)
    return () => clearInterval(timer)
  }, [])
  const elapsed = Math.max(position, now - startedAt) % dayLength
  return (
    <div className="hud-item scene-clock">
      <svg
        viewBox="0 0 48 48"
        aria-hidden="true"
        style={{ background: `conic-gradient(${colors})` }}
        onPointerDown={(e) => {
          if (e.button === 0) {
            e.currentTarget.setPointerCapture(e.pointerId)
            turn(e)
          }
        }}
        onPointerMove={turn}
      >
        <circle cx="24" cy="24" r="18" fill="var(--color-garden-stage)" />
        <circle cx="34" cy="23" r="4" fill="#f6af30" />
        <path d="M16 18a6 6 0 1 0 3 10 7 7 0 0 1-3-10" fill="#7779b4" />
        <path
          d="M24 26V4"
          transform={`rotate(${(elapsed * 360) / dayLength} 24 24)`}
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle cx="24" cy="24" r="3" fill="currentColor" />
      </svg>
      <input
        type="range"
        min={0}
        max={dayLength / 1000 - 1}
        step={1}
        value={Math.floor(elapsed / 1000)}
        aria-label="Tua thời gian ngày đêm"
        style={{ background: `linear-gradient(to right, ${colors})` }}
        onChange={(event) =>
          seekScene(event.currentTarget.valueAsNumber * 1000)
        }
      />
    </div>
  )
}
