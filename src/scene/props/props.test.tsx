import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import type { ReactNode } from 'react'
import { Ashtray } from './Ashtray'
import { CoffeeCup } from './CoffeeCup'

const inSvg = (node: ReactNode) => render(<svg>{node}</svg>).container

describe('Ashtray', () => {
  it('holds as many butts as the table time says', () => {
    const c = inSvg(<Ashtray butts={3} cigaretteLeft={1} />)
    expect(c.querySelectorAll('.ashtray__butt')).toHaveLength(3)
  })

  it('burns the cigarette paper down with cigaretteLeft', () => {
    const full = inSvg(<Ashtray butts={2} cigaretteLeft={1} />).querySelector('.cigarette__paper')!
    const half = inSvg(<Ashtray butts={2} cigaretteLeft={0.5} />).querySelector('.cigarette__paper')!
    expect(Number(half.getAttribute('width'))).toBeCloseTo(Number(full.getAttribute('width')) / 2)
  })

  it('always has three rests and one glowing tip', () => {
    const c = inSvg(<Ashtray butts={0} cigaretteLeft={0.2} />)
    expect(c.querySelectorAll('.ashtray__rest')).toHaveLength(3)
    expect(c.querySelectorAll('.cigarette__tip')).toHaveLength(1)
  })

  it('has the root class used by the scene', () => {
    expect(inSvg(<Ashtray butts={2} cigaretteLeft={1} />).querySelector('g.ashtray')).not.toBeNull()
  })
})

describe('CoffeeCup', () => {
  it('steams only while steaming', () => {
    expect(inSvg(<CoffeeCup level={1} steaming={false} />).querySelectorAll('.coffee__steam')).toHaveLength(0)
    expect(inSvg(<CoffeeCup level={1} steaming />).querySelectorAll('.coffee__steam')).toHaveLength(2)
  })

  it('lowers the coffee surface as the level drops', () => {
    const full = inSvg(<CoffeeCup level={1} steaming />).querySelector('.coffee__surface')!
    const low = inSvg(<CoffeeCup level={0.4} steaming />).querySelector('.coffee__surface')!
    expect(Number(low.getAttribute('cy'))).toBeGreaterThan(Number(full.getAttribute('cy')))
  })

  it('has the root class used by the scene', () => {
    expect(inSvg(<CoffeeCup level={1} steaming />).querySelector('g.coffee')).not.toBeNull()
  })
})
