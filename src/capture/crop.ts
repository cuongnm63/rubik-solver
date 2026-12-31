export type Size = { width: number; height: number }
/** The center of the crop frame in image pixels. Zoom 1 fits the shorter side of the image. */
export type View = { zoom: number; x: number; y: number }

export const MAX_ZOOM = 6

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max)

const sideOf = (zoom: number, image: Size) => Math.min(image.width, image.height) / zoom

function keepInside({ zoom, x, y }: View, image: Size): View {
  const half = sideOf(zoom, image) / 2
  return {
    zoom,
    x: clamp(x, half, image.width - half),
    y: clamp(y, half, image.height - half),
  }
}

export const initialView = (image: Size): View => ({
  zoom: 1,
  x: image.width / 2,
  y: image.height / 2,
})

export const zoomTo = (view: View, image: Size, zoom: number): View =>
  keepInside({ ...view, zoom: clamp(zoom, 1, MAX_ZOOM) }, image)

/** Moves the image by a fraction of the frame's width. */
export function pan(view: View, image: Size, dx: number, dy: number): View {
  const side = sideOf(view.zoom, image)
  return keepInside({ ...view, x: view.x - dx * side, y: view.y - dy * side }, image)
}

export function cropSquare(view: View, image: Size) {
  const side = sideOf(view.zoom, image)
  return { x: view.x - side / 2, y: view.y - side / 2, side }
}
