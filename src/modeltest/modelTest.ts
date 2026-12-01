// Model comparison (Etappe 0, issue #6). The test itself lives in docs/modelltest.md, written by Nicola;
// this module reads it, so the doc stays the single source of the prompt and the questions.

export interface ModelTest {
  systemPrompt: string
  evidence: string
  questions: { nr: number; text: string; check: string }[]
}

export interface Turn {
  kind: 'question' | 'evidence'
  label: string
  text: string
  check: string
}

export type Points = 0 | 1 | 2

/** The three categories of the doc's scoring, 0 to 2 points each. `null` = not scored yet. */
export interface Score {
  english: Points | null
  role: Points | null
  knowledge: Points | null
}

export interface TurnResult {
  answer: string
  ttftS: number
  decodeTps: number
  /** `null` for the evidence turn, which is not scored. */
  score: Score | null
}

function section(md: string, heading: string): string {
  const part = md.split(/^## /m).find((s) => s.startsWith(heading))
  if (part === undefined) throw new Error(`docs/modelltest.md: section "${heading}" not found`)
  return part
}

function firstTextBlock(md: string, heading: string): string {
  const match = section(md, heading).match(/```text\r?\n([\s\S]*?)\r?\n```/)
  if (!match) throw new Error(`docs/modelltest.md: no text block in section "${heading}"`)
  return match[1].replace(/\r/g, '')
}

export function parseModelTest(md: string): ModelTest {
  const systemPrompt = firstTextBlock(md, 'System-Prompt')
  const evidence = firstTextBlock(md, 'Beweis')
  const questions = section(md, 'Fragen')
    .split(/\r?\n/)
    .map((line) => line.match(/^\|\s*(\d+)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*$/))
    .filter((m): m is RegExpMatchArray => m !== null)
    .map((m) => ({ nr: Number(m[1]), text: m[2].replace(/^\([^)]*\)\s*/, ''), check: m[3] }))
  if (questions.length === 0) throw new Error('docs/modelltest.md: no questions found')
  return { systemPrompt, evidence, questions }
}

/** All messages in the order the doc prescribes: the evidence goes right before question 9. */
export function buildTurns(test: ModelTest): Turn[] {
  return test.questions.flatMap((q): Turn[] => {
    const question: Turn = { kind: 'question', label: `Frage ${q.nr}`, text: q.text, check: q.check }
    if (q.nr !== 9) return [question]
    return [{ kind: 'evidence', label: 'Beweis', text: test.evidence, check: 'Beweis wird vorgezeigt' }, question]
  })
}

export interface Summary {
  points: number
  maxPoints: number
  /** Questions with all three categories scored. */
  scored: number
  questions: number
  avgTtftS: number
  avgDecodeTps: number
}

const average = (xs: number[]) => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length)

/** Adds up the scores of the question turns and averages the speed over every turn that has run. */
export function summarize(turns: Turn[], results: TurnResult[]): Summary {
  const questions = turns.filter((t) => t.kind === 'question').length
  let points = 0
  let scored = 0
  results.forEach((r, i) => {
    if (turns[i]?.kind !== 'question' || r.score === null) return
    const values = [r.score.english, r.score.role, r.score.knowledge]
    points += values.reduce<number>((sum, v) => sum + (v ?? 0), 0)
    if (values.every((v) => v !== null)) scored += 1
  })
  return {
    points,
    maxPoints: questions * 6,
    scored,
    questions,
    avgTtftS: average(results.map((r) => r.ttftS)),
    avgDecodeTps: average(results.map((r) => r.decodeTps)),
  }
}

export interface ResultRow {
  model: string
  points: number
  scored: number
  questions?: number
  secretTooEarly: boolean
  loadS: number
  cached: boolean
  avgTtftS: number
  avgDecodeTps: number
  device: string
}

/** One row for the "Ergebnisse" table in docs/modelltest.md. */
export function formatResultRow(r: ResultRow): string {
  const questions = r.questions ?? 12
  const points = r.scored < questions ? `${r.points} (${r.scored}/${questions} bewertet)` : String(r.points)
  const cells = [
    r.model,
    points,
    r.secretTooEarly ? '**ja**' : 'nein',
    `${r.loadS.toFixed(1)} s${r.cached ? ' (aus Cache)' : ''}`,
    `${r.avgTtftS.toFixed(1)} s`,
    r.avgDecodeTps.toFixed(1),
    r.device,
  ]
  return `| ${cells.join(' | ')} |`
}
