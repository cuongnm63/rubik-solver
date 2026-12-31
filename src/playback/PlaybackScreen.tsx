import { useState } from 'react'
import { applyMoves, type Move } from '../cube/cube'
import type { ColorName } from '../detect/colors'
import { Cube3D } from './Cube3D'
import { describeMove } from './turns'

type Props = {
  stickers: readonly ColorName[]
  moves: readonly Move[]
  onBack: () => void
  onRestart: () => void
}

/** Shows how to hold the cube, then one turn at a time, then the solved cube. */
export function PlaybackScreen({ stickers, moves, onBack, onRestart }: Props) {
  // -1 while showing how to hold the cube, moves.length once solved
  const [index, setIndex] = useState(moves.length === 0 ? 0 : -1)
  const solved = index === moves.length
  const holding = index === -1
  const move = moves[index]

  let title = 'Hold your cube like this'
  let detail = 'Match the colors on the front, top and right. Keep holding it this way throughout.'
  if (solved) {
    title = 'Solved!'
    detail = moves.length === 0 ? 'This cube needs no turns.' : 'Every side is one color.'
  } else if (move) {
    title = describeMove(move)
    detail = 'Follow the arrow, then check that your cube matches where the turn ends.'
  }

  return (
    <main className="screen">
      <progress
        className="progress"
        max={moves.length || 1}
        value={solved ? moves.length || 1 : Math.max(index, 0)}
        aria-label="Progress"
      />
      <Cube3D
        key={index}
        stickers={applyMoves(stickers, moves.slice(0, Math.max(index, 0)))}
        move={move}
      />
      <div className="playback-text" aria-live="polite">
        <small>
          {move ? `Step ${index + 1} of ${moves.length}` : holding ? `${moves.length} steps` : ''}
        </small>
        <h1>{title}</h1>
        <p>{detail}</p>
      </div>
      <div className="actions playback-actions">
        <button
          type="button"
          onClick={() => (holding || moves.length === 0 ? onBack() : setIndex(index - 1))}
        >
          Back
        </button>
        {solved ? (
          <button type="button" className="primary" onClick={onRestart}>
            New cube
          </button>
        ) : (
          <button type="button" className="primary" onClick={() => setIndex(index + 1)}>
            {holding ? 'Start' : 'Done, next'}
          </button>
        )}
      </div>
    </main>
  )
}
