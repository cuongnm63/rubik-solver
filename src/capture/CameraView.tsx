import { useEffect, useRef, useState } from 'react'
import { FRAME_SHARE, GridFrame } from './GridFrame'
import { cutSquare } from './photo'

type Props = {
  size: number
  onPhoto: (photo: string) => void
  onPickFile: () => void
  onCancel: (() => void) | null
}

function explain(error: unknown): string {
  const name = error instanceof DOMException ? error.name : ''
  if (name === 'NotAllowedError') {
    return 'Camera access is blocked. Allow it in your browser settings, or upload photos instead.'
  }
  if (name === 'NotFoundError') return 'No camera found. Upload photos instead.'
  return 'The camera could not start. Close other apps that use it, or upload photos instead.'
}

export function CameraView({ size, onPhoto, onPickFile, onCancel }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [status, setStatus] = useState<'starting' | 'ready' | 'failed'>('starting')
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)
  const [shots, setShots] = useState(0)

  useEffect(() => {
    let stream: MediaStream | undefined
    let cancelled = false

    const fail = (message: string) => {
      if (cancelled) return
      setError(message)
      setStatus('failed')
    }

    async function start() {
      setStatus('starting')
      // Browsers leave mediaDevices undefined on plain HTTP
      if (!navigator.mediaDevices) {
        fail('The camera needs a secure (HTTPS) connection. Upload photos instead.')
        return
      }
      try {
        const started = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 1280 } },
        })
        if (cancelled) {
          started.getTracks().forEach((track) => track.stop())
          return
        }
        stream = started
        started.getVideoTracks()[0].onended = () => fail('The camera stopped.')
        videoRef.current!.srcObject = started
      } catch (cause) {
        fail(explain(cause))
      }
    }

    void start()
    return () => {
      cancelled = true
      stream?.getTracks().forEach((track) => track.stop())
    }
  }, [attempt])

  function shoot() {
    const video = videoRef.current!
    setShots(shots + 1)
    const side = Math.min(video.videoWidth, video.videoHeight) * FRAME_SHARE
    onPhoto(
      cutSquare(video, {
        x: (video.videoWidth - side) / 2,
        y: (video.videoHeight - side) / 2,
        side,
      }),
    )
  }

  return (
    <>
      <div className="content">
        <div className="stage">
          {status === 'failed' ? (
            <div className="stage-message" role="alert">
              <p>{error}</p>
              <button type="button" onClick={() => setAttempt(attempt + 1)}>
                Try again
              </button>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                onLoadedData={() => setStatus('ready')}
              />
              <GridFrame size={size} />
              {shots > 0 && <div key={shots} className="stage-flash" />}
            </>
          )}
        </div>
      </div>
      <div className="camera-actions">
        <button type="button" onClick={onPickFile}>
          Upload
        </button>
        <button
          type="button"
          className="shutter"
          aria-label="Take photo"
          disabled={status !== 'ready'}
          onClick={shoot}
        />
        {onCancel && (
          <button type="button" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </>
  )
}
