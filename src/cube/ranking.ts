/** Numbers the orders of n pieces from 0 to n! - 1. The sorted order is 0. */
export function rankPermutation(pieces: readonly number[]): number {
  let rank = 0
  for (let i = 0; i < pieces.length; i++) {
    let smaller = 0
    for (let j = i + 1; j < pieces.length; j++) if (pieces[j] < pieces[i]) smaller++
    rank = rank * (pieces.length - i) + smaller
  }
  return rank
}

export function unrankPermutation(rank: number, count: number): number[] {
  const digits: number[] = []
  for (let base = 1; base <= count; base++) {
    digits.unshift(rank % base)
    rank = Math.floor(rank / base)
  }
  const left = Array.from({ length: count }, (_, i) => i)
  return digits.map((digit) => left.splice(digit, 1)[0])
}

/** Numbers the twists or flips of all pieces. The last one is left out: it follows from the rest. */
export const rankOrientations = (orientations: readonly number[], base: number): number =>
  orientations.slice(0, -1).reduce((rank, orientation) => rank * base + orientation, 0)

export function unrankOrientations(rank: number, count: number, base: number): number[] {
  const orientations: number[] = []
  let sum = 0
  for (let i = 1; i < count; i++) {
    orientations.unshift(rank % base)
    sum += rank % base
    rank = Math.floor(rank / base)
  }
  return [...orientations, (base - (sum % base)) % base]
}
