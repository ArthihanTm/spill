import type { CSSProperties } from 'react'
import type { Expression, PuppetState } from '../character/types'
import type { PaperCharacter } from './cast'
import '../character/puppet.css'

export interface PaperPuppetProps {
  art: PaperCharacter
  expression: Expression
  state: PuppetState
  x?: number
  y?: number
  width?: number
  height?: number
}

/** A puppet made of paper pictures: the same states and animations as the drawn puppet. */
export function PaperPuppet({ art, expression, state, x, y, width, height }: PaperPuppetProps) {
  const { width: w, height: h } = art
  const style = { '--jaw-turn': `${art.jawTurn}deg` } as CSSProperties
  // The jaw turns around the brass pin, given in the puppet's own picture coordinates.
  const pin = art.pins[expression]
  const jawStyle: CSSProperties = { transformBox: 'view-box', transformOrigin: `${pin.x}px ${pin.y}px` }
  return (
    <svg
      className="puppet puppet--paper"
      viewBox={`0 0 ${w} ${h}`}
      x={x}
      y={y}
      width={width}
      height={height}
      data-state={state}
      data-expression={expression}
      style={style}
      overflow="visible"
      aria-hidden="true"
    >
      <g className="puppet__figure">
        <image href={art.mouth} width={w} height={h} />
        <image href={art.heads[expression]} width={w} height={h} />
        <g className="puppet__jaw" style={jawStyle}>
          <image href={art.jaws[expression]} width={w} height={h} />
        </g>
      </g>
      <g className="puppet__bang">
        <circle cx={w - 40} cy={70} r={30} fill="#FFF8EC" />
        <text x={w - 40} y={84} textAnchor="middle" fontSize="40" fill="#8E2A1E" fontFamily="sans-serif">
          !
        </text>
      </g>
    </svg>
  )
}
