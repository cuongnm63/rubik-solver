import { FACE_NORMALS, FACES, type Face, type Move, stickerPositions, type Vec } from '../cube/cube'

export type QuarterTurn = `${Face}${'' | "'"}`

export type Cubie<T> = {
  /** Steps of 2 between neighbors, centered on 0: -1 and 1 on a 2x2; -2, 0 and 2 on a 3x3. */
  position: Vec
  colors: Partial<Record<Face, T>>
}

/** Clockwise degrees, as seen looking at the face. */
export const turnDegrees = (turn: QuarterTurn): number => (turn[1] === "'" ? -90 : 90)

/** Half turns become two equal quarter turns, which are easier to follow. */
export function toQuarterTurns(moves: readonly Move[]): QuarterTurn[] {
  return moves.flatMap((move): QuarterTurn[] => {
    if (move[1] !== '2') return [move as QuarterTurn]
    const face = move[0] as Face
    return [face, face]
  })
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
