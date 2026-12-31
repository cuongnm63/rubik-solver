import type { Face } from '../cube/cube'
import { type QuarterTurn, turnDegrees } from './turns'

// Side of the front the arrow lies on, and the way it points on a clockwise turn
const STRAIGHT: Partial<Record<Face, { x: number; y: number; angle: number }>> = {
  U: { x: 0, y: -1, angle: 180 },
  D: { x: 0, y: 1, angle: 0 },
  R: { x: 1, y: 0, angle: -90 },
  L: { x: -1, y: 0, angle: 90 },
}

/** An arrow lying on the front of the cube that shows which way to turn. */
export function TurnArrow({ turn }: { turn: QuarterTurn }) {
  const face = turn[0] as Face
  if (face === 'B') return null
  const reversed = turnDegrees(turn) < 0
  const straight = STRAIGHT[face]

  if (!straight) {
    return (
      <svg
        className="turn-arrow turn-arrow-round"
        viewBox="-50 -50 100 100"
        style={{
          transform: `translateZ(calc(var(--cube) / 2 + 2px)) scaleX(${reversed ? -1 : 1})`,
        }}
      >
        <path d="M -20 20 A 28 28 0 1 1 20 20 M 34 20 L 19 21 L 20 6" />
        <path d="M -20 20 A 28 28 0 1 1 20 20 M 34 20 L 19 21 L 20 6" />
      </svg>
    )
  }

  const offset = (side: number) => `calc((var(--cube) - var(--cubie)) / 2 * ${side})`
  return (
    <svg
      className="turn-arrow"
      viewBox="-50 -12 100 24"
      style={{
        transform: `translate3d(${offset(straight.x)}, ${offset(straight.y)}, calc(var(--cube) / 2 + 2px)) rotate(${straight.angle + (reversed ? 180 : 0)}deg)`,
      }}
    >
      <path d="M -34 0 H 34 M 25 -8 L 34 0 L 25 8" />
      <path d="M -34 0 H 34 M 25 -8 L 34 0 L 25 8" />
    </svg>
  )
}
