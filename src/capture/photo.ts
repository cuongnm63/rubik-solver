const PHOTO_SIZE = 480

/** Cuts a square out of an image or video frame and returns it as a data URL. */
export function cutSquare(
  source: CanvasImageSource,
  { x, y, side }: { x: number; y: number; side: number },
): string {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = PHOTO_SIZE
  canvas.getContext('2d')!.drawImage(source, x, y, side, side, 0, 0, PHOTO_SIZE, PHOTO_SIZE)
  return canvas.toDataURL('image/png')
}
