import type { SolveResult } from './solve2x2'

/** Solves off the main thread: the first solve builds a table of 3.7 million states. */
export function solveInWorker(stickers: readonly string[]): Promise<SolveResult> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./solver.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = (event: MessageEvent<SolveResult>) => {
      worker.terminate()
      resolve(event.data)
    }
    worker.onerror = () => {
      worker.terminate()
      reject(new Error('The solver failed to run'))
    }
    worker.postMessage(stickers)
  })
}
