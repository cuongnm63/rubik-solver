import { solveCube } from './solver'

self.onmessage = (event: MessageEvent<string[]>) => {
  self.postMessage(solveCube(event.data))
}
