import type { ReactNode } from 'react'

/** Share of the stage's width covered by the grid. Matches `.grid-frame` in capture.css. */
export const FRAME_SHARE = 0.8

export function GridFrame({ size, children }: { size: number; children?: ReactNode }) {
  return (
    <div className="grid-frame">
      {children}
      <div className="grid-cells" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
        {Array.from({ length: size * size }, (_, i) => (
          <span key={i} />
        ))}
      </div>
    </div>
  )
}
