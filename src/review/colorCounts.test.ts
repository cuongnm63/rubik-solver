import { expect, test } from 'vitest'
import { COLOR_NAMES, type ColorName } from '../detect/colors'
import { en, vi } from '../i18n/text'
import { describeCounts, extraStickers } from './colorCounts'

const even = COLOR_NAMES.flatMap((name) => Array<ColorName>(4).fill(name))

test('nothing is extra or missing on an even cube', () => {
  expect(COLOR_NAMES.map((name) => extraStickers(even, name))).toEqual([0, 0, 0, 0, 0, 0])
})

test('says which colors are used too often and which are missing', () => {
  const uneven = even.map((name, i) => (i < 2 ? 'red' : name))
  expect(extraStickers(uneven, 'red')).toBe(2)
  expect(extraStickers(uneven, 'white')).toBe(-2)
  expect(describeCounts(uneven, en)).toBe('Too many red. Not enough white.')
})

test('joins several colors', () => {
  const uneven = even.map((name, i) => (i === 0 || i === 4 ? 'red' : name))
  expect(describeCounts(uneven, en)).toBe('Too many red. Not enough white and yellow.')
  expect(describeCounts(uneven, vi)).toBe('Thừa màu đỏ. Thiếu màu trắng và vàng.')
})
