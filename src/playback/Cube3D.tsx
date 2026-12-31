import type { CSSProperties } from 'react'
import { FACE_NORMALS, FACES, type Face, type Move } from '../cube/cube'
import type { ColorName } from '../detect/colors'
import './playback.css'
import { TurnArrow } from './TurnArrow'
import { type Cubie, isInLayer, splitIntoCubies, turnDegrees } from './turns'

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

type Props = {
  stickers: readonly ColorName[]
  /** The turn to demonstrate over and over. The cube stands still without it. */
  move?: Move
}

export function Cube3D({ stickers, move }: Props) {
  const size = Math.sqrt(stickers.length / 6)
  const cubies = splitIntoCubies(stickers)
  const turning = move ? cubies.filter((c) => isInLayer(c, move[0] as Face, size)) : []
  const still = cubies.filter((cubie) => !turning.includes(cubie))
  const render = (cubie: Cubie<ColorName>) => (
    <CubieView key={cubie.position.join()} cubie={cubie} />
  )

  let turn: CSSProperties | undefined
  if (move) {
    const [x, y, z] = FACE_NORMALS[move[0] as Face]
    // CSS y points down
    const axis = `${x}, ${-y}, ${z}`
    turn = {
      '--start': `rotate3d(${axis}, 0deg)`,
      '--end': `rotate3d(${axis}, ${turnDegrees(move)}deg)`,
    } as CSSProperties
  }

  return (
    <div className="cube3d" style={{ '--size': size } as CSSProperties} aria-hidden="true">
      <div className="cube3d-view">
        {still.map(render)}
        {move && (
          <div className="turning-layer" style={turn}>
            {turning.map(render)}
          </div>
        )}
        {move && <TurnArrow move={move} />}
      </div>
    </div>
  )
}
