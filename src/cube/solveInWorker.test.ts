import { afterEach, expect, test, vi } from 'vitest'
import { applyMoves, solvedCube } from './cube'
import { solveInWorker } from './solveInWorker'

afterEach(() => vi.unstubAllGlobals())

test.each([2, 3])('still solves a %i-cube when the worker file cannot be loaded', async (size) => {
  class MissingWorker {
    onerror: (() => void) | null = null
    postMessage() {
      queueMicrotask(() => this.onerror?.())
    }
    terminate() {}
  }
  vi.stubGlobal('Worker', MissingWorker)
  const result = await solveInWorker(applyMoves(solvedCube(size), ['R']))
  expect(result).toEqual({ ok: true, moves: ["R'"] })
})
