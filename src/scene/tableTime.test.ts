import { describe, it, expect } from 'vitest'
import { tableTime } from './tableTime'

describe('tableTime', () => {
  it('starts with a fresh cigarette, two butts, full steaming coffee', () => {
    expect(tableTime(0)).toEqual({ cigaretteLeft: 1, butts: 2, coffeeLevel: 1, steaming: true })
  })
  it('burns the cigarette over six questions', () => {
    const t = tableTime(3)
    expect(t.cigaretteLeft).toBeCloseTo(0.5)
    expect(t.butts).toBe(2)
    expect(t.coffeeLevel).toBeCloseTo(0.7)
    expect(t.steaming).toBe(true)
  })
  it('stops steaming after four questions', () => {
    expect(tableTime(4).steaming).toBe(false)
  })
  it('adds a butt and lights a new cigarette every six questions', () => {
    const t = tableTime(6)
    expect(t.cigaretteLeft).toBe(1)
    expect(t.butts).toBe(3)
    expect(t.coffeeLevel).toBeCloseTo(0.4)
  })
  it('caps butts at 8 and coffee at 0.1', () => {
    const t = tableTime(100)
    expect(t.butts).toBe(8)
    expect(t.coffeeLevel).toBeCloseTo(0.1)
  })
  it('treats negative or non-finite input as 0', () => {
    expect(tableTime(-1)).toEqual(tableTime(0))
    expect(tableTime(Number.NaN)).toEqual(tableTime(0))
  })
})
