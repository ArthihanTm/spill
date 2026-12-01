import type { Expression, PartSet } from '../types'

/** Inner and outer brow heights per expression (y on the 200x240 grid). */
const SHAPES: Record<Expression, { inner: number; outer: number }> = {
  neutral: { inner: 80, outer: 80 },
  nervous: { inner: 74, outer: 81 },
  angry: { inner: 84, outer: 76 },
  caught: { inner: 72, outer: 74 },
}

export const brows: PartSet = {
  default: ({ expression }) => {
    const { inner, outer } = SHAPES[expression]
    return (
      <g className="puppet__brows" stroke="var(--hair)" strokeWidth={4} strokeLinecap="round">
        <line x1={70} y1={outer} x2={92} y2={inner} />
        <line x1={108} y1={inner} x2={130} y2={outer} />
      </g>
    )
  },
}
