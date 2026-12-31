import { type ChangeEvent, useRef, useState } from 'react'
import { useBackGesture } from '../ui/useBackGesture'
import { useWakeLock } from '../ui/useWakeLock'
import { CameraView } from './CameraView'
import './capture.css'
import { CropView } from './CropView'
import { CAPTURE_STEPS, type Photos } from './steps'
import { TurnHint } from './TurnHint'

type Props = {
  size: number
  photos: Photos
  firstStep: number
  error: string | null
  onPhotosChange: (photos: Photos) => void
  /** Leaves without a new photo. Null until all six sides have one. */
  onCancel: (() => void) | null
}

export function CaptureScreen({ size, photos, firstStep, error, onPhotosChange, onCancel }: Props) {
  const [step, setStep] = useState(firstStep)
  const [file, setFile] = useState<File | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)
  const nextMissing = photos.indexOf(null)

  function savePhoto(photo: string) {
    const updated = photos.map((old, i) => (i === step ? photo : old))
    navigator.vibrate?.(30)
    onPhotosChange(updated)
    setFile(null)
    if (updated.includes(null)) setStep(updated.indexOf(null))
  }

  function goTo(index: number) {
    setFile(null)
    setStep(index)
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    const picked = event.target.files?.[0]
    if (picked) setFile(picked)
    // Lets the same file be picked again
    event.target.value = ''
  }

  useWakeLock()
  const toPreviousStep = step > 0 ? () => goTo(step - 1) : null
  useBackGesture(file ? () => setFile(null) : (onCancel ?? toPreviousStep))

  return (
    <main className="screen">
      <header className="step">
        <TurnHint step={step} photos={photos} />
        <div aria-live="polite">
          <h1>
            {CAPTURE_STEPS[step].name} <small>{step + 1} of 6</small>
          </h1>
          {error && <p className="problem">{error}</p>}
          <p>
            {file
              ? 'Drag and pinch the photo until the cube fills the grid.'
              : CAPTURE_STEPS[step].instruction}
          </p>
        </div>
      </header>
      {file ? (
        <CropView size={size} file={file} onPhoto={savePhoto} onCancel={() => setFile(null)} />
      ) : (
        <CameraView
          size={size}
          onPhoto={savePhoto}
          onPickFile={() => fileInput.current?.click()}
          onCancel={onCancel}
        />
      )}
      <input ref={fileInput} type="file" accept="image/*" hidden onChange={onFileChange} />
      <ol className="photos">
        {CAPTURE_STEPS.map(({ face, name }, i) => (
          <li key={face}>
            <button
              type="button"
              aria-label={photos[i] ? `Retake ${name}` : name}
              aria-current={i === step ? 'step' : undefined}
              disabled={!photos[i] && i !== step && i !== nextMissing}
              onClick={() => goTo(i)}
            >
              <span className="thumb">{photos[i] && <img src={photos[i]} alt="" />}</span>
              {name}
            </button>
          </li>
        ))}
      </ol>
    </main>
  )
}
