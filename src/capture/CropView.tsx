import { type PointerEvent, useEffect, useRef, useState } from 'react'
import { useText } from '../i18n/language'
import { cropSquare, initialView, MAX_ZOOM, pan, type View, zoomTo } from './crop'
import { FRAME_SHARE, GridFrame } from './GridFrame'
import { cutSquare } from './photo'

type Props = {
  size: number
  file: File
  onPhoto: (photo: string) => void
  onCancel: () => void
}

type Point = { x: number; y: number }

const percent = (share: number) => `${share * 100}%`

export function CropView({ size, file, onPhoto, onCancel }: Props) {
  const text = useText()
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [view, setView] = useState<View | null>(null)
  const [failed, setFailed] = useState(false)
  const pointers = useRef(new Map<number, Point>())

  useEffect(() => {
    const url = URL.createObjectURL(file)
    const loading = new Image()
    loading.onload = () => {
      setImage(loading)
      setView(initialView(loading))
    }
    loading.onerror = () => setFailed(true)
    loading.src = url
    return () => {
      loading.onload = loading.onerror = null
      URL.revokeObjectURL(url)
    }
  }, [file])

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY })
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const before = pointers.current.get(event.pointerId)
    if (!before || !image) return
    const now = { x: event.clientX, y: event.clientY }
    pointers.current.set(event.pointerId, now)

    const fingers = pointers.current.size
    const frame = event.currentTarget.clientWidth * FRAME_SHARE
    const dx = (now.x - before.x) / frame / fingers
    const dy = (now.y - before.y) / frame / fingers
    const other = [...pointers.current].find(([id]) => id !== event.pointerId)?.[1]
    const spread = (point: Point) => Math.hypot(point.x - other!.x, point.y - other!.y)
    const pinch = other && spread(before) > 0 ? spread(now) / spread(before) : 1
    setView((view) => view && zoomTo(pan(view, image, dx, dy), image, view.zoom * pinch))
  }

  function onPointerEnd(event: PointerEvent<HTMLDivElement>) {
    pointers.current.delete(event.pointerId)
  }

  const crop = image && view && cropSquare(view, image)

  return (
    <>
      <div className="content">
        <div
          className="stage stage-draggable"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerEnd}
          onPointerCancel={onPointerEnd}
        >
          {failed ? (
            <div className="stage-message" role="alert">
              <p>{text.capture.notAnImage}</p>
            </div>
          ) : (
            <GridFrame size={size}>
              {image && crop && (
                <img
                  src={image.src}
                  alt=""
                  draggable={false}
                  style={{
                    width: percent(image.width / crop.side),
                    height: percent(image.height / crop.side),
                    left: percent(-crop.x / crop.side),
                    top: percent(-crop.y / crop.side),
                  }}
                />
              )}
            </GridFrame>
          )}
        </div>
      </div>
      <label className="zoom">
        {text.capture.zoom}
        <input
          type="range"
          min={1}
          max={MAX_ZOOM}
          step={0.01}
          value={view?.zoom ?? 1}
          disabled={!view}
          onChange={(event) => {
            const zoom = Number(event.target.value)
            if (image) setView((view) => view && zoomTo(view, image, zoom))
          }}
        />
      </label>
      <div className="actions">
        <button type="button" onClick={onCancel}>
          {text.cancel}
        </button>
        <button
          type="button"
          className="primary"
          disabled={!crop}
          onClick={() => image && crop && onPhoto(cutSquare(image, crop))}
        >
          {text.capture.usePhoto}
        </button>
      </div>
    </>
  )
}
