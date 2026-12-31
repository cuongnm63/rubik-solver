import type { CSSProperties } from 'react'
import { FACE_NORMALS, FACES, type Face } from '../cube/cube'
import type { ColorName } from '../detect/colors'
import './playback.css'
import { TurnArrow } from './TurnArrow'
import { type Cubie, isInLayer, type QuarterTurn, splitIntoCubies, turnDegrees } from './turns'

const FACE_ROTATION: Record<Face, string> = {
  F: '',
  R: 'rotateY(90deg)',
  B: 'rotateY(180deg)',
  L: 'rotateY(-90deg)',
  U: 'rotateX(90deg)',
  D: 'rotateX(-90deg)',
}

function CubieView({ cubie }: { cubie: Cubie<ColorName> }) {
  const [x, y, z] = cubie.position.map((value) => `calc(var(--cubie) / 2 * ${value})`)
  return (
    <div className="cubie" style={{ transform: `translate3d(${x}, calc(${y} * -1), ${z})` }}>
      {FACES.map((face) => (
        <div
          key={face}
          className="cubie-face"
          style={{ transform: `${FACE_ROTATION[face]} translateZ(calc(var(--cubie) / 2))` }}
        >
          {cubie.colors[face] && <span className="sticker" data-color={cubie.colors[face]} />}
        </div>
      ))}
    </div>
  )
}

/** `show` turns the layer and brings it back. `turn` leaves it turned. */
export type Motion = 'none' | 'show' | 'turn'

type Props = {
  stickers: readonly ColorName[]
  /** The next turn: its layer stands out, with an arrow on it. */
  turn?: QuarterTurn
  motion?: Motion
  onMotionEnd?: () => void
}

export function Cube3D({ stickers, turn, motion = 'none', onMotionEnd }: Props) {
  const size = Math.sqrt(stickers.length / 6)
  const cubies = splitIntoCubies(stickers)
  const turning = turn ? cubies.filter((c) => isInLayer(c, turn[0] as Face, size)) : []
  const still = cubies.filter((cubie) => !turning.includes(cubie))
  const render = (cubie: Cubie<ColorName>) => (
    <CubieView key={cubie.position.join()} cubie={cubie} />
  )

  let rotation: CSSProperties | undefined
  if (turn) {
    const [x, y, z] = FACE_NORMALS[turn[0] as Face]
    // CSS y points down
    const axis = `${x}, ${-y}, ${z}`
    rotation = {
      '--start': `rotate3d(${axis}, 0deg)`,
      '--end': `rotate3d(${axis}, ${turnDegrees(turn)}deg)`,
    } as CSSProperties
  }

  return (
    <div className="cube3d" style={{ '--size': size } as CSSProperties} aria-hidden="true">
      <div className="cube3d-view">
        <div className={turn ? 'still-part still-part-dim' : 'still-part'}>{still.map(render)}</div>
        {turn && (
          <div
            className={`turning-layer motion-${motion}`}
            style={rotation}
            onAnimationEnd={onMotionEnd}
          >
            {turning.map(render)}
          </div>
        )}
        {turn && motion === 'none' && <TurnArrow turn={turn} />}
      </div>
    </div>
  )
}
