import { applyMoves, FACES, type Face, type Move, solvedCube, stickerPositions } from './cube'
import {
  rankOrientations,
  rankPermutation,
  unrankOrientations,
  unrankPermutation,
} from './ranking'
import { hasEvenColors, type SolveError, type SolveResult } from './solution'

// Kociemba's two-phase algorithm. Phase 1 orients every piece and brings the four middle-layer
// edges into their layer. Phase 2 finishes with turns that keep it that way.

/** What sits in each place, and how it is turned there. */
type Pieces = { pieces: number[]; turned: number[] }
type Cubies = { corners: Pieces; edges: Pieces }

// Sticker indices of each corner, clockwise, starting with its U or D sticker
const CORNERS = [
  [8, 9, 20], // URF
  [6, 18, 38], // UFL
  [0, 36, 47], // ULB
  [2, 45, 11], // UBR
  [29, 26, 15], // DFR
  [27, 44, 24], // DLF
  [33, 53, 42], // DBL
  [35, 17, 51], // DRB
]
// The last four belong to the middle layer
const EDGES = [
  [5, 10], // UR
  [7, 19], // UF
  [3, 37], // UL
  [1, 46], // UB
  [32, 16], // DR
  [28, 25], // DF
  [30, 43], // DL
  [34, 52], // DB
  [23, 12], // FR
  [21, 41], // FL
  [50, 39], // BL
  [48, 14], // BR
]
const MIDDLE = 8
const CENTERS = FACES.map((_, f) => f * 9 + 4)

const SOLVED = solvedCube(3)
const MOVES = FACES.flatMap((face): Move[] => [face, `${face}2`, `${face}'`])
const COSTS = MOVES.map((move) => (move[1] === '2' ? 2 : 1))
const PHASE2_MOVES = MOVES.flatMap((move, m) => ('UD'.includes(move[0]) || move[1] === '2' ? [m] : []))

const TWISTS = 2187 // 3^7
const FLIPS = 2048 // 2^11
const MIDDLE_PLACES = 495 // ways to choose 4 of 12 places
const PERMUTATIONS = 40320 // 8!
const MIDDLE_ORDERS = 24 // 4!

const UNSEEN = 255
// Searching on after the first solution saves a few turns
const NODE_BUDGET = 1_000_000
// Trying another phase 1 pays off sooner than a longer phase 2
const MAX_PHASE2_COST = 14
// Very symmetric cubes may take far too long with that limit
const LATE_NODES = 3_000_000
const MAX_PHASE2_COST_LATE = 18

function readPieces(faces: readonly Face[], places: readonly number[][]): Pieces | null {
  const pieces: number[] = []
  const turned: number[] = []
  for (const place of places) {
    const seen = place.map((i) => faces[i])
    let found = false
    for (const [piece, home] of places.entries()) {
      const turn = seen.indexOf(SOLVED[home[0]])
      if (turn === -1 || !home.every((i, k) => SOLVED[i] === seen[(turn + k) % seen.length])) {
        continue
      }
      if (pieces.includes(piece)) return null
      pieces.push(piece)
      turned.push(turn)
      found = true
      break
    }
    if (!found) return null
  }
  return { pieces, turned }
}

function parseCube<T>(stickers: readonly T[]): Cubies | SolveError {
  if (!hasEvenColors(stickers, 3)) return 'color-count'
  const faceOf = new Map(CENTERS.map((center, f) => [stickers[center], FACES[f]]))
  if (faceOf.size !== 6) return 'repeated-center'

  const faces = stickers.map((color) => faceOf.get(color)!)
  const corners = readPieces(faces, CORNERS)
  const edges = readPieces(faces, EDGES)
  if (!corners || !edges) return 'impossible-piece'
  const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)
  if (sum(corners.turned) % 3 !== 0) return 'twisted-corner'
  if (sum(edges.turned) % 2 !== 0) return 'flipped-edge'
  if (isOdd(corners.pieces) !== isOdd(edges.pieces)) return 'swapped-pieces'
  return { corners, edges }
}

/** Whether it takes an odd number of swaps to put the pieces in order. */
function isOdd(pieces: readonly number[]): boolean {
  let odd = false
  pieces.forEach((a, i) => {
    for (const b of pieces.slice(i + 1)) if (b < a) odd = !odd
  })
  return odd
}

// A third of a turn around the corner between U, R and F: for each sticker, where it comes from
const ROTATION_SOURCES = (() => {
  const keys = stickerPositions(3).map(({ position, normal }) => [position, normal])
  const before = keys.map((vectors) => vectors.map(([x, y, z]) => [y, z, x]).join())
  return before.map((key) => keys.findIndex((vectors) => vectors.join() === key))
})()
const FACE_BEFORE_ROTATION: Record<Face, Face> = { F: 'U', R: 'F', U: 'R', B: 'D', L: 'B', D: 'L' }

/** The same puzzle seen differently. Each view leads the search to other solutions. */
type View = { cube: Cubies; toMoves: (path: readonly number[]) => Move[] }

const undo = (move: Move): Move =>
  move[1] === '2' ? move : move[1] === "'" ? (move[0] as Face) : `${move[0] as Face}'`

/** The cube whose solution is this cube's solution undone. */
function invert({ pieces, turned }: Pieces, base: number): Pieces {
  const inverse: Pieces = { pieces: [], turned: [] }
  pieces.forEach((piece, place) => {
    inverse.pieces[piece] = place
    inverse.turned[piece] = (base - turned[place]) % base
  })
  return inverse
}

function viewsOf<T>(stickers: readonly T[]): View[] {
  let rotated = [...stickers]
  return [0, 1, 2].flatMap((rotations): View[] => {
    if (rotations > 0) {
      const before = rotated
      rotated = ROTATION_SOURCES.map((from) => before[from])
    }
    const cube = parseCube(rotated) as Cubies
    const toMoves = (path: readonly number[]) =>
      path.map((m): Move => {
        let face = MOVES[m][0] as Face
        for (let i = 0; i < rotations; i++) face = FACE_BEFORE_ROTATION[face]
        return `${face}${MOVES[m].slice(1) as '' | '2' | "'"}`
      })
    return [
      { cube, toMoves },
      {
        cube: { corners: invert(cube.corners, 3), edges: invert(cube.edges, 2) },
        toMoves: (path) => toMoves(path).reverse().map(undo),
      },
    ]
  })
}

/** Which of the 495 sets of places is marked. */
function rankPlaces(marked: readonly boolean[]): number {
  let rank = 0
  let left = 4
  marked.forEach((isMarked, place) => {
    if (isMarked) left--
    else if (left > 0) rank += choose(marked.length - 1 - place, left - 1)
  })
  return rank
}

function unrankPlaces(rank: number): boolean[] {
  let left = 4
  return Array.from({ length: EDGES.length }, (_, place) => {
    if (left === 0) return false
    const skipped = choose(EDGES.length - 1 - place, left - 1)
    if (rank < skipped) {
      left--
      return true
    }
    rank -= skipped
    return false
  })
}

function choose(n: number, k: number): number {
  let result = 1
  for (let i = 0; i < k; i++) result = (result * (n - i)) / (i + 1)
  return result
}

const placesOfMiddle = (edges: readonly number[]) => rankPlaces(edges.map((e) => e >= MIDDLE))

/** For every state and every one of the 18 moves, the next state. */
function moveTable(states: number, next: (state: number) => (m: number) => number): Uint16Array {
  const table = new Uint16Array(states * MOVES.length)
  for (let state = 0; state < states; state++) {
    const after = next(state)
    for (let m = 0; m < MOVES.length; m++) table[state * MOVES.length + m] = after(m)
  }
  return table
}

/** Fewest quarter turns to the goal for each pair of states, ignoring everything else. */
function distanceTable(a: Uint16Array, b: Uint16Array, goal: number, moves: number[]): Uint8Array {
  const bStates = b.length / MOVES.length
  const distances = new Uint8Array((a.length / MOVES.length) * bStates).fill(UNSEEN)
  distances[goal] = 0
  let level: number[] = [goal]
  let nextLevel: number[] = []
  for (let distance = 0; level.length > 0 || nextLevel.length > 0; distance++) {
    const afterNext: number[] = []
    for (const state of level) {
      if (distances[state] !== distance) continue
      const rowA = Math.floor(state / bStates) * MOVES.length
      const rowB = (state % bStates) * MOVES.length
      for (const m of moves) {
        const next = a[rowA + m] * bStates + b[rowB + m]
        if (distances[next] <= distance + COSTS[m]) continue
        distances[next] = distance + COSTS[m]
        ;(COSTS[m] === 1 ? nextLevel : afterNext).push(next)
      }
    }
    level = nextLevel
    nextLevel = afterNext
  }
  return distances
}

function buildTables() {
  const effects = MOVES.map((move) => {
    const faces = applyMoves(SOLVED, [move])
    return { corners: readPieces(faces, CORNERS)!, edges: readPieces(faces, EDGES)! }
  })

  const twist = moveTable(TWISTS, (state) => {
    const twists = unrankOrientations(state, 8, 3)
    return (m) => {
      const { pieces, turned } = effects[m].corners
      return rankOrientations(
        pieces.map((from, to) => (twists[from] + turned[to]) % 3),
        3,
      )
    }
  })
  const flip = moveTable(FLIPS, (state) => {
    const flips = unrankOrientations(state, 12, 2)
    return (m) => {
      const { pieces, turned } = effects[m].edges
      return rankOrientations(
        pieces.map((from, to) => (flips[from] + turned[to]) % 2),
        2,
      )
    }
  })
  const middle = moveTable(MIDDLE_PLACES, (state) => {
    const marked = unrankPlaces(state)
    return (m) => rankPlaces(effects[m].edges.pieces.map((from) => marked[from]))
  })

  // Only filled for phase 2 moves, which never mix middle-layer edges with the others
  const inPhase2 = (next: (m: number) => number) => (m: number) =>
    PHASE2_MOVES.includes(m) ? next(m) : 0
  const corners = moveTable(PERMUTATIONS, (state) => {
    const pieces = unrankPermutation(state, 8)
    return inPhase2((m) => rankPermutation(effects[m].corners.pieces.map((from) => pieces[from])))
  })
  const outerEdges = moveTable(PERMUTATIONS, (state) => {
    const pieces = unrankPermutation(state, 8)
    return inPhase2((m) =>
      rankPermutation(effects[m].edges.pieces.slice(0, MIDDLE).map((from) => pieces[from])),
    )
  })
  const middleEdges = moveTable(MIDDLE_ORDERS, (state) => {
    const pieces = unrankPermutation(state, 4)
    return inPhase2((m) =>
      rankPermutation(effects[m].edges.pieces.slice(MIDDLE).map((from) => pieces[from - MIDDLE])),
    )
  })

  const allMoves = MOVES.map((_, m) => m)
  return {
    effects,
    twist,
    flip,
    middle,
    corners,
    outerEdges,
    middleEdges,
    twistDistance: distanceTable(twist, middle, MIDDLE_HOME, allMoves),
    flipDistance: distanceTable(flip, middle, MIDDLE_HOME, allMoves),
    cornerDistance: distanceTable(corners, middleEdges, 0, PHASE2_MOVES),
    edgeDistance: distanceTable(outerEdges, middleEdges, 0, PHASE2_MOVES),
  }
}

const MIDDLE_HOME = placesOfMiddle(EDGES.map((_, edge) => edge))

let cachedTables: ReturnType<typeof buildTables> | undefined
const tables = () => (cachedTables ??= buildTables())

/** Skips turning a face twice in a row, and one of the two orders of opposite faces. */
const isRedundant = (m: number, last: number) => {
  if (last === -1) return false
  const face = Math.floor(m / 3)
  const lastFace = Math.floor(last / 3)
  return face === lastFace || face + 3 === lastFace
}

type Progress = {
  countNode: () => void
  isOver: () => boolean
  maxPhase2Cost: () => number
  bestCost: () => number
  onSolution: (path: readonly number[], cost: number) => void
}

/** Returns a search for solutions whose phase 1 takes exactly the given number of quarter turns. */
function createSearch(cube: Cubies, progress: Progress): (phase1Cost: number) => void {
  const t = tables()
  const path: number[] = []

  function phase2(corner: number, outer: number, middle: number, left: number): boolean {
    progress.countNode()
    if (left === 0) return true
    const last = path.at(-1) ?? -1
    for (const m of PHASE2_MOVES) {
      if (COSTS[m] > left || isRedundant(m, last)) continue
      const nextCorner = t.corners[corner * MOVES.length + m]
      const nextOuter = t.outerEdges[outer * MOVES.length + m]
      const nextMiddle = t.middleEdges[middle * MOVES.length + m]
      const nextLeft = left - COSTS[m]
      if (t.cornerDistance[nextCorner * MIDDLE_ORDERS + nextMiddle] > nextLeft) continue
      if (t.edgeDistance[nextOuter * MIDDLE_ORDERS + nextMiddle] > nextLeft) continue
      path.push(m)
      if (phase2(nextCorner, nextOuter, nextMiddle, nextLeft)) return true
      path.pop()
    }
    return false
  }

  function finish(phase1Cost: number) {
    let corners = cube.corners.pieces
    let edges = cube.edges.pieces
    for (const m of path) {
      const before = { corners, edges }
      corners = t.effects[m].corners.pieces.map((from) => before.corners[from])
      edges = t.effects[m].edges.pieces.map((from) => before.edges[from])
    }
    const corner = rankPermutation(corners)
    const outer = rankPermutation(edges.slice(0, MIDDLE))
    const middle = rankPermutation(edges.slice(MIDDLE))
    const fewest = Math.max(
      t.cornerDistance[corner * MIDDLE_ORDERS + middle],
      t.edgeDistance[outer * MIDDLE_ORDERS + middle],
    )
    const phase1Length = path.length
    const isShorter = (cost: number) => phase1Cost + cost < progress.bestCost()
    // A quarter turn is an odd permutation, so costs for the same cube differ by an even number
    for (let cost = fewest; cost <= progress.maxPhase2Cost() && isShorter(cost); cost += 2) {
      const found = phase2(corner, outer, middle, cost)
      if (found) progress.onSolution(path, phase1Cost + cost)
      path.length = phase1Length
      if (found || progress.isOver()) return
    }
  }

  function phase1(twist: number, flip: number, middle: number, left: number, cost: number) {
    progress.countNode()
    if (left === 0) {
      finish(cost)
      return
    }
    const last = path.at(-1) ?? -1
    for (let m = 0; m < MOVES.length && !progress.isOver(); m++) {
      if (COSTS[m] > left || isRedundant(m, last)) continue
      const nextTwist = t.twist[twist * MOVES.length + m]
      const nextFlip = t.flip[flip * MOVES.length + m]
      const nextMiddle = t.middle[middle * MOVES.length + m]
      const nextLeft = left - COSTS[m]
      if (t.twistDistance[nextTwist * MIDDLE_PLACES + nextMiddle] > nextLeft) continue
      if (t.flipDistance[nextFlip * MIDDLE_PLACES + nextMiddle] > nextLeft) continue
      path.push(m)
      phase1(nextTwist, nextFlip, nextMiddle, nextLeft, cost)
      path.pop()
    }
  }

  const twist = rankOrientations(cube.corners.turned, 3)
  const flip = rankOrientations(cube.edges.turned, 2)
  const middle = placesOfMiddle(cube.edges.pieces)
  const fewest = Math.max(
    t.twistDistance[twist * MIDDLE_PLACES + middle],
    t.flipDistance[flip * MIDDLE_PLACES + middle],
  )
  return (cost) => {
    if (cost >= fewest) phase1(twist, flip, middle, cost, cost)
  }
}

/** Checks whether a cube can be solved, without building the solver's tables. */
export function checkCube3x3<T>(stickers: readonly T[]): SolveError | null {
  const cube = parseCube(stickers)
  return typeof cube === 'string' ? cube : null
}

/**
 * Finds a solution with few quarter turns, usually not the fewest. Stickers follow the order of
 * `solvedCube(3)`, with any color labels.
 */
export function solve3x3<T>(stickers: readonly T[]): SolveResult {
  const cube = parseCube(stickers)
  if (typeof cube === 'string') return { ok: false, error: cube }

  let best: Move[] | null = null
  let bestCost = Infinity
  let nodes = 0
  const outOfBudget = () => best !== null && nodes > NODE_BUDGET

  const searches = viewsOf(stickers).map((view) =>
    createSearch(view.cube, {
      countNode: () => nodes++,
      isOver: outOfBudget,
      maxPhase2Cost: () => (nodes > LATE_NODES ? MAX_PHASE2_COST_LATE : MAX_PHASE2_COST),
      bestCost: () => bestCost,
      onSolution: (path, cost) => {
        best = view.toMoves(path)
        bestCost = cost
      },
    }),
  )
  for (let cost = 0; cost < bestCost && !outOfBudget(); cost++) {
    for (const search of searches) search(cost)
  }
  return { ok: true, moves: best! }
}
