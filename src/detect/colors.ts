export type Rgb = readonly [number, number, number]

export const COLOR_NAMES = ['white', 'yellow', 'red', 'orange', 'green', 'blue'] as const
export type ColorName = (typeof COLOR_NAMES)[number]

const TYPICAL: Record<ColorName, Rgb> = {
  white: [235, 235, 235],
  yellow: [240, 215, 50],
  red: [185, 30, 40],
  orange: [240, 110, 35],
  green: [25, 150, 75],
  blue: [25, 80, 175],
}

const SAMPLED_SHARE = 0.4
// Brightness differs between photos far more than hue does, so it counts for less
const LIGHTNESS_WEIGHT = 0.15

type Point = readonly [number, number, number]

const median = (values: number[]) => values.sort((a, b) => a - b)[Math.floor(values.length / 2)]

/** Median color in the middle of each cell of a square RGBA image, row by row. */
export function sampleGrid(pixels: Uint8ClampedArray, width: number, size: number): Rgb[] {
  const cell = width / size
  const margin = (cell * (1 - SAMPLED_SHARE)) / 2
  return Array.from({ length: size * size }, (_, i) => {
    const left = Math.round((i % size) * cell + margin)
    const top = Math.round(Math.floor(i / size) * cell + margin)
    const span = Math.round(cell * SAMPLED_SHARE)
    const channel = (offset: number) => {
      const values: number[] = []
      for (let y = top; y < top + span; y++) {
        for (let x = left; x < left + span; x++) values.push(pixels[(y * width + x) * 4 + offset])
      }
      return median(values)
    }
    return [channel(0), channel(1), channel(2)]
  })
}

function toLinear(value: number): number {
  const v = value / 255
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}

/**
 * Linear RGB to OKLab, with the two color axes divided by lightness. Without that, a dim yellow
 * lands next to a bright white.
 */
function toPoint([red, green, blue]: Rgb): Point {
  const l = Math.cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue)
  const m = Math.cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue)
  const s = Math.cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue)
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s
  const b = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  // The offset keeps noise in near-black samples from blowing up
  const scale = lightness + 0.02
  return [lightness * LIGHTNESS_WEIGHT, a / scale, b / scale]
}

const distance = (a: Point, b: Point) =>
  (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2

const linearRgb = ([r, g, b]: Rgb): Rgb => [toLinear(r), toLinear(g), toLinear(b)]

const TYPICAL_POINTS = Object.fromEntries(
  COLOR_NAMES.map((name) => [name, toPoint(linearRgb(TYPICAL[name]))]),
) as Record<ColorName, Point>

function mean(points: readonly Point[]): Point {
  const average = (k: number) => points.reduce((sum, point) => sum + point[k], 0) / points.length
  return [average(0), average(1), average(2)]
}

function farthestPoints(points: readonly Point[], first: number, count: number): Point[] {
  const chosen = [points[first]]
  const gap = (point: Point) => Math.min(...chosen.map((other) => distance(point, other)))
  while (chosen.length < count) {
    chosen.push(points.reduce((best, point) => (gap(point) > gap(best) ? point : best)))
  }
  return chosen
}

/**
 * Splits the points into equal groups around the given seeds, then improves them by swapping.
 * Each fixed point stays in the group of the seed with the same position.
 */
function equalGroups(
  points: readonly Point[],
  seeds: readonly Point[],
  fixed: readonly number[] = [],
) {
  const capacity = points.length / seeds.length
  const groups = Array<number>(points.length).fill(-1)
  const filled = seeds.map(() => 0)
  fixed.forEach((i, g) => {
    groups[i] = g
    filled[g]++
  })
  const choices = points
    .flatMap((point, i) => seeds.map((seed, g) => ({ i, g, cost: distance(point, seed) })))
    .sort((a, b) => a.cost - b.cost)
  for (const { i, g } of choices) {
    if (groups[i] !== -1 || filled[g] === capacity) continue
    groups[i] = g
    filled[g]++
  }

  let centers: Point[]
  let swapped: boolean
  do {
    swapped = false
    centers = seeds.map((_, g) => mean(points.filter((_, i) => groups[i] === g)))
    for (let i = 0; i < points.length; i++) {
      if (fixed.includes(i)) continue
      for (let j = i + 1; j < points.length; j++) {
        if (fixed.includes(j)) continue
        const [a, b] = [centers[groups[i]], centers[groups[j]]]
        const now = distance(points[i], a) + distance(points[j], b)
        const after = distance(points[i], b) + distance(points[j], a)
        if (after < now - 1e-12) {
          ;[groups[i], groups[j]] = [groups[j], groups[i]]
          swapped = true
        }
      }
    }
  } while (swapped)

  const cost = points.reduce((sum, point, i) => sum + distance(point, centers[groups[i]]), 0)
  return { groups, cost }
}

/** Gives each group its own color name, with the smallest total difference from the typical colors. */
function matchNames(points: readonly Point[]): { names: ColorName[]; cost: number } {
  let best = { names: [] as ColorName[], cost: Infinity }
  const visit = (names: ColorName[], cost: number) => {
    if (cost >= best.cost) return
    if (names.length === points.length) {
      best = { names, cost }
      return
    }
    for (const name of COLOR_NAMES) {
      if (names.includes(name)) continue
      visit([...names, name], cost + distance(points[names.length], TYPICAL_POINTS[name]))
    }
  }
  visit([], 0)
  return best
}

/** Tries each group as the white one, corrects the light to match, and keeps the best fit. */
function nameGroups(groupColors: readonly Rgb[]): ColorName[] {
  const target = toLinear(TYPICAL.white[0])
  return groupColors
    .map((white) => {
      const gain = white.map((value) => target / Math.max(value, 0.001))
      return matchNames(
        groupColors.map(([r, g, b]) => toPoint([r * gain[0], g * gain[1], b * gain[2]])),
      )
    })
    .reduce((best, candidate) => (candidate.cost < best.cost ? candidate : best)).names
}

/** A 3x3 has one center of each color. A 2x2 has no centers. */
function centersOf(count: number): number[] {
  const perFace = count / COLOR_NAMES.length
  return perFace % 2 === 0 ? [] : COLOR_NAMES.map((_, f) => f * perFace + (perFace - 1) / 2)
}

/** Splits all stickers of a cube into 6 equal groups by comparing them with each other. */
export function detectColors(samples: readonly Rgb[]): ColorName[] {
  const linear = samples.map(linearRgb)
  const points = linear.map(toPoint)
  const centers = centersOf(points.length)
  const candidates = points
    .map((_, first) => equalGroups(points, farthestPoints(points, first, COLOR_NAMES.length)))
    .filter(({ groups }) => new Set(centers.map((i) => groups[i])).size === centers.length)
  if (centers.length > 0) candidates.push(equalGroups(points, centers.map((i) => points[i]), centers))
  const { groups } = candidates.reduce((best, other) => (other.cost < best.cost ? other : best))
  const names = nameGroups(
    COLOR_NAMES.map((_, group) => mean(linear.filter((_, i) => groups[i] === group))),
  )
  return groups.map((group) => names[group])
}
