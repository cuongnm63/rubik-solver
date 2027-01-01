import type { SolveError, SolveResult } from './solution'
import { checkCube2x2, solve2x2 } from './solve2x2'
import { checkCube3x3, solve3x3 } from './solve3x3'

const is2x2 = (stickers: readonly unknown[]) => stickers.length === 24

/** Checks whether a cube can be solved, without building the solver's tables. */
export const checkCube = <T>(stickers: readonly T[]): SolveError | null =>
  is2x2(stickers) ? checkCube2x2(stickers) : checkCube3x3(stickers)

export const solveCube = <T>(stickers: readonly T[]): SolveResult =>
  is2x2(stickers) ? solve2x2(stickers) : solve3x3(stickers)
