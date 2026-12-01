import type { Part, PartProps, PartSet } from '../types'

const INK = '#2E2A28'
const POSITIONS = [82, 118] as const
const Y = 94

/** Draws both eyes; size grows for surprise, narrows for anger. */
function makeEyes(r: number): Part {
  return function Eyes({ expression, blinking }: PartProps) {
    return (
      <g className="puppet__eyes">
        {POSITIONS.map((x) => {
          if (blinking) {
            return <line key={x} x1={x - r} y1={Y} x2={x + r} y2={Y} stroke={INK} strokeWidth={3} strokeLinecap="round" />
          }
          if (expression === 'caught') {
            return (
              <g key={x}>
                <circle cx={x} cy={Y} r={r + 3} fill="#FFF8EC" />
                <circle cx={x} cy={Y} r={r - 2} fill={INK} />
              </g>
            )
          }
          if (expression === 'angry') {
            return <path key={x} d={`M${x - r} ${Y - 1} h${2 * r} a${r} ${r} 0 0 1 ${-2 * r} 0Z`} fill={INK} />
          }
          const size = expression === 'nervous' ? r - 1.5 : r
          return <circle key={x} cx={x} cy={Y} r={size} fill={INK} />
        })}
      </g>
    )
  }
}

export const eyes: PartSet = {
  default: makeEyes(5),
  round: makeEyes(6.5),
}
