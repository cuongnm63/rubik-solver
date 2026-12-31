import { useState } from 'react'
import { CAPTURE_STEPS } from '../capture/steps'
import { FACES } from '../cube/cube'
import { checkCube2x2 } from '../cube/solve2x2'
import { COLOR_NAMES, type ColorName } from '../detect/colors'
import { useBackGesture } from '../ui/useBackGesture'
import { describeCounts, extraStickers } from './colorCounts'
import './review.css'

type Props = {
  size: number
  photos: readonly string[]
  stickers: readonly ColorName[]
  solving: boolean
  solveFailed: boolean
  onChange: (stickers: ColorName[]) => void
  onRetake: (step: number) => void
  onSolve: () => void
}

function describeProblem(stickers: readonly ColorName[]): string | null {
  switch (checkCube2x2(stickers)) {
    case 'color-count':
      return describeCounts(stickers)
    case 'impossible-corner':
      return 'No real cube has these colors. Look for two that are swapped.'
    case 'twisted-corner':
      return 'One corner is twisted. Check its colors, then the cube itself.'
    case null:
      return null
  }
}

export function ReviewScreen({
  size,
  photos,
  stickers,
  solving,
  solveFailed,
  onChange,
  onRetake,
  onSolve,
}: Props) {
  const perFace = size * size
  const [selected, setSelected] = useState(FACES.indexOf(CAPTURE_STEPS[0].face) * perFace)
  const problem = describeProblem(stickers)

  const selectedStep = CAPTURE_STEPS.findIndex(
    ({ face }) => face === FACES[Math.floor(selected / perFace)],
  )
  const { quarterTurns, name: selectedName } = CAPTURE_STEPS[selectedStep]
  const cell = selected % perFace

  useBackGesture(() => onRetake(selectedStep))

  return (
    <main className="screen review">
      <header>
        <h1>Check the colors</h1>
        <p className={problem || solveFailed ? 'message problem' : 'message'} role="status">
          {problem ??
            (solveFailed
              ? 'The solver could not run. Try again.'
              : 'Something wrong? Tap the sticker, then its real color.')}
        </p>
      </header>

      <div className="content">
        <div className="sides">
          {CAPTURE_STEPS.map((step) => {
            const first = FACES.indexOf(step.face) * perFace
            return (
              <section key={step.face} className="side">
                {/* Turned back to how the side looked when it was photographed */}
                <div
                  className="side-stickers"
                  style={{
                    gridTemplateColumns: `repeat(${size}, 1fr)`,
                    rotate: `${step.quarterTurns * -90}deg`,
                  }}
                >
                  {stickers.slice(first, first + perFace).map((color, i) => (
                    <button
                      key={i}
                      type="button"
                      className="sticker"
                      data-color={color}
                      aria-label={`${step.name} sticker ${i + 1}, ${color}`}
                      aria-pressed={first + i === selected}
                      onClick={() => setSelected(first + i)}
                    />
                  ))}
                </div>
                <h2>{step.name}</h2>
              </section>
            )
          })}
        </div>
      </div>

      <div className="editor">
        <div className="editor-photo" style={{ rotate: `${quarterTurns * -90}deg` }}>
          <img
            src={photos[selectedStep]}
            alt={`Your photo of the ${selectedName.toLowerCase()} side`}
            style={{ rotate: `${quarterTurns * 90}deg` }}
          />
          <span
            style={{
              width: `${100 / size}%`,
              left: `${((cell % size) * 100) / size}%`,
              top: `${(Math.floor(cell / size) * 100) / size}%`,
            }}
          />
        </div>
        <div className="palette">
          {COLOR_NAMES.map((color) => {
            const extra = extraStickers(stickers, color)
            return (
              <button
                key={color}
                type="button"
                className="sticker"
                data-color={color}
                aria-pressed={stickers[selected] === color}
                onClick={() => onChange(stickers.map((old, i) => (i === selected ? color : old)))}
              >
                {color}
                {extra !== 0 && <b>{extra > 0 ? `+${extra}` : `−${-extra}`}</b>}
              </button>
            )
          })}
        </div>
      </div>

      <div className="actions">
        <button type="button" onClick={() => onRetake(selectedStep)}>
          Retake side
        </button>
        <button
          type="button"
          className="primary"
          disabled={problem !== null || solving}
          onClick={onSolve}
        >
          {solving ? 'Solving…' : 'Solve'}
        </button>
      </div>
    </main>
  )
}
