import { FACES, type Face } from '../cube/cube'

export type CaptureStep = {
  face: Face
  name: string
  instruction: string
  /** Whole-cube rotation in CSS degrees that brings this face to the front. */
  turn: { x: number; y: number }
  /** Clockwise quarter turns that make the photo upright. */
  quarterTurns: number
}

// Each step is one turn from the previous one, so the top and bottom photos come out sideways.
export const CAPTURE_STEPS: CaptureStep[] = [
  {
    face: 'F',
    name: 'Front',
    instruction: 'Point any side at the camera. Keep your grip: only turn the cube as shown.',
    turn: { x: 0, y: 0 },
    quarterTurns: 0,
  },
  {
    face: 'R',
    name: 'Right',
    instruction: 'Turn the whole cube left, so its right side faces the camera.',
    turn: { x: 0, y: -90 },
    quarterTurns: 0,
  },
  {
    face: 'B',
    name: 'Back',
    instruction: 'Turn the whole cube left again.',
    turn: { x: 0, y: -180 },
    quarterTurns: 0,
  },
  {
    face: 'L',
    name: 'Left',
    instruction: 'Turn the whole cube left one more time.',
    turn: { x: 0, y: -270 },
    quarterTurns: 0,
  },
  {
    face: 'U',
    name: 'Top',
    instruction: 'Tip the cube forward, so its top faces the camera.',
    turn: { x: -90, y: -270 },
    quarterTurns: 1,
  },
  {
    face: 'D',
    name: 'Bottom',
    instruction: 'Tip the cube back twice, so its bottom faces the camera.',
    turn: { x: 90, y: -270 },
    quarterTurns: 3,
  },
]

/** One photo per step, null until taken. */
export type Photos = (string | null)[]

export const noPhotos = (): Photos => CAPTURE_STEPS.map(() => null)

function rotateClockwise<T>(grid: readonly T[]): T[] {
  const size = Math.sqrt(grid.length)
  return grid.map((_, i) => grid[(size - 1 - (i % size)) * size + Math.floor(i / size)])
}

/** Turns the stickers read from each photo, in capture order, into the order of `solvedCube`. */
export function assembleStickers<T>(photos: readonly (readonly T[])[]): T[] {
  return FACES.flatMap((face) => {
    const index = CAPTURE_STEPS.findIndex((step) => step.face === face)
    let stickers = [...photos[index]]
    for (let i = 0; i < CAPTURE_STEPS[index].quarterTurns; i++) stickers = rotateClockwise(stickers)
    return stickers
  })
}
