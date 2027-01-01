import { useText } from '../i18n/language'
import { CUBE_SIZES, type CubeSize } from './cubeSize'
import './sizePicker.css'

type Props = { size: CubeSize; onChange: (size: CubeSize) => void }

export function SizePicker({ size, onChange }: Props) {
  const text = useText()
  return (
    <div className="size-picker" role="group" aria-label={text.cubeSize}>
      {CUBE_SIZES.map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={option === size}
          onClick={() => option !== size && onChange(option)}
        >
          {option}×{option}
        </button>
      ))}
    </div>
  )
}
