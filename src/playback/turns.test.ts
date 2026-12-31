import { expect, test } from 'vitest'
import { applyMoves, FACES, type Move, solvedCube } from '../cube/cube'
import { describeMove, isInLayer, splitIntoCubies, turnDegrees } from './turns'

test('moves are described in plain words', () => {
  const words = (['U', "U'", 'U2', 'R', "R'", 'R2', 'F', "F'", 'F2'] as Move[]).map(describeMove)
  expect(words).toEqual([
    'Turn the top layer to the left',
    'Turn the top layer to the right',
    'Turn the top layer halfway around',
    'Turn the right side up',
    'Turn the right side down',
    'Turn the right side halfway around',
    'Turn the front clockwise',
    'Turn the front counterclockwise',
    'Turn the front halfway around',
  ])
})

test('turn angles', () => {
  expect((['R', 'R2', "R'"] as Move[]).map(turnDegrees)).toEqual([90, 180, -90])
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
