import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { loadCase } from '../cases'
import { AmbientProvider } from '../scene/ambient'
import { tableTime } from '../scene/tableTime'
import { stubReducedMotion } from '../test/matchMedia'
import { paperCast } from './cast'
import { PaperPuppet } from './PaperPuppet'
import { PaperStage } from './PaperStage'

const EXPRESSIONS = ['neutral', 'nervous', 'angry', 'caught'] as const

beforeEach(() => {
  localStorage.clear()
  stubReducedMotion(false)
})
afterEach(() => vi.unstubAllGlobals())

describe('paperCast', () => {
  it('has head and jaw pictures for every expression of every Ashford suspect', () => {
    for (const c of loadCase('ashford-emerald').characters) {
      const art = paperCast[c.id]
      expect(art, c.id).toBeDefined()
      for (const e of EXPRESSIONS) {
        expect(art.heads[e], `${c.id} ${e}`).toMatch(/\.webp/)
        expect(art.jaws[e], `${c.id} ${e}`).toMatch(/\.webp/)
      }
      expect(art.mouth).toMatch(/\.webp/)
      expect(art.width).toBeGreaterThan(0)
      expect(art.height).toBeGreaterThan(0)
    }
  })
})

const inSvg = (node: ReactNode) => render(<svg>{node}</svg>).container

describe('PaperPuppet', () => {
  it('stacks mouth, head and jaw pictures of the current expression', () => {
    const c = inSvg(<PaperPuppet art={paperCast.victor} expression="nervous" state="idle" />)
    const images = [...c.querySelectorAll('image')].map((i) => i.getAttribute('href'))
    expect(images).toEqual([paperCast.victor.mouth, paperCast.victor.heads.nervous, paperCast.victor.jaws.nervous])
    expect(c.querySelector('.puppet__jaw image')).toHaveAttribute('href', paperCast.victor.jaws.nervous)
  })

  it('exposes state and expression for the animations and sets how far the jaw drops', () => {
    const c = inSvg(<PaperPuppet art={paperCast.clara} expression="caught" state="talking" />)
    const svg = c.querySelector('svg.puppet')!
    expect(svg).toHaveAttribute('data-state', 'talking')
    expect(svg).toHaveAttribute('data-expression', 'caught')
    expect(svg).toHaveAttribute('viewBox', `0 0 ${paperCast.clara.width} ${paperCast.clara.height}`)
    expect((svg as SVGElement).style.getPropertyValue('--jaw-drop')).toBe(`${paperCast.clara.jawDrop}px`)
    expect(c.querySelector('.puppet__bang')).not.toBeNull()
  })
})

const stage = (steaming: boolean, ambientOff = false) => {
  if (ambientOff) localStorage.setItem('spill.ambient', 'false')
  const table = { ...tableTime(0), steaming }
  return render(
    <AmbientProvider>
      <PaperStage art={paperCast.daniel} expression="neutral" state="idle" table={table} />
    </AmbientProvider>,
  ).container
}

describe('PaperStage', () => {
  it('puts the puppet between the room and the table in front', () => {
    const c = stage(true)
    const order = [...c.querySelectorAll('.scene__back, svg.puppet, .scene__front')].map((e) =>
      e.classList.contains('puppet') ? 'puppet' : e.getAttribute('class'),
    )
    expect(order).toEqual(['scene__back', 'puppet', 'scene__front'])
  })

  it('lets the coffee steam only while it is hot', () => {
    expect(stage(true).querySelectorAll('.coffee__steam')).toHaveLength(2)
    expect(stage(false).querySelectorAll('.coffee__steam')).toHaveLength(0)
  })

  it('marks the stage when ambient effects are off', () => {
    expect(stage(true, true).querySelector('.scene')).toHaveClass('no-ambient')
  })
})
