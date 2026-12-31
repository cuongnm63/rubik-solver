import { useState } from 'react'
import { CAPTURE_STEPS } from '../capture/steps'
import { FACES } from '../cube/cube'
import { checkCube2x2, type SolveError } from '../cube/solve2x2'
import { COLOR_NAMES, type ColorName } from '../detect/colors'
import './review.css'

type Props = {
  size: number
  photos: readonly string[]
  stickers: readonly ColorName[]
  solving: boolean
  solveFailed: boolean
  onChange: (stickers: ColorName[]) => void
  onRetake: () => void
  onSolve: () => void
}

const PROBLEMS: Record<Exclude<SolveError, 'color-count'>, string> = {
  'impossible-corner': 'These colors cannot form a real cube. Check for swapped colors.',
  'twisted-corner':
    'One corner looks twisted. Check its colors, or the corner may be twisted on the cube itself.',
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
  const [selected, setSelected] = useState(0)
  const perFace = size * size
  const problem = checkCube2x2(stickers)
  const countOf = (color: ColorName) => stickers.filter((other) => other === color).length

  const face = FACES[Math.floor(selected / perFace)]
  const cell = selected % perFace
  const photoIndex = CAPTURE_STEPS.findIndex((step) => step.face === face)

  return (
    <main className="screen review">
      <header>
        <h1>Check the colors</h1>
        <p>Tap a sticker that looks wrong, then pick its color.</p>
      </header>

      <div className="net">
        {FACES.map((name, f) => (
          <div
            key={name}
            className="net-face"
            style={{ gridArea: name, gridTemplateColumns: `repeat(${size}, 1fr)` }}
          >
            {stickers.slice(f * perFace, (f + 1) * perFace).map((color, i) => {
              const index = f * perFace + i
              const side = CAPTURE_STEPS.find((step) => step.face === name)!.name
              return (
                <button
                  key={index}
                  type="button"
                  className="sticker"
                  data-color={color}
                  aria-label={`${side} sticker ${i + 1}, ${color}`}
                  aria-pressed={index === selected}
                  onClick={() => setSelected(index)}
                />
              )
            })}
          </div>
        ))}
      </div>

      <div className="editor">
        <div className="editor-photo">
          <img
            src={photos[photoIndex]}
            alt={`${CAPTURE_STEPS[photoIndex].name} side`}
            style={{ rotate: `${CAPTURE_STEPS[photoIndex].quarterTurns * 90}deg` }}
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
          {COLOR_NAMES.map((color) => (
            <button
              key={color}
              type="button"
              className="sticker"
              data-color={color}
              aria-label={`${color}, ${countOf(color)} of ${perFace} used`}
              aria-pressed={stickers[selected] === color}
              onClick={() => onChange(stickers.map((old, i) => (i === selected ? color : old)))}
            >
              {countOf(color)}/{perFace}
            </button>
          ))}
        </div>
      </div>

      <p className="problem" role="status">
        {problem === 'color-count' && `Each color must be used exactly ${perFace} times.`}
        {problem && problem !== 'color-count' && PROBLEMS[problem]}
        {!problem && solveFailed && 'The solver could not run. Try again.'}
      </p>

      <div className="actions">
        <button type="button" onClick={onRetake}>
          Back to photos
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
