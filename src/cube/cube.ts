export const FACES = ['U', 'R', 'F', 'D', 'L', 'B'] as const
export type Face = (typeof FACES)[number]
export type Move = `${Face}${'' | '2' | "'"}`

export type Vec = readonly [number, number, number]

// x points right, y up, z towards the viewer. `right` and `down` are as seen looking at the face.
const FACE_AXES: Record<Face, { normal: Vec; right: Vec; down: Vec }> = {
  U: { normal: [0, 1, 0], right: [1, 0, 0], down: [0, 0, 1] },
  R: { normal: [1, 0, 0], right: [0, 0, -1], down: [0, -1, 0] },
  F: { normal: [0, 0, 1], right: [1, 0, 0], down: [0, -1, 0] },
  D: { normal: [0, -1, 0], right: [1, 0, 0], down: [0, 0, -1] },
  L: { normal: [-1, 0, 0], right: [0, 0, 1], down: [0, -1, 0] },
  B: { normal: [0, 0, -1], right: [-1, 0, 0], down: [0, -1, 0] },
}

export const FACE_NORMALS = Object.fromEntries(
  FACES.map((face) => [face, FACE_AXES[face].normal]),
) as Record<Face, Vec>

const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

function rotateClockwise(v: Vec, axis: Vec): Vec {
  const along = dot(v, axis)
  return [
    axis[0] * along - (axis[1] * v[2] - axis[2] * v[1]),
    axis[1] * along - (axis[2] * v[0] - axis[0] * v[2]),
    axis[2] * along - (axis[0] * v[1] - axis[1] * v[0]),
  ]
}

/** Where each sticker sits, in the order of `solvedCube`. Neighbors are 2 apart, centered on 0. */
export function stickerPositions(size: number) {
  const outer = size - 1
  return FACES.flatMap((face) => {
    const { normal, right, down } = FACE_AXES[face]
    return Array.from({ length: size * size }, (_, i) => {
      const x = 2 * (i % size) - outer
      const y = 2 * Math.floor(i / size) - outer
      const at = (k: number) => right[k] * x + down[k] * y + normal[k] * outer
      return { position: [at(0), at(1), at(2)] as Vec, normal }
    })
  })
}

/** For each sticker index, the index its sticker comes from in one clockwise turn. */
function turnSources(face: Face, size: number): number[] {
  const axis = FACE_AXES[face].normal
  const stickers = stickerPositions(size)
  // `+ 0` turns -0 into 0 so equal vectors give equal keys
  const key = (position: Vec, normal: Vec) => [...position, ...normal].map((n) => n + 0).join()
  const indexByKey = new Map(stickers.map((s, i) => [key(s.position, s.normal), i]))
  const sources = stickers.map((_, i) => i)
  stickers.forEach(({ position, normal }, from) => {
    if (dot(position, axis) !== size - 1) return
    const to = indexByKey.get(key(rotateClockwise(position, axis), rotateClockwise(normal, axis)))!
    sources[to] = from
  })
  return sources
}

const sourcesCache = new Map<string, number[]>()

function cachedTurnSources(face: Face, size: number): number[] {
  const key = `${face}${size}`
  let sources = sourcesCache.get(key)
  if (!sources) {
    sources = turnSources(face, size)
    sourcesCache.set(key, sources)
  }
  return sources
}

/** Stickers in URFDLB face order, each face row by row. */
export function solvedCube(size: number): Face[] {
  return FACES.flatMap((face) => Array<Face>(size * size).fill(face))
}

export function applyMoves<T>(stickers: readonly T[], moves: readonly Move[]): T[] {
  const size = Math.sqrt(stickers.length / 6)
  let current = [...stickers]
  for (const move of moves) {
    const sources = cachedTurnSources(move[0] as Face, size)
    const quarterTurns = move[1] === '2' ? 2 : move[1] === "'" ? 3 : 1
    for (let i = 0; i < quarterTurns; i++) {
      const before = current
      current = sources.map((from) => before[from])
    }
  }
  return current
}

export function parseMoves(text: string): Move[] {
  return text
    .split(/\s+/)
    .filter(Boolean)
    .map((token) => {
      if (!/^[URFDLB][2']?$/.test(token)) throw new Error(`Unknown move: ${token}`)
      return token as Move
    })
}
