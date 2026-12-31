import { useState } from 'react'
import { CaptureScreen } from './capture/CaptureScreen'
import { noPhotos, type Photos } from './capture/steps'
import type { Move } from './cube/cube'
import { solveInWorker } from './cube/solveInWorker'
import type { ColorName } from './detect/colors'
import { readPhotos } from './detect/readPhotos'
import { PlaybackScreen } from './playback/PlaybackScreen'
import { ReviewScreen } from './review/ReviewScreen'

const SIZE = 2

export default function App() {
  const [photos, setPhotos] = useState(noPhotos)
  const [stickers, setStickers] = useState<ColorName[] | null>(null)
  const [retaking, setRetaking] = useState<number | null>(null)
  const [moves, setMoves] = useState<Move[] | null>(null)
  const [solving, setSolving] = useState(false)
  const [solveFailed, setSolveFailed] = useState(false)

  async function savePhotos(updated: Photos) {
    setPhotos(updated)
    const taken = updated.filter((photo) => photo !== null)
    if (taken.length < updated.length) return
    setStickers(await readPhotos(taken, SIZE))
    setRetaking(null)
    setSolveFailed(false)
  }

  async function solve(cube: ColorName[]) {
    setSolving(true)
    setSolveFailed(false)
    try {
      const result = await solveInWorker(cube)
      if (result.ok) setMoves(result.moves)
    } catch {
      setSolveFailed(true)
    } finally {
      setSolving(false)
    }
  }

  function restart() {
    setPhotos(noPhotos())
    setStickers(null)
    setMoves(null)
  }

  if (stickers && moves) {
    return (
      <PlaybackScreen
        stickers={stickers}
        moves={moves}
        onBack={() => setMoves(null)}
        onRestart={restart}
      />
    )
  }
  if (stickers && retaking === null) {
    return (
      <ReviewScreen
        size={SIZE}
        photos={photos.filter((photo) => photo !== null)}
        stickers={stickers}
        solving={solving}
        solveFailed={solveFailed}
        onChange={setStickers}
        onRetake={setRetaking}
        onSolve={() => void solve(stickers)}
      />
    )
  }
  return (
    <CaptureScreen
      size={SIZE}
      photos={photos}
      firstStep={retaking ?? 0}
      onPhotosChange={(updated) => void savePhotos(updated)}
      onCancel={stickers ? () => setRetaking(null) : null}
    />
  )
}
