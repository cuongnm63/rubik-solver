import { describe, expect, test } from 'vitest'
import { applyMoves, FACES, type Move, parseMoves, solvedCube } from './cube'

const TURNS = FACES.map((face): Move => face)
const repeat = (moves: Move[], times: number) => Array.from({ length: times }, () => moves).flat()

describe.each([2, 3])('%ix%i cube', (size) => {
  test('a solved cube has size² stickers of each face, in URFDLB order', () => {
    const expected = FACES.flatMap((face) => Array(size * size).fill(face))
    expect(solvedCube(size)).toEqual(expected)
  })

  test.each(TURNS)('four %s turns restore the cube, two do not', (move) => {
    expect(applyMoves(solvedCube(size), repeat([move], 2))).not.toEqual(solvedCube(size))
    expect(applyMoves(solvedCube(size), repeat([move], 4))).toEqual(solvedCube(size))
  })

  test("R U R' U' has order 6", () => {
    const sexy = parseMoves("R U R' U'")
    expect(applyMoves(solvedCube(size), repeat(sexy, 3))).not.toEqual(solvedCube(size))
    expect(applyMoves(solvedCube(size), repeat(sexy, 6))).toEqual(solvedCube(size))
  })
})

test('each clockwise turn moves stickers the way a real cube does', () => {
  const turn = (move: Move) => applyMoves(solvedCube(2), [move]).join('')
  expect(turn('U')).toBe('UUUUBBRRRRFFDDDDFFLLLLBB')
  expect(turn('R')).toBe('UFUFRRRRFDFDDBDBLLLLUBUB')
  expect(turn('F')).toBe('UULLURURFFFFRRDDLDLDBBBB')
  expect(turn('D')).toBe('UUUURRFFFFLLDDDDLLBBBBRR')
  expect(turn('L')).toBe('BUBURRRRUFUFFDFDLLLLBDBD')
  expect(turn('B')).toBe('RRUURDRDFFFFDDLLULULBBBB')
})

test('turning a face rotates the stickers on it clockwise', () => {
  const labels = Array.from({ length: 24 }, (_, i) => i)
  expect(applyMoves(labels, ['F']).slice(8, 12)).toEqual([10, 8, 11, 9])
})

test('half and inverse turns equal repeated clockwise turns', () => {
  const labels = Array.from({ length: 24 }, (_, i) => i)
  expect(applyMoves(labels, ['R2'])).toEqual(applyMoves(labels, ['R', 'R']))
  expect(applyMoves(labels, ["R'"])).toEqual(applyMoves(labels, ['R', 'R', 'R']))
})

test('parseMoves rejects unknown notation', () => {
  expect(parseMoves(" R2 U'  F ")).toEqual(['R2', "U'", 'F'])
  expect(() => parseMoves('R X')).toThrow('X')
})
