import { assembleStickers } from '../capture/steps'
import { type ColorName, detectColors, sampleGrid } from './colors'

async function samplePhoto(photo: string, size: number) {
  const image = new Image()
  image.src = photo
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = image.naturalWidth
  const context = canvas.getContext('2d')!
  context.drawImage(image, 0, 0)
  return sampleGrid(context.getImageData(0, 0, canvas.width, canvas.width).data, canvas.width, size)
}

/** Reads photos in capture order into stickers in the order of `solvedCube`. */
export async function readPhotos(photos: readonly string[], size: number): Promise<ColorName[]> {
  const samples = await Promise.all(photos.map((photo) => samplePhoto(photo, size)))
  return detectColors(assembleStickers(samples))
}
