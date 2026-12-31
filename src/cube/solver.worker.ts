import { solve2x2 } from './solve2x2'

self.onmessage = (event: MessageEvent<string[]>) => {
  self.postMessage(solve2x2(event.data))
}
