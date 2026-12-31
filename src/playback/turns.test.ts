import { expect, test } from 'vitest'
import { applyMoves, FACES, solvedCube } from '../cube/cube'
import { isInLayer, splitIntoCubies, toQuarterTurns, turnDegrees } from './turns'

test('a half turn becomes the same quarter turn twice', () => {
  expect(toQuarterTurns(['U2', "R'", 'F'])).toEqual(['U', 'U', "R'", 'F'])
})

test('turn angles', () => {
  expect((['R', "R'"] as const).map(turnDegrees)).toEqual([90, -90])
})

test.each([
  [2, 8, 4],
  [3, 26, 9],
])('a %i-cube splits into %i pieces with %i in each layer', (size, pieces, perLayer) => {
  const cubies = splitIntoCubies(solvedCube(size))
  expect(cubies).toHaveLength(pieces)
  for (const face of FACES) {
    const layer = cubies.filter((cubie) => isInLayer(cubie, face, size))
    expect(layer).toHaveLength(perLayer)
    expect(layer.every((cubie) => cubie.colors[face] === face)).toBe(true)
  }
})

test('pieces carry the colors of the scrambled cube', () => {
  const cubies = splitIntoCubies(applyMoves(solvedCube(2), ['R']))
  const topRightFront = cubies.find(({ position }) => position.join() === '1,1,1')
  expect(topRightFront?.colors).toEqual({ U: 'F', R: 'R', F: 'D' })
})
