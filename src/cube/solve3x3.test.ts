import { expect, test } from 'vitest'
import { applyMoves, FACES, type Move, parseMoves, solvedCube } from './cube'
import { checkCube3x3, solve3x3 } from './solve3x3'

const scramble = (moves: string) => applyMoves(solvedCube(3), parseMoves(moves))

function solution<T>(stickers: T[]): Move[] {
  const result = solve3x3(stickers)
  if (!result.ok) throw new Error(result.error)
  return result.moves
}

const quarterTurns = (moves: Move[]) =>
  moves.reduce((sum, move) => sum + (move[1] === '2' ? 2 : 1), 0)

const swap = (...pairs: [number, number][]) => {
  const stickers = solvedCube(3)
  for (const [a, b] of pairs) [stickers[a], stickers[b]] = [stickers[b], stickers[a]]
  return stickers
}

function randomMoves(seed: number, length: number): Move[] {
  return Array.from({ length }, () => {
    seed = (seed * 1103515245 + 12345) % 2147483648
    const n = Math.floor((seed / 2147483648) * 18)
    return `${FACES[Math.floor(n / 3)]}${['', '2', "'"][n % 3]}` as Move
  })
}

test('a solved cube needs no moves', () => {
  expect(solution(solvedCube(3))).toEqual([])
})

test.each(FACES)('a single turn of %s is undone by a single turn', (face) => {
  expect(solution(scramble(face))).toEqual([`${face}'`])
  expect(solution(scramble(`${face}2`))).toEqual([`${face}2`])
})

test.each(Array.from({ length: 15 }, (_, i) => i + 1))(
  'solves random scramble %i in few quarter turns',
  (seed) => {
    const stickers = applyMoves(solvedCube(3), randomMoves(seed, 40))
    const moves = solution(stickers)
    expect(applyMoves(stickers, moves)).toEqual(solvedCube(3))
    expect(quarterTurns(moves)).toBeLessThanOrEqual(28)
  },
)

test('solves the superflip, one of the hardest positions', () => {
  const stickers = scramble("U R2 F B R B2 R U2 L B2 R U' D' R2 F R' L B2 U2 F2")
  expect(applyMoves(stickers, solution(stickers))).toEqual(solvedCube(3))
})

test('accepts any color labels', () => {
  const names = { U: 'white', R: 'red', F: 'green', D: 'yellow', L: 'orange', B: 'blue' }
  const named = (stickers: (keyof typeof names)[]) => stickers.map((face) => names[face])
  const stickers = named(scramble("R U2 F' L D B2"))
  expect(applyMoves(stickers, solution(stickers))).toEqual(named(solvedCube(3)))
})

test.each([
  ['a color used too often', solvedCube(3).map((face, i) => (i === 0 ? 'R' : face)), 'color-count'],
  ['two centers of the same color', swap([4, 9]), 'repeated-center'],
  ['an edge that cannot exist', swap([5, 25]), 'impossible-piece'],
  ['a corner that cannot exist', swap([8, 9]), 'impossible-piece'],
  ['a flipped edge', swap([7, 19]), 'flipped-edge'],
  ['a twisted corner', swap([8, 9], [9, 20]), 'twisted-corner'],
  ['two swapped edges', swap([10, 19]), 'swapped-pieces'],
])('rejects %s', (_, stickers, error) => {
  expect(solve3x3(stickers)).toEqual({ ok: false, error })
  expect(checkCube3x3(stickers)).toBe(error)
})

test('checkCube3x3 gives null for a valid cube', () => {
  expect(checkCube3x3(scramble('R U F'))).toBeNull()
})
