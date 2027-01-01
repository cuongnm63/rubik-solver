import { useState } from 'react'
import { CaptureScreen } from './capture/CaptureScreen'
import { type CubeSize, loadCubeSize, saveCubeSize } from './capture/cubeSize'
import { noPhotos, type Photos } from './capture/steps'
import type { Move } from './cube/cube'
import { solveInWorker } from './cube/solveInWorker'
import type { ColorName } from './detect/colors'
import { readPhotos } from './detect/readPhotos'
import { useText } from './i18n/language'
import { PlaybackScreen } from './playback/PlaybackScreen'
import { ReviewScreen } from './review/ReviewScreen'

const reasonOf = (cause: unknown) => (cause instanceof Error ? cause.message : String(cause))

export default function App() {
  const text = useText()
  const [size, setSize] = useState(loadCubeSize)
  const [photos, setPhotos] = useState(noPhotos)
  const [stickers, setStickers] = useState<ColorName[] | null>(null)
  const [retaking, setRetaking] = useState<number | null>(null)
  const [moves, setMoves] = useState<Move[] | null>(null)
  const [solving, setSolving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function savePhotos(updated: Photos, cubeSize = size) {
    setPhotos(updated)
    setError(null)
    const taken = updated.filter((photo) => photo !== null)
    if (taken.length < updated.length) return
    try {
      setStickers(await readPhotos(taken, cubeSize))
      setRetaking(null)
    } catch (cause) {
      setError(text.capture.unreadable(reasonOf(cause)))
    }
  }

  // A photo shows a whole side whatever the size, so the photos so far stay useful
  function changeSize(cubeSize: CubeSize) {
    saveCubeSize(cubeSize)
    setSize(cubeSize)
    void savePhotos(photos, cubeSize)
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
        size={size}
        photos={photos.filter((photo) => photo !== null)}
        stickers={stickers}
        solving={solving}
        error={error}
        onSizeChange={changeSize}
        onChange={setStickers}
        onRetake={setRetaking}
        onSolve={() => void solve(stickers)}
      />
    )
  }
  return (
    <CaptureScreen
      size={size}
      photos={photos}
      firstStep={retaking ?? 0}
      error={error}
      onSizeChange={changeSize}
      onPhotosChange={(updated) => void savePhotos(updated)}
      onCancel={stickers ? () => setRetaking(null) : null}
    />
  )
}
