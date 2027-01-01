import type { Move } from './cube'

export type SolveError =
  | 'color-count'
  | 'repeated-center'
  | 'impossible-piece'
  | 'twisted-corner'
  | 'flipped-edge'
  | 'swapped-pieces'

export type SolveResult = { ok: true; moves: Move[] } | { ok: false; error: SolveError }

/** True when the cube has 6 colors that are all used equally often. */
export function hasEvenColors(stickers: readonly unknown[], size: number): boolean {
  const counts = new Map<unknown, number>()
  for (const color of stickers) counts.set(color, (counts.get(color) ?? 0) + 1)
  return counts.size === 6 && [...counts.values()].every((count) => count === size * size)
}
