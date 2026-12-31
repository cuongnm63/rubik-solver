import { solve2x2, type SolveResult } from './solve2x2'

function runWorker(stickers: readonly string[]): Promise<SolveResult> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL('./solver.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = (event: MessageEvent<SolveResult>) => {
      worker.terminate()
      resolve(event.data)
    }
    worker.onerror = () => {
      worker.terminate()
      reject(new Error('The solver worker failed'))
    }
    worker.postMessage(stickers)
  })
}

/** Solves off the main thread: the first solve builds a table of 3.7 million states. */
export async function solveInWorker(stickers: readonly string[]): Promise<SolveResult> {
  try {
    return await runWorker(stickers)
  } catch {
    // The worker file is gone when the site was updated while this page was open
    return solve2x2(stickers)
  }
}
