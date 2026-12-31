import { expect, test } from 'vitest'
import { cropSquare, initialView, pan, zoomTo } from './crop'

const image = { width: 400, height: 300 }

test('starts with the largest centered square', () => {
  expect(cropSquare(initialView(image), image)).toEqual({ x: 50, y: 0, side: 300 })
})

test('zooming in keeps the center', () => {
  expect(cropSquare(zoomTo(initialView(image), image, 2), image)).toEqual({
    x: 125,
    y: 75,
    side: 150,
  })
})

test('dragging right by half the frame shows what was on the left', () => {
  const view = pan(zoomTo(initialView(image), image, 2), image, 0.5, 0)
  expect(cropSquare(view, image)).toEqual({ x: 50, y: 75, side: 150 })
})

test('the frame never leaves the image', () => {
  const corner = pan(zoomTo(initialView(image), image, 2), image, 9, 9)
  expect(cropSquare(corner, image)).toEqual({ x: 0, y: 0, side: 150 })
  expect(cropSquare(zoomTo(corner, image, 1), image)).toEqual({ x: 0, y: 0, side: 300 })
})

test('zoom stays between 1 and 6', () => {
  expect(zoomTo(initialView(image), image, 0.2).zoom).toBe(1)
  expect(zoomTo(initialView(image), image, 50).zoom).toBe(6)
})
