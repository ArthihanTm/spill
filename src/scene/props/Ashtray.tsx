import { edge } from '../../character/parts/edge'
import './props.css'

export interface AshtrayProps {
  butts: number
  /** 1 = fresh cigarette, towards 0 = burnt down. */
  cigaretteLeft: number
}

/** Butt positions inside the bowl: x, y, rotation. Cycled when there are more butts. */
const BUTT_SLOTS = [
  [-26, 0, -20],
  [8, 4, 24],
  [20, -1, -34],
  [-8, 6, 10],
  [-36, 6, 30],
  [28, 6, -12],
  [-2, -2, -40],
  [-18, 8, 40],
] as const

const PAPER_FULL = 40
const FILTER_X = 80

/**
 * Amber glass ashtray with rim, three rests, grey ash, butts and a burning cigarette.
 * Local coordinates: (0, 0) is the centre of the rim.
 */
export function Ashtray({ butts, cigaretteLeft }: AshtrayProps) {
  const left = Math.min(Math.max(cigaretteLeft, 0), 1)
  const paperWidth = PAPER_FULL * left
  const paperX = FILTER_X - paperWidth
  const count = Math.max(0, Math.floor(butts))

  return (
    <g className="ashtray">
      <ellipse cx="8" cy="40" rx="82" ry="14" fill="#2E241D" />
      <path d="M-70 0 L-58 28 Q0 50 58 28 L70 0 Z" fill="#B87430" {...edge} />
      <path d="M-50 8 L-43 31" stroke="#E2AE63" strokeWidth="5" strokeLinecap="round" />
      <path d="M42 10 L38 32" stroke="#D99A45" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="0" cy="0" rx="70" ry="18" fill="#D99A45" {...edge} />
      <path d="M-58 -6 Q0 -22 58 -6" fill="none" stroke="#EDC07A" strokeWidth="3" strokeLinecap="round" />
      <rect className="ashtray__rest" x="-6" y="-20" width="12" height="6" rx="3" fill="#8A5A22" />
      <rect className="ashtray__rest" x="-71" y="-5" width="7" height="10" rx="3" fill="#8A5A22" />
      <rect className="ashtray__rest" x="63" y="-6" width="7" height="10" rx="3" fill="#8A5A22" />
      <ellipse cx="0" cy="2" rx="53" ry="11.5" fill="#6E675E" />
      <ellipse cx="0" cy="5" rx="45" ry="7.5" fill="#9A948A" />
      <path d="M-32 6 Q-22 -1 -10 5 Q0 0 12 6 Z" fill="#B5AFA4" />
      <circle cx="22" cy="7" r="2" fill="#C9C3B8" />
      <circle cx="-24" cy="9" r="1.6" fill="#C9C3B8" />
      <circle cx="6" cy="10" r="1.4" fill="#4A4540" />

      {Array.from({ length: count }, (_, i) => {
        const [x, y, rot] = BUTT_SLOTS[i % BUTT_SLOTS.length]
        const bent = i % 2 === 1
        return (
          <g key={i} className="ashtray__butt" transform={`translate(${x} ${y}) rotate(${rot})`}>
            <rect x="0" y="-3" width="10" height="6" fill="#C08A4A" />
            {i === 0 && <rect x="4" y="-3" width="2" height="6" fill="#B3261E" />}
            {bent ? (
              <g transform="rotate(-34 10 0)">
                <rect x="10" y="-3" width="7" height="6" fill="#EDE6D6" />
                <rect x="16" y="-3" width="2" height="6" fill="#4A4540" />
              </g>
            ) : (
              <>
                <rect x="10" y="-3" width="8" height="6" fill="#EDE6D6" />
                <rect x="17" y="-3" width="2" height="6" fill="#4A4540" />
              </>
            )}
          </g>
        )
      })}

      <g className="cigarette" transform="rotate(-8 66 -1)">
        <rect className="cigarette__tip" x={paperX - 10} y="-5" width="3" height="7" fill="#C2452D" />
        <rect x={paperX - 7} y="-5" width="7" height="7" fill="#8D877D" />
        <rect className="cigarette__paper" x={paperX} y="-5" width={paperWidth} height="7" fill="#F2ECE0" />
        <rect x={FILTER_X} y="-5" width="17" height="7" fill="#C08A4A" />
      </g>
      <path
        className="smoke"
        d={`M${paperX - 8} -10 q-7 -10 0 -20 q7 -10 0 -20`}
        fill="none"
        stroke="#B9B3A8"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        className="smoke smoke--late"
        d={`M${paperX - 8} -10 q7 -10 0 -20 q-7 -10 0 -20`}
        fill="none"
        stroke="#B9B3A8"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </g>
  )
}
