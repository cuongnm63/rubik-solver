import { useEffect, useRef, useState } from 'react'
import { useText } from '../i18n/language'
import type { CameraProblem } from '../i18n/text'
import { FRAME_SHARE, GridFrame } from './GridFrame'
import type { CubeSize } from './cubeSize'
import { cutSquare } from './photo'
import { SizePicker } from './SizePicker'

type Props = {
  size: CubeSize
  onSizeChange: (size: CubeSize) => void
  onPhoto: (photo: string) => void
  onPickFile: () => void
  onCancel: (() => void) | null
}

function problemOf(error: unknown): CameraProblem {
  const name = error instanceof DOMException ? error.name : ''
  if (name === 'NotAllowedError') return 'blocked'
  if (name === 'NotFoundError') return 'missing'
  return 'busy'
}

export function CameraView({ size, onSizeChange, onPhoto, onPickFile, onCancel }: Props) {
  const text = useText()
  const videoRef = useRef<HTMLVideoElement>(null)
  const [status, setStatus] = useState<'starting' | 'ready' | 'failed'>('starting')
  const [problem, setProblem] = useState<CameraProblem>('busy')
  const [attempt, setAttempt] = useState(0)
  const [shots, setShots] = useState(0)

  useEffect(() => {
    let stream: MediaStream | undefined
    let cancelled = false

    const fail = (reason: CameraProblem) => {
      if (cancelled) return
      setProblem(reason)
      setStatus('failed')
    }

    async function start() {
      setStatus('starting')
      // Browsers leave mediaDevices undefined on plain HTTP
      if (!navigator.mediaDevices) {
        fail('insecure')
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
        started.getVideoTracks()[0].onended = () => fail('stopped')
        videoRef.current!.srcObject = started
      } catch (cause) {
        fail(problemOf(cause))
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
              <p>{text.capture.camera[problem]}</p>
              <button type="button" onClick={() => setAttempt(attempt + 1)}>
                {text.capture.tryAgain}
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
          {text.capture.upload}
        </button>
        <button
          type="button"
          className="shutter"
          aria-label={text.capture.takePhoto}
          disabled={status !== 'ready'}
          onClick={shoot}
        />
        {onCancel ? (
          <button type="button" onClick={onCancel}>
            {text.cancel}
          </button>
        ) : (
          <SizePicker size={size} onChange={onSizeChange} />
        )}
      </div>
    </>
  )
}
