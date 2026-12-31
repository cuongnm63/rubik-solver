import { applyMoves, type Face, type Move, solvedCube } from './cube'

export type SolveError = 'color-count' | 'impossible-corner' | 'twisted-corner'
export type SolveResult = { ok: true; moves: Move[] } | { ok: false; error: SolveError }

type Cubies = { pieces: number[]; twists: number[] }

// Sticker indices of each corner, clockwise, starting with its U or D sticker.
// DBL is last: it never moves, which removes the 24 whole-cube rotations.
const CORNERS = [
  [3, 4, 9], // URF
  [2, 8, 17], // UFL
  [0, 16, 21], // ULB
  [1, 20, 5], // UBR
  [13, 11, 6], // DFR
  [12, 19, 10], // DLF
  [15, 7, 22], // DRB
  [14, 23, 18], // DBL
]
const DBL = 7

const SOLVED = solvedCube(2)
const PIECE_FACES = CORNERS.map((corner) => corner.map((i) => SOLVED[i]))

const MOVES: Move[] = ['U', 'U2', "U'", 'R', 'R2', "R'", 'F', 'F2', "F'"]
const PERMUTATIONS = 5040 // 7!
const TWISTS = 729 // 3^6: the seventh twist follows from the others
const UNSEEN = 255

/** Relabels stickers so that the DBL corner is in place, or null if the colors make no sense. */
function toFaces<T>(stickers: readonly T[]): Face[] | null {
  const corners = CORNERS.map((corner) => corner.map((i) => stickers[i]))
  const colors = [...new Set(stickers)]
  const faceOf = new Map<T, Face>()
  const pairs = [
    ['D', 'U'],
    ['B', 'F'],
    ['L', 'R'],
  ] as const
  for (const [i, [face, oppositeFace]] of pairs.entries()) {
    const color = corners[DBL][i]
    const opposites = colors.filter(
      (other) => !corners.some((corner) => corner.includes(color) && corner.includes(other)),
    )
    if (opposites.length !== 1) return null
    faceOf.set(color, face)
    faceOf.set(opposites[0], oppositeFace)
  }
  return faceOf.size === 6 ? stickers.map((color) => faceOf.get(color)!) : null
}

function readCubies(faces: readonly Face[]): Cubies | null {
  const pieces: number[] = []
  const twists: number[] = []
  for (const corner of CORNERS) {
    const seen = corner.map((i) => faces[i])
    const twist = seen.findIndex((face) => face === 'U' || face === 'D')
    const piece = PIECE_FACES.findIndex((expected) =>
      expected.every((face, i) => face === seen[(twist + i) % 3]),
    )
    if (piece === -1 || pieces.includes(piece)) return null
    pieces.push(piece)
    twists.push(twist)
  }
  return { pieces, twists }
}

function rankPermutation(pieces: readonly number[]): number {
  let rank = 0
  for (let i = 0; i < 7; i++) {
    let smaller = 0
    for (let j = i + 1; j < 7; j++) if (pieces[j] < pieces[i]) smaller++
    rank = rank * (7 - i) + smaller
  }
  return rank
}

function unrankPermutation(rank: number): number[] {
  const digits: number[] = []
  for (let base = 1; base <= 7; base++) {
    digits.unshift(rank % base)
    rank = Math.floor(rank / base)
  }
  const left = [0, 1, 2, 3, 4, 5, 6]
  return digits.map((digit) => left.splice(digit, 1)[0])
}

const rankTwists = (twists: readonly number[]) =>
  twists.slice(0, 6).reduce((rank, twist) => rank * 3 + twist, 0)

function unrankTwists(rank: number): number[] {
  const twists: number[] = []
  let sum = 0
  for (let i = 0; i < 6; i++) {
    twists.unshift(rank % 3)
    sum += rank % 3
    rank = Math.floor(rank / 3)
  }
  return [...twists, (3 - (sum % 3)) % 3]
}

type Tables = { permutation: Uint16Array; twist: Uint16Array; distance: Uint8Array }

function buildTables(): Tables {
  const permutation = new Uint16Array(PERMUTATIONS * MOVES.length)
  const twist = new Uint16Array(TWISTS * MOVES.length)
  MOVES.forEach((move, m) => {
    const turned = readCubies(applyMoves(SOLVED, [move]))!
    const from = turned.pieces.slice(0, 7)
    for (let p = 0; p < PERMUTATIONS; p++) {
      const pieces = unrankPermutation(p)
      permutation[p * MOVES.length + m] = rankPermutation(from.map((i) => pieces[i]))
    }
    for (let t = 0; t < TWISTS; t++) {
      const twists = unrankTwists(t)
      twist[t * MOVES.length + m] = rankTwists(
        from.map((i, to) => (twists[i] + turned.twists[to]) % 3),
      )
    }
  })

  const distance = new Uint8Array(PERMUTATIONS * TWISTS).fill(UNSEEN)
  const queue = new Uint32Array(distance.length)
  distance[0] = 0
  let tail = 1
  for (let head = 0; head < tail; head++) {
    const state = queue[head]
    const p = Math.floor(state / TWISTS) * MOVES.length
    const t = (state % TWISTS) * MOVES.length
    for (let m = 0; m < MOVES.length; m++) {
      const next = permutation[p + m] * TWISTS + twist[t + m]
      if (distance[next] !== UNSEEN) continue
      distance[next] = distance[state] + 1
      queue[tail++] = next
    }
  }
  return { permutation, twist, distance }
}

let cachedTables: Tables | undefined
const tables = () => (cachedTables ??= buildTables())

/** Moves needed from each of the 3,674,160 states. Built on first use. */
export const distanceTable = (): Uint8Array => tables().distance

function parseCube<T>(stickers: readonly T[]): Cubies | SolveError {
  const counts = new Map<T, number>()
  for (const color of stickers) counts.set(color, (counts.get(color) ?? 0) + 1)
  if (counts.size !== 6 || [...counts.values()].some((count) => count !== 4)) return 'color-count'

  const faces = toFaces(stickers)
  const cubies = faces && readCubies(faces)
  if (!cubies) return 'impossible-corner'
  if (cubies.twists.reduce((sum, twist) => sum + twist, 0) % 3 !== 0) return 'twisted-corner'
  return cubies
}

/** Checks whether a cube can be solved, without building the solver's tables. */
export function checkCube2x2<T>(stickers: readonly T[]): SolveError | null {
  const cube = parseCube(stickers)
  return typeof cube === 'string' ? cube : null
}

/** Finds a shortest solution. Stickers follow the order of `solvedCube(2)`, with any color labels. */
export function solve2x2<T>(stickers: readonly T[]): SolveResult {
  const cube = parseCube(stickers)
  if (typeof cube === 'string') return { ok: false, error: cube }

  const { permutation, twist, distance } = tables()
  let p = rankPermutation(cube.pieces)
  let t = rankTwists(cube.twists)
  const moves: Move[] = []
  for (let left = distance[p * TWISTS + t]; left > 0; left--) {
    const m = MOVES.findIndex((_, i) => {
      const next = permutation[p * MOVES.length + i] * TWISTS + twist[t * MOVES.length + i]
      return distance[next] === left - 1
    })
    p = permutation[p * MOVES.length + m]
    t = twist[t * MOVES.length + m]
    moves.push(MOVES[m])
  }
  return { ok: true, moves }
}
