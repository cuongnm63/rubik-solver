import { useState } from 'react'
import { applyMoves, type Move } from '../cube/cube'
import type { ColorName } from '../detect/colors'
import { LanguageButton } from '../i18n/LanguageButton'
import { useText } from '../i18n/language'
import { useBackGesture } from '../ui/useBackGesture'
import { useWakeLock } from '../ui/useWakeLock'
import { Cube3D, type Motion } from './Cube3D'
import { toQuarterTurns } from './turns'

type Props = {
  stickers: readonly ColorName[]
  moves: readonly Move[]
  onBack: () => void
  onRestart: () => void
}

/**
 * Shows how to hold the cube, then one quarter turn at a time, then the solved cube. The cube on
 * screen only turns once the real one has, so the two always look the same.
 */
export function PlaybackScreen({ stickers, moves, onBack, onRestart }: Props) {
  const text = useText()
  const turns = toQuarterTurns(moves)
  // -1 while showing how to hold the cube, turns.length once solved
  const [index, setIndex] = useState(turns.length === 0 ? 0 : -1)
  const [motion, setMotion] = useState<Motion>('none')
  const solved = index === turns.length
  const holding = index === -1
  const turn = turns[index]

  function goBack() {
    setMotion('none')
    if (holding || turns.length === 0) onBack()
    else setIndex(index - 1)
  }

  function onMotionEnd() {
    if (motion === 'turn') setIndex(index + 1)
    setMotion('none')
  }

  useWakeLock()
  useBackGesture(goBack)

  let title = text.playback.hold
  let detail = text.playback.holdHelp
  if (solved) {
    title = text.playback.solved
    detail = turns.length === 0 ? text.playback.alreadySolved : text.playback.solvedHelp
  } else if (turn) {
    title = text.turns[turn]
    detail = turn === turns[index - 1] ? text.playback.again : ''
  }

  return (
    <main className="screen">
      <div className="title-row">
        <progress
          className="progress"
          max={turns.length || 1}
          value={solved ? turns.length || 1 : Math.max(index, 0)}
          aria-label={text.playback.progress}
        />
        <LanguageButton />
      </div>
      <div className="content">
        <Cube3D
          key={index}
          stickers={applyMoves(stickers, turns.slice(0, Math.max(index, 0)))}
          turn={turn}
          motion={motion}
          onMotionEnd={onMotionEnd}
        />
      </div>
      <div className="playback-text" aria-live="polite">
        {!solved && (
          <small>
            {turn ? text.playback.step(index + 1, turns.length) : text.playback.total(turns.length)}
          </small>
        )}
        <h1>{title}</h1>
        <p>{detail}</p>
      </div>
      {turn ? (
        <div className="actions step-actions">
          <button type="button" onClick={goBack}>
            {text.back}
          </button>
          {/* A second tap during the turn must not skip a step */}
          <button type="button" onClick={() => motion === 'none' && setMotion('show')}>
            {text.playback.showMe}
          </button>
          <button
            type="button"
            className="primary"
            onClick={() => motion !== 'turn' && setMotion('turn')}
          >
            {text.playback.done}
          </button>
        </div>
      ) : (
        <div className="actions">
          <button type="button" onClick={goBack}>
            {text.back}
          </button>
          <button
            type="button"
            className="primary"
            onClick={solved ? onRestart : () => setIndex(0)}
          >
            {solved ? text.playback.newCube : text.playback.start}
          </button>
        </div>
      )}
    </main>
  )
}
