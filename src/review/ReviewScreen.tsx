import { useState } from 'react'
import type { CubeSize } from '../capture/cubeSize'
import { SizePicker } from '../capture/SizePicker'
import { CAPTURE_STEPS } from '../capture/steps'
import { FACES } from '../cube/cube'
import { checkCube } from '../cube/solver'
import { COLOR_NAMES, type ColorName } from '../detect/colors'
import { LanguageButton } from '../i18n/LanguageButton'
import { useText } from '../i18n/language'
import type { Text } from '../i18n/text'
import { useBackGesture } from '../ui/useBackGesture'
import { describeCounts, extraStickers } from './colorCounts'
import './review.css'

type Props = {
  size: CubeSize
  photos: readonly string[]
  stickers: readonly ColorName[]
  solving: boolean
  error: string | null
  onSizeChange: (size: CubeSize) => void
  onChange: (stickers: ColorName[]) => void
  onRetake: (step: number) => void
  onSolve: () => void
}

function describeProblem(stickers: readonly ColorName[], text: Text): string | null {
  const problem = checkCube(stickers)
  if (problem === null) return null
  return problem === 'color-count' ? describeCounts(stickers, text) : text.review.problems[problem]
}

export function ReviewScreen({
  size,
  photos,
  stickers,
  solving,
  error,
  onSizeChange,
  onChange,
  onRetake,
  onSolve,
}: Props) {
  const text = useText()
  const perFace = size * size
  const [selected, setSelected] = useState(FACES.indexOf(CAPTURE_STEPS[0].face) * perFace)
  const problem = describeProblem(stickers, text)

  const selectedStep = CAPTURE_STEPS.findIndex(
    ({ face }) => face === FACES[Math.floor(selected / perFace)],
  )
  const { quarterTurns, face: selectedFace } = CAPTURE_STEPS[selectedStep]
  const cell = selected % perFace

  useBackGesture(() => onRetake(selectedStep))

  return (
    <main className="screen review" inert={solving}>
      <header>
        <div className="title-row">
          <h1>{text.review.title}</h1>
          <SizePicker size={size} onChange={onSizeChange} />
          <LanguageButton />
        </div>
        <p className={problem || error ? 'message problem' : 'message'} role="status">
          {problem ?? error ?? text.review.help}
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
                      aria-label={text.review.sticker(
                        text.sides[step.face],
                        i + 1,
                        text.colors[color],
                      )}
                      aria-pressed={first + i === selected}
                      onClick={() => setSelected(first + i)}
                    />
                  ))}
                </div>
                <h2>{text.sides[step.face]}</h2>
              </section>
            )
          })}
        </div>
      </div>

      <div className="editor">
        <div className="editor-photo" style={{ rotate: `${quarterTurns * -90}deg` }}>
          <img
            src={photos[selectedStep]}
            alt={text.review.photoOf(text.sides[selectedFace])}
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
                {text.colors[color]}
                {extra !== 0 && <b>{extra > 0 ? `+${extra}` : `−${-extra}`}</b>}
              </button>
            )
          })}
        </div>
      </div>

      <div className="actions">
        <button type="button" onClick={() => onRetake(selectedStep)}>
          {text.review.retakeSide}
        </button>
        <button
          type="button"
          className="primary"
          disabled={problem !== null || solving}
          onClick={onSolve}
        >
          {solving ? text.review.solving : text.review.solve}
        </button>
      </div>
    </main>
  )
}
