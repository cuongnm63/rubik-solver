import { expect, test } from 'vitest'
import { applyMoves, FACES, type Move, parseMoves, solvedCube } from './cube'
import { checkCube2x2, distanceTable, solve2x2 } from './solve2x2'

const scramble = (moves: string) => applyMoves(solvedCube(2), parseMoves(moves))

function solution<T>(stickers: T[]): Move[] {
  const result = solve2x2(stickers)
  if (!result.ok) throw new Error(result.error)
  return result.moves
}

const isSolved = (stickers: unknown[]) =>
  FACES.every((_, f) => new Set(stickers.slice(f * 4, f * 4 + 4)).size === 1)

function randomMoves(seed: number, length: number): Move[] {
  return Array.from({ length }, () => {
    seed = (seed * 1103515245 + 12345) % 2147483648
    const n = Math.floor((seed / 2147483648) * 18)
    return `${FACES[Math.floor(n / 3)]}${['', '2', "'"][n % 3]}` as Move
  })
}

test('number of states at each distance matches the known 2x2 distribution', () => {
  const counts = Array(12).fill(0)
  for (const d of distanceTable()) counts[d]++
  expect(counts).toEqual([
    1, 9, 54, 321, 1847, 9992, 50136, 227536, 870072, 1887748, 623800, 2644,
  ])
})

test('a solved cube needs no moves', () => {
  expect(solution(solvedCube(2))).toEqual([])
})

test('a single turn is undone by a single turn', () => {
  expect(solution(scramble('R'))).toEqual(["R'"])
  expect(solution(scramble('F2'))).toEqual(['F2'])
})

test('solves random scrambles using all six faces in at most 11 moves', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const stickers = applyMoves(solvedCube(2), randomMoves(seed, 25))
    const moves = solution(stickers)
    expect(moves.length).toBeLessThanOrEqual(11)
    expect(isSolved(applyMoves(stickers, moves))).toBe(true)
  }
})

test('a cube held in another orientation is still recognised as solved', () => {
  // U D' turns a whole 2x2 around the vertical axis
  expect(solution(scramble("U D'"))).toEqual([])
})

test('accepts any color labels', () => {
  const names = { U: 'white', R: 'red', F: 'green', D: 'yellow', L: 'orange', B: 'blue' }
  const stickers = scramble("R U2 F'").map((face) => names[face])
  expect(isSolved(applyMoves(stickers, solution(stickers)))).toBe(true)
})

test('rejects input that is not 24 stickers in 6 groups of 4', () => {
  expect(solve2x2(solvedCube(3))).toEqual({ ok: false, error: 'color-count' })
  const stickers = solvedCube(2)
  stickers[0] = 'R'
  expect(solve2x2(stickers)).toEqual({ ok: false, error: 'color-count' })
})

test('rejects corners that cannot exist', () => {
  const swapped = solvedCube(2)
  ;[swapped[0], swapped[4]] = [swapped[4], swapped[0]]
  expect(solve2x2(swapped)).toEqual({ ok: false, error: 'impossible-corner' })
})

test('rejects a mirrored corner', () => {
  const mirrored = solvedCube(2)
  ;[mirrored[4], mirrored[9]] = [mirrored[9], mirrored[4]]
  expect(solve2x2(mirrored)).toEqual({ ok: false, error: 'impossible-corner' })
})

test('rejects a single twisted corner', () => {
  const twisted = solvedCube(2)
  ;[twisted[3], twisted[4], twisted[9]] = [twisted[4], twisted[9], twisted[3]]
  expect(solve2x2(twisted)).toEqual({ ok: false, error: 'twisted-corner' })
})

test('checkCube2x2 reports the same problems as the solver, and null for a valid cube', () => {
  expect(checkCube2x2(scramble('R U F'))).toBeNull()
  expect(checkCube2x2(solvedCube(3))).toBe('color-count')
  const twisted = solvedCube(2)
  ;[twisted[3], twisted[4], twisted[9]] = [twisted[4], twisted[9], twisted[3]]
  expect(checkCube2x2(twisted)).toBe('twisted-corner')
})
