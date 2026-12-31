import { FACE_NORMALS, FACES, type Face, type Move, stickerPositions, type Vec } from '../cube/cube'

export type Cubie<T> = {
  /** Steps of 2 between neighbors, centered on 0: -1 and 1 on a 2x2; -2, 0 and 2 on a 3x3. */
  position: Vec
  colors: Partial<Record<Face, T>>
}

/** What moves, then where it goes on a clockwise and on a counterclockwise turn. */
const WORDS: Record<Face, [string, string, string]> = {
  U: ['the top layer', 'to the left', 'to the right'],
  D: ['the bottom layer', 'to the right', 'to the left'],
  R: ['the right side', 'up', 'down'],
  L: ['the left side', 'down', 'up'],
  F: ['the front', 'clockwise', 'counterclockwise'],
  B: ['the back', 'counterclockwise, seen from the front', 'clockwise, seen from the front'],
}

export function describeMove(move: Move): string {
  const [part, clockwise, counterclockwise] = WORDS[move[0] as Face]
  const degrees = turnDegrees(move)
  if (degrees === 180) return `Turn ${part} halfway around`
  return `Turn ${part} ${degrees > 0 ? clockwise : counterclockwise}`
}

/** Clockwise degrees, as seen looking at the face. */
export function turnDegrees(move: Move): number {
  return move[1] === '2' ? 180 : move[1] === "'" ? -90 : 90
}

export function splitIntoCubies<T>(stickers: readonly T[]): Cubie<T>[] {
  const size = Math.sqrt(stickers.length / 6)
  const cubies = new Map<string, Cubie<T>>()
  stickerPositions(size).forEach(({ position }, i) => {
    const key = position.join()
    const cubie = cubies.get(key) ?? { position, colors: {} }
    cubie.colors[FACES[Math.floor(i / (size * size))]] = stickers[i]
    cubies.set(key, cubie)
  })
  return [...cubies.values()]
}

export function isInLayer({ position }: Cubie<unknown>, face: Face, size: number): boolean {
  return position.reduce((sum, value, k) => sum + value * FACE_NORMALS[face][k], 0) === size - 1
}
