import { describe, expect, test } from 'vitest'
import { applyMoves, FACES, parseMoves, solvedCube } from '../cube/cube'
import { type ColorName, detectColors, type Rgb, sampleGrid } from './colors'

const PAINT: Record<ColorName, Rgb> = {
  white: [235, 235, 230],
  yellow: [240, 210, 40],
  red: [190, 30, 40],
  orange: [240, 105, 30],
  green: [20, 150, 70],
  blue: [20, 80, 180],
}
const NAMES: ColorName[] = ['white', 'red', 'green', 'yellow', 'orange', 'blue']

function scrambled(size: number): ColorName[] {
  return applyMoves(solvedCube(size), parseMoves("R U2 F' L D B2 R' U F2")).map(
    (face) => NAMES[FACES.indexOf(face)],
  )
}

/** Each side gets its own brightness, and each sticker a little noise. */
function photograph(stickers: ColorName[], tint: Rgb, brightness: number[]): Rgb[] {
  const perFace = stickers.length / 6
  return stickers.map((name, i) => {
    const light = brightness[Math.floor(i / perFace)]
    return PAINT[name].map((value, channel) => {
      const noise = ((i * 37 + channel * 17) % 13) - 6
      return Math.min(255, Math.max(0, value * tint[channel] * light + noise))
    }) as unknown as Rgb
  })
}

const EVEN = [1, 1, 1, 1, 1, 1]
const UNEVEN = [1.05, 0.8, 0.95, 0.65, 0.75, 0.9]

describe.each([2, 3])('%ix%i cube', (size) => {
  test.each([
    ['neutral light', [1, 1, 1], EVEN],
    ['sides lit differently', [1, 1, 1], UNEVEN],
    ['warm indoor light', [1, 0.86, 0.65], UNEVEN],
    ['cool daylight', [0.85, 0.95, 1.08], UNEVEN],
  ] as [string, Rgb, number[]][])('names every sticker in %s', (_, tint, brightness) => {
    const stickers = scrambled(size)
    expect(detectColors(photograph(stickers, tint, brightness))).toEqual(stickers)
  })
})

test.each([2, 3])('names every sticker of a %i-cube across a sweep of lights', (size) => {
  const stickers = scrambled(size)
  const failures: string[] = []
  for (let blue = 0.6; blue <= 1.1; blue += 0.05) {
    for (let shift = 0; shift < 6; shift++) {
      const brightness = UNEVEN.map((_, i) => UNEVEN[(i + shift) % 6])
      const tint: Rgb = [1, Math.min(1, 0.6 + blue * 0.4), blue]
      const found = detectColors(photograph(stickers, tint, brightness))
      if (found.join() !== stickers.join()) failures.push(`${blue.toFixed(2)}/${shift}`)
    }
  }
  expect(failures).toEqual([])
})

test('every color is used equally often even when the samples are ambiguous', () => {
  const samples = Array.from({ length: 24 }, (_, i): Rgb => [i * 10, 100, 100])
  const counts = new Map<ColorName, number>()
  for (const name of detectColors(samples)) counts.set(name, (counts.get(name) ?? 0) + 1)
  expect([...counts.values()]).toEqual([4, 4, 4, 4, 4, 4])
})

test('the centers of a 3x3 always get six different colors', () => {
  const stickers = scrambled(3)
  const samples = photograph(stickers, [1, 1, 1], EVEN)
  const orangeCenter = 4 * 9 + 4
  samples[orangeCenter] = PAINT.red
  const found = detectColors(samples)
  expect(new Set(FACES.map((_, f) => found[f * 9 + 4])).size).toBe(6)
})

test('sampleGrid reads the middle of each cell and ignores small glare spots', () => {
  const width = 40
  const cells: Rgb[] = [
    [200, 10, 10],
    [10, 200, 10],
    [10, 10, 200],
    [200, 200, 10],
  ]
  const pixels = new Uint8ClampedArray(width * width * 4)
  for (let y = 0; y < width; y++) {
    for (let x = 0; x < width; x++) {
      const border = x % 20 < 4 || x % 20 > 15 || y % 20 < 4 || y % 20 > 15
      const glare = x % 20 < 11 && x % 20 > 7 && y % 20 < 11 && y % 20 > 7
      const cell = cells[Math.floor(y / 20) * 2 + Math.floor(x / 20)]
      pixels.set(
        [...(border ? [0, 0, 0] : glare ? [255, 255, 255] : cell), 255],
        (y * width + x) * 4,
      )
    }
  }
  expect(sampleGrid(pixels, width, 2)).toEqual(cells)
})
