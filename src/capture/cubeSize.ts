export const CUBE_SIZES = [2, 3] as const
export type CubeSize = (typeof CUBE_SIZES)[number]

const STORAGE_KEY = 'rubik-size'

export function loadCubeSize(): CubeSize {
  const saved = localStorage.getItem(STORAGE_KEY)
  return CUBE_SIZES.find((size) => String(size) === saved) ?? 2
}

export const saveCubeSize = (size: CubeSize) => localStorage.setItem(STORAGE_KEY, String(size))
