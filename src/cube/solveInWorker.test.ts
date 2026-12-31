import { afterEach, expect, test, vi } from 'vitest'
import { applyMoves, solvedCube } from './cube'
import { solveInWorker } from './solveInWorker'

afterEach(() => vi.unstubAllGlobals())

test('still solves when the worker file cannot be loaded', async () => {
  class MissingWorker {
    onerror: (() => void) | null = null
    postMessage() {
      queueMicrotask(() => this.onerror?.())
    }
    terminate() {}
  }
  vi.stubGlobal('Worker', MissingWorker)
  const result = await solveInWorker(applyMoves(solvedCube(2), ['R']))
  expect(result).toEqual({ ok: true, moves: ["R'"] })
})
