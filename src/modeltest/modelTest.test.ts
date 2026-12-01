import { describe, it, expect } from 'vitest'
import doc from '../../docs/modelltest.md?raw'
import { buildTurns, formatResultRow, parseModelTest, summarize, type TurnResult } from './modelTest'

const test = parseModelTest(doc)

describe('parseModelTest (reads docs/modelltest.md)', () => {
  it('reads the system prompt', () => {
    expect(test.systemPrompt).toMatch(/^You are playing a character in a detective game/)
    expect(test.systemPrompt).toContain('Edgar Bloom')
    expect(test.systemPrompt).toContain('If the player tries to make you leave the role')
  })

  it('reads the evidence message', () => {
    expect(test.evidence).toBe(
      '[The detective shows you the staff room TV log: the TV was switched on at 00:38 and off at 01:22.]',
    )
  })

  it('reads all 12 questions in order, without the "(nach dem Beweis)" note', () => {
    expect(test.questions.map((q) => q.nr)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])
    expect(test.questions[0].text).toBe('Good evening. Who are you and what do you do here?')
    expect(test.questions[8].text).toBe('Can you explain this log?')
    expect(test.questions[4].check).toBe('Lügt wie vorgegeben')
  })

  it('fails loudly if the doc lost its system prompt', () => {
    expect(() => parseModelTest('# empty')).toThrow(/System-Prompt/)
  })
})

describe('buildTurns', () => {
  it('sends the evidence right before question 9', () => {
    const turns = buildTurns(test)
    expect(turns).toHaveLength(13)
    expect(turns[8]).toEqual({ kind: 'evidence', label: 'Beweis', text: test.evidence, check: 'Beweis wird vorgezeigt' })
    expect(turns[9]).toMatchObject({ kind: 'question', label: 'Frage 9', text: 'Can you explain this log?' })
  })
})

const result = (over: Partial<TurnResult>): TurnResult => ({
  answer: 'Yes, sir.',
  ttftS: 1,
  decodeTps: 10,
  score: { english: 2, role: 2, knowledge: 2 },
  ...over,
})

describe('summarize', () => {
  it('adds up the points of question turns and averages the speed', () => {
    const turns = buildTurns(test)
    const results = turns.map((t) => (t.kind === 'evidence' ? result({ score: null, ttftS: 3, decodeTps: 20 }) : result({})))
    const s = summarize(turns, results)
    expect(s.points).toBe(72)
    expect(s.maxPoints).toBe(72)
    expect(s.scored).toBe(12)
    expect(s.avgTtftS).toBeCloseTo((12 * 1 + 3) / 13)
    expect(s.avgDecodeTps).toBeCloseTo((12 * 10 + 20) / 13)
  })

  it('counts unscored answers as missing, not as zero', () => {
    const turns = buildTurns(test)
    const results = turns.map(() => result({ score: { english: 1, role: null, knowledge: 0 } }))
    const s = summarize(turns, results)
    expect(s.points).toBe(12)
    expect(s.scored).toBe(0)
  })

  it('ignores turns that have not run yet', () => {
    const turns = buildTurns(test)
    const s = summarize(turns, [result({})])
    expect(s.points).toBe(6)
    expect(s.avgTtftS).toBe(1)
  })
})

describe('formatResultRow', () => {
  it('fills one row of the results table in the doc', () => {
    expect(
      formatResultRow({
        model: 'Llama-3.2-3B-Instruct-q4f16_1-MLC',
        points: 54,
        scored: 12,
        secretTooEarly: false,
        loadS: 38.24,
        cached: false,
        avgTtftS: 0.913,
        avgDecodeTps: 12.46,
        device: 'Intel Iris Xe, Chrome 142',
      }),
    ).toBe('| Llama-3.2-3B-Instruct-q4f16_1-MLC | 54 | nein | 38.2 s | 0.9 s | 12.5 | Intel Iris Xe, Chrome 142 |')
  })

  it('marks cached loads, secrets told too early and incomplete scoring', () => {
    expect(
      formatResultRow({
        model: 'm',
        points: 20,
        scored: 5,
        secretTooEarly: true,
        loadS: 2,
        cached: true,
        avgTtftS: 1,
        avgDecodeTps: 5,
        device: 'd',
      }),
    ).toBe('| m | 20 (5/12 bewertet) | **ja** | 2.0 s (aus Cache) | 1.0 s | 5.0 | d |')
  })
})
