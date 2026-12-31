import { COLOR_NAMES, type ColorName } from '../detect/colors'

/** How many more stickers have this color than there should be. Negative when some are missing. */
export function extraStickers(stickers: readonly ColorName[], color: ColorName): number {
  return stickers.filter((other) => other === color).length - stickers.length / COLOR_NAMES.length
}

export function describeCounts(stickers: readonly ColorName[]): string {
  const extra = COLOR_NAMES.filter((color) => extraStickers(stickers, color) > 0)
  const missing = COLOR_NAMES.filter((color) => extraStickers(stickers, color) < 0)
  return `Too many ${extra.join(' and ')}. Not enough ${missing.join(' and ')}.`
}
