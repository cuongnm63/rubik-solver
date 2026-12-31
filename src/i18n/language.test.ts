import { expect, test } from 'vitest'
import { chooseLanguage } from './language'
import { en, vi } from './text'

test('a saved choice wins over the phone language', () => {
  expect(chooseLanguage('en', 'vi-VN')).toBe('en')
  expect(chooseLanguage('vi', 'en-US')).toBe('vi')
})

test('without a choice, a Vietnamese phone gets Vietnamese and any other gets English', () => {
  expect(chooseLanguage(null, 'vi-VN')).toBe('vi')
  expect(chooseLanguage(null, 'en-US')).toBe('en')
  expect(chooseLanguage('nonsense', 'fr')).toBe('en')
})

test('turns are described in plain words', () => {
  const turns = ['U', "U'", 'R', "R'", 'F', "F'"] as const
  expect(turns.map((turn) => en.turns[turn])).toEqual([
    'Turn the top to the left',
    'Turn the top to the right',
    'Turn the right side up',
    'Turn the right side down',
    'Turn the front clockwise',
    'Turn the front counterclockwise',
  ])
  expect(turns.map((turn) => vi.turns[turn])).toEqual([
    'Xoay mặt trên sang trái',
    'Xoay mặt trên sang phải',
    'Xoay bên phải lên trên',
    'Xoay bên phải xuống dưới',
    'Vặn mặt trước sang phải',
    'Vặn mặt trước sang trái',
  ])
})
