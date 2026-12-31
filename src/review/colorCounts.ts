import { COLOR_NAMES, type ColorName } from '../detect/colors'
import type { Text } from '../i18n/text'

/** How many more stickers have this color than there should be. Negative when some are missing. */
export function extraStickers(stickers: readonly ColorName[], color: ColorName): number {
  return stickers.filter((other) => other === color).length - stickers.length / COLOR_NAMES.length
}

export function describeCounts(stickers: readonly ColorName[], text: Text): string {
  const named = (colors: ColorName[]) => colors.map((color) => text.colors[color])
  return text.review.counts(
    named(COLOR_NAMES.filter((color) => extraStickers(stickers, color) > 0)),
    named(COLOR_NAMES.filter((color) => extraStickers(stickers, color) < 0)),
  )
}
