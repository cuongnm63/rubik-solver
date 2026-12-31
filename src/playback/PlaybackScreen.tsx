import { useState } from 'react'
import { applyMoves, type Move } from '../cube/cube'
import type { ColorName } from '../detect/colors'
import { useBackGesture } from '../ui/useBackGesture'
import { useWakeLock } from '../ui/useWakeLock'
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

  const goBack = () => (index <= 0 && (holding || solved) ? onBack() : setIndex(index - 1))

  useWakeLock()
  useBackGesture(goBack)

  let title = 'Hold your cube like this'
  let detail = 'Match the front, top and right. Hold it this way for every step.'
  if (solved) {
    title = 'Solved!'
    detail = moves.length === 0 ? 'This cube needs no turns.' : 'Every side is one color.'
  } else if (move) {
    title = describeMove(move)
    detail = 'Your cube should match the picture when the turn ends.'
  }

  return (
    <main className="screen">
      <progress
        className="progress"
        max={moves.length || 1}
        value={solved ? moves.length || 1 : Math.max(index, 0)}
        aria-label="Progress"
      />
      <div className="content">
        <Cube3D
          key={index}
          stickers={applyMoves(stickers, moves.slice(0, Math.max(index, 0)))}
          move={move}
        />
      </div>
      <div className="playback-text" aria-live="polite">
        <small>
          {move ? `Step ${index + 1} of ${moves.length}` : holding ? `${moves.length} steps` : ''}
        </small>
        <h1>{title}</h1>
        <p>{detail}</p>
      </div>
      <div className="actions">
        <button type="button" onClick={goBack}>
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
