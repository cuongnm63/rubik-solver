import type { CSSProperties } from 'react'
import { CAPTURE_STEPS } from './steps'

const FACE_PLACEMENT = {
  F: '',
  R: 'rotateY(90deg)',
  B: 'rotateY(180deg)',
  L: 'rotateY(-90deg)',
  U: 'rotateX(90deg)',
  D: 'rotateX(-90deg)',
}

const toTransform = ({ x, y }: { x: number; y: number }) => `rotateX(${x}deg) rotateY(${y}deg)`

type Props = { step: number; photos: readonly (string | null)[] }

/** A small cube, covered with the photos so far, that repeats the turn to make. */
export function TurnHint({ step, photos }: Props) {
  const to = CAPTURE_STEPS[step].turn
  const from = CAPTURE_STEPS[Math.max(step - 1, 0)].turn
  const style = { '--from': toTransform(from), '--to': toTransform(to) } as CSSProperties

  return (
    <div className="hint" aria-hidden="true">
      <div className="hint-view">
        <div key={step} className="hint-cube" style={style}>
          {CAPTURE_STEPS.map(({ face, quarterTurns }, i) => (
            <div
              key={face}
              className={i === step ? 'hint-face hint-face-next' : 'hint-face'}
              style={{ transform: `${FACE_PLACEMENT[face]} translateZ(var(--half))` }}
            >
              {photos[i] && i !== step && (
                <img src={photos[i]} alt="" style={{ rotate: `${quarterTurns * 90}deg` }} />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
