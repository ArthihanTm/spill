import type { CSSProperties } from 'react'
import type { CharacterLook, Expression, PartKind, PuppetState } from './types'
import { resolvePart } from './parts'
import './puppet.css'

export interface PuppetProps {
  look: CharacterLook
  expression: Expression
  state: PuppetState
  blinking: boolean
  /** Placement when nested inside another svg (the scene). */
  x?: number
  y?: number
  width?: number
  height?: number
}

/** A paper puppet assembled from the parts kit. */
export function Puppet({ look, expression, state, blinking, x, y, width, height }: PuppetProps) {
  // Parts are plain render functions without hooks, so they are called, not mounted.
  const parts = { expression, blinking }
  const draw = (kind: PartKind, id: string) => resolvePart(kind, id)(parts)
  const style = {
    '--skin': look.colors.skin,
    '--hair': look.colors.hair,
    '--clothes': look.colors.clothes,
    '--accent': look.colors.accent,
  } as CSSProperties

  return (
    <svg
      className="puppet"
      viewBox="0 0 200 240"
      x={x}
      y={y}
      width={width}
      height={height}
      data-state={state}
      data-expression={expression}
      style={style}
      aria-hidden="true"
    >
      <g className="puppet__figure">
        {draw('body', look.body)}
        <rect x="66" y="128" width="68" height="18" fill="#3B1F1F" />
        {draw('head', look.head)}
        {draw('hair', look.hair)}
        {draw('eyes', look.eyes)}
        {draw('brows', 'default')}
        {look.accessories.map((id) => (
          <g key={id}>{draw('accessory', id)}</g>
        ))}
        <g className="puppet__jaw">{draw('jaw', look.jaw)}</g>
        <path className="puppet__sweat" d="M154 84 Q148 96 154 99 Q160 96 154 84Z" fill="#7FB3D0" />
      </g>
      <g className="puppet__bang">
        <circle cx="174" cy="50" r="16" fill="#FFF8EC" />
        <text x="174" y="57" textAnchor="middle" fontSize="20" fill="#8E2A1E" fontFamily="sans-serif">
          !
        </text>
      </g>
    </svg>
  )
}
