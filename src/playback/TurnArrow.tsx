import type { Face } from '../cube/cube'
import { type QuarterTurn, turnDegrees } from './turns'

// Side of the front (of the top, for the back) the arrow lies on, and the way it points on a clockwise turn
const STRAIGHT: Record<Exclude<Face, 'F'>, { x: number; y: number; angle: number }> = {
  U: { x: 0, y: -1, angle: 180 },
  D: { x: 0, y: 1, angle: 0 },
  R: { x: 1, y: 0, angle: -90 },
  L: { x: -1, y: 0, angle: 90 },
  B: { x: 0, y: -1, angle: 180 },
}

/** An arrow lying on the cube that shows which way to turn. It is on the front, or on top for the back. */
export function TurnArrow({ turn }: { turn: QuarterTurn }) {
  const face = turn[0] as Face
  const reversed = turnDegrees(turn) < 0

  if (face === 'F') {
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
  const { x, y, angle } = STRAIGHT[face]
  return (
    <svg
      className="turn-arrow"
      viewBox="-50 -12 100 24"
      style={{
        transform: `${face === 'B' ? 'rotateX(90deg) ' : ''}translate3d(${offset(x)}, ${offset(y)}, calc(var(--cube) / 2 + 2px)) rotate(${angle + (reversed ? 180 : 0)}deg)`,
      }}
    >
      <path d="M -34 0 H 34 M 25 -8 L 34 0 L 25 8" />
      <path d="M -34 0 H 34 M 25 -8 L 34 0 L 25 8" />
    </svg>
  )
}
