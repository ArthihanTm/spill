import { edge } from '../../character/parts/edge'
import './props.css'

export interface CoffeeCupProps {
  /** 1 = full, 0.1 = nearly empty. */
  level: number
  steaming: boolean
}

/** Paper coffee cup on a saucer. Local coordinates: (0, 0) is the centre of the saucer. */
export function CoffeeCup({ level, steaming }: CoffeeCupProps) {
  const l = Math.min(Math.max(level, 0), 1)
  return (
    <g className="coffee">
      <ellipse cx="0" cy="0" rx="60" ry="13" fill="var(--paper)" {...edge} strokeWidth={2.5} />
      <ellipse cx="0" cy="-2" rx="34" ry="6" fill="#D8CDB8" />
      <polygon points="-34,-64 34,-64 26,-6 -26,-6" fill="var(--paper)" {...edge} strokeWidth={2.5} />
      <rect x="-33" y="-52" width="66" height="8" fill="var(--red)" />
      <path d="M34 -54 q22 3 19 22 q-3 15 -24 12" fill="none" stroke="var(--paper)" strokeWidth="7" />
      <ellipse cx="0" cy="-64" rx="33" ry="5" fill="#D8CDB8" />
      <ellipse
        className="coffee__surface"
        cx="0"
        cy={-64 + (1 - l) * 3}
        rx={33 * (0.75 + 0.25 * l)}
        ry={4.5 * (0.6 + 0.4 * l)}
        fill="#3B2416"
      />
      {steaming && (
        <>
          <path
            className="coffee__steam"
            d="M-10 -72 q-6 -9 0 -18 q6 -9 0 -18"
            fill="none"
            stroke="#D9D3C8"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
          <path
            className="coffee__steam coffee__steam--late"
            d="M10 -72 q6 -9 0 -18 q-6 -9 0 -18"
            fill="none"
            stroke="#D9D3C8"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </>
      )}
    </g>
  )
}
