import { expect, test } from 'vitest'
import { applyMoves, FACES, parseMoves } from '../cube/cube'
import { CAPTURE_STEPS, assembleStickers } from './steps'

// Turning opposite layers together turns a whole 2x2, so F then shows what the camera sees.
const TURN_LEFT = parseMoves("U D'")
const TIP_TOP_FORWARD = parseMoves("R' L")
const TIP_BOTTOM_FORWARD = parseMoves("R L'")

test('photos taken by following the steps give the stickers in cube order', () => {
  const turns = [
    [],
    TURN_LEFT,
    TURN_LEFT,
    TURN_LEFT,
    TIP_TOP_FORWARD,
    [...TIP_BOTTOM_FORWARD, ...TIP_BOTTOM_FORWARD],
  ]
  const labels = Array.from({ length: 24 }, (_, i) => i)
  let cube = labels
  const photos = turns.map((turn) => {
    cube = applyMoves(cube, turn)
    return cube.slice(8, 12)
  })
  expect(assembleStickers(photos)).toEqual(labels)
})

test('a 3x3 photo is rotated upright too', () => {
  const photos = CAPTURE_STEPS.map(({ face }) => [...'abcdefghi'].map((s) => face + s))
  const top = FACES.indexOf('U') * 9
  expect(assembleStickers(photos).slice(top, top + 9)).toEqual(
    [...'gdahebifc'].map((s) => `U${s}`),
  )
})
