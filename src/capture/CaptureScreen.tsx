import { type ChangeEvent, useRef, useState } from 'react'
import { CameraView } from './CameraView'
import './capture.css'
import { CropView } from './CropView'
import { CAPTURE_STEPS, type Photos } from './steps'
import { TurnHint } from './TurnHint'

type Props = {
  size: number
  photos: Photos
  onPhotosChange: (photos: Photos) => void
  onDone: (photos: string[]) => void
}


const nextMissing = (photos: Photos) => {
  const index = photos.indexOf(null)
  return index === -1 ? null : index
}

export function CaptureScreen({ size, photos, onPhotosChange, onDone }: Props) {
  const [step, setStep] = useState(() => nextMissing(photos))
  const [file, setFile] = useState<File | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  function savePhoto(photo: string) {
    const updated = photos.map((old, i) => (i === step ? photo : old))
    onPhotosChange(updated)
    setFile(null)
    setStep(nextMissing(updated))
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

  return (
    <main className="screen">
      {step === null ? (
        <>
          <h1>All six sides captured</h1>
          <p>Tap a side to retake it.</p>
        </>
      ) : (
        <>
          <header className="step">
            <TurnHint step={step} photos={photos} />
            <div aria-live="polite">
              <h1>
                {CAPTURE_STEPS[step].name} <small>{step + 1} of 6</small>
              </h1>
              <p>{CAPTURE_STEPS[step].instruction}</p>
            </div>
          </header>
          {file ? (
            <CropView size={size} file={file} onPhoto={savePhoto} onCancel={() => setFile(null)} />
          ) : (
            <CameraView
              size={size}
              onPhoto={savePhoto}
              onPickFile={() => fileInput.current?.click()}
            />
          )}
          <input ref={fileInput} type="file" accept="image/*" hidden onChange={onFileChange} />
        </>
      )}
      <ol className={step === null ? 'photos photos-large' : 'photos'}>
        {CAPTURE_STEPS.map(({ face, name }, i) => (
          <li key={face}>
            <button
              type="button"
              aria-label={photos[i] ? `Retake ${name}` : name}
              aria-current={i === step ? 'step' : undefined}
              disabled={!photos[i] && i !== step && i !== nextMissing(photos)}
              onClick={() => goTo(i)}
            >
              {photos[i] && <img src={photos[i]} alt="" />}
              <span>{name}</span>
            </button>
          </li>
        ))}
      </ol>
      {step === null && (
        <div className="actions">
          <button
            type="button"
            className="primary"
            onClick={() => onDone(photos.filter((photo) => photo !== null))}
          >
            Read colors
          </button>
        </div>
      )}
    </main>
  )
}
