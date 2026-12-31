import { useState } from 'react'
import { CaptureScreen } from './capture/CaptureScreen'
import { noPhotos, type Photos } from './capture/steps'
import type { Move } from './cube/cube'
import { solveInWorker } from './cube/solveInWorker'
import type { ColorName } from './detect/colors'
import { readPhotos } from './detect/readPhotos'
import { useText } from './i18n/language'
import { PlaybackScreen } from './playback/PlaybackScreen'
import { ReviewScreen } from './review/ReviewScreen'

const SIZE = 2

const reasonOf = (cause: unknown) => (cause instanceof Error ? cause.message : String(cause))

export default function App() {
  const text = useText()
  const [photos, setPhotos] = useState(noPhotos)
  const [stickers, setStickers] = useState<ColorName[] | null>(null)
  const [retaking, setRetaking] = useState<number | null>(null)
  const [moves, setMoves] = useState<Move[] | null>(null)
  const [solving, setSolving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function savePhotos(updated: Photos) {
    setPhotos(updated)
    setError(null)
    const taken = updated.filter((photo) => photo !== null)
    if (taken.length < updated.length) return
    try {
      setStickers(await readPhotos(taken, SIZE))
      setRetaking(null)
    } catch (cause) {
      setError(text.capture.unreadable(reasonOf(cause)))
    }
  }

  async function solve(cube: ColorName[]) {
    setSolving(true)
    setError(null)
    try {
      const result = await solveInWorker(cube)
      if (result.ok) setMoves(result.moves)
      else setError(text.review.failed(result.error))
    } catch (cause) {
      setError(text.review.failed(reasonOf(cause)))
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
        error={error}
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
      error={error}
      onPhotosChange={(updated) => void savePhotos(updated)}
      onCancel={stickers ? () => setRetaking(null) : null}
    />
  )
}
