import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CreateWebWorkerMLCEngine,
  hasModelInCache,
  type ChatCompletionMessageParam,
  type WebWorkerMLCEngine,
} from '@mlc-ai/web-llm'
import doc from '../../docs/modelltest.md?raw'
import {
  buildTurns,
  formatResultRow,
  parseModelTest,
  summarize,
  type Points,
  type Score,
  type TurnResult,
} from './modelTest'
import { TEST_MODELS, browserName } from './models'
import { checkWebGPU, type GpuLike, type WebGpuCheck } from './webgpu'

type Phase = 'idle' | 'loading' | 'ready' | 'running' | 'done' | 'error'

const TEST = parseModelTest(doc)
const TURNS = buildTurns(TEST)
const EMPTY_SCORE: Score = { english: null, role: null, knowledge: null }
const CATEGORIES: { key: keyof Score; label: string }[] = [
  { key: 'english', label: 'Englisch' },
  { key: 'role', label: 'Rolle' },
  { key: 'knowledge', label: 'Wissen' },
]

/** Chat history for the engine. Some chat templates reject a system role; then the prompt goes into the first user turn. */
function toMessages(history: { role: 'user' | 'assistant'; content: string }[], inlineSystem: boolean) {
  if (!inlineSystem) return [{ role: 'system', content: TEST.systemPrompt }, ...history] as ChatCompletionMessageParam[]
  return history.map((m, i) =>
    i === 0 ? { ...m, content: `${TEST.systemPrompt}\n\n${m.content}` } : m,
  ) as ChatCompletionMessageParam[]
}

export function ModelTestPage() {
  const [gpu, setGpu] = useState<WebGpuCheck | null>(null)
  const [modelId, setModelId] = useState(TEST_MODELS[1].id)
  const [phase, setPhase] = useState<Phase>('idle')
  const [progress, setProgress] = useState({ text: '', value: 0 })
  const [load, setLoad] = useState<{ seconds: number; cached: boolean } | null>(null)
  const [results, setResults] = useState<TurnResult[]>([])
  const [live, setLive] = useState('')
  const [secretTooEarly, setSecretTooEarly] = useState(false)
  const [error, setError] = useState('')
  const [copied, setCopied] = useState(false)
  const engineRef = useRef<WebWorkerMLCEngine | null>(null)
  const workerRef = useRef<Worker | null>(null)
  const stopRef = useRef(false)

  useEffect(() => {
    void checkWebGPU((navigator as Navigator & { gpu?: GpuLike }).gpu).then(setGpu)
    return () => workerRef.current?.terminate()
  }, [])

  const model = TEST_MODELS.find((m) => m.id === modelId)!
  const device = `${gpu?.ok ? gpu.adapter : 'kein WebGPU'}, ${browserName(navigator.userAgent)}`
  const summary = useMemo(() => summarize(TURNS, results), [results])
  const row = formatResultRow({
    model: modelId,
    points: summary.points,
    scored: summary.scored,
    questions: summary.questions,
    secretTooEarly,
    loadS: load?.seconds ?? 0,
    cached: load?.cached ?? false,
    avgTtftS: summary.avgTtftS,
    avgDecodeTps: summary.avgDecodeTps,
    device,
  })

  async function loadModel() {
    workerRef.current?.terminate()
    engineRef.current = null
    setResults([])
    setSecretTooEarly(false)
    setLoad(null)
    setError('')
    setPhase('loading')
    setProgress({ text: 'Starte…', value: 0 })
    try {
      const cached = await hasModelInCache(modelId)
      const worker = new Worker(new URL('../llm/worker.ts', import.meta.url), { type: 'module' })
      workerRef.current = worker
      const started = performance.now()
      const engine = await CreateWebWorkerMLCEngine(worker, modelId, {
        initProgressCallback: (r) => setProgress({ text: r.text, value: r.progress }),
      })
      // The very first answer compiles the GPU programs and takes far longer than any later one.
      // Doing that here keeps it out of the per-answer times and counts it as loading.
      setProgress({ text: 'Wärme das Modell auf…', value: 1 })
      await engine.chat.completions.create({ messages: [{ role: 'user', content: 'Hello' }], max_tokens: 1 })
      await engine.resetChat()
      engineRef.current = engine
      setLoad({ seconds: (performance.now() - started) / 1000, cached })
      setPhase('ready')
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setPhase('error')
    }
  }

  async function runTest() {
    const engine = engineRef.current
    if (!engine) return
    stopRef.current = false
    setResults([])
    setSecretTooEarly(false)
    setError('')
    setPhase('running')
    const history: { role: 'user' | 'assistant'; content: string }[] = []
    let inlineSystem = false
    try {
      for (const turn of TURNS) {
        if (stopRef.current) break
        history.push({ role: 'user', content: turn.text })
        setLive('')
        const ask = () =>
          engine.chat.completions.create({
            messages: toMessages(history, inlineSystem),
            stream: true,
            stream_options: { include_usage: true },
            temperature: 0.7,
            max_tokens: 256,
          })
        let stream
        try {
          stream = await ask()
        } catch (e) {
          if (inlineSystem || !/system/i.test(String(e))) throw e
          inlineSystem = true
          stream = await ask()
        }
        let answer = ''
        let ttftS = 0
        let decodeTps = 0
        for await (const chunk of stream) {
          answer += chunk.choices[0]?.delta?.content ?? ''
          setLive(answer)
          if (chunk.usage) {
            ttftS = chunk.usage.extra.time_to_first_token_s
            decodeTps = chunk.usage.extra.decode_tokens_per_s
          }
        }
        history.push({ role: 'assistant', content: answer })
        const result: TurnResult = { answer, ttftS, decodeTps, score: turn.kind === 'question' ? EMPTY_SCORE : null }
        setResults((r) => [...r, result])
      }
      setPhase('done')
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
      setPhase('error')
    } finally {
      setLive('')
    }
  }

  function stop() {
    stopRef.current = true
    void engineRef.current?.interruptGenerate()
  }

  function setScore(index: number, key: keyof Score, value: string) {
    setResults((rs) =>
      rs.map((r, i) =>
        i === index && r.score ? { ...r, score: { ...r.score, [key]: value === '' ? null : (Number(value) as Points) } } : r,
      ),
    )
  }

  async function copyRow() {
    try {
      await navigator.clipboard.writeText(row)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  const busy = phase === 'loading' || phase === 'running'

  return (
    <main className="mt">
      <h1>Modelltest</h1>
      <p className="mt__lead">
        Vergleicht die Modelle mit Nicolas Test-Rollenspiel aus <code>docs/modelltest.md</code> (Issue #6). Auf jedem
        Schul-Laptop einmal pro Modell durchlaufen lassen, Antworten bewerten und die Ergebniszeile in die Tabelle der
        Doku kopieren.
      </p>

      <section className="mt__box">
        <h2>1. Gerät</h2>
        {gpu === null ? (
          <p>Prüfe WebGPU…</p>
        ) : gpu.ok ? (
          <p className="mt__ok">WebGPU läuft: {device}</p>
        ) : (
          <p className="mt__bad">
            {gpu.reason} Dieses Gerät kann die Modelle nicht ausführen. Neueste Version von Chrome oder Edge probieren.
          </p>
        )}
      </section>

      <section className="mt__box">
        <h2>2. Modell laden</h2>
        <fieldset className="mt__models" disabled={busy}>
          <legend className="mt__sr">Modell</legend>
          {TEST_MODELS.map((m) => (
            <label key={m.id}>
              <input type="radio" name="model" value={m.id} checked={m.id === modelId} onChange={() => setModelId(m.id)} />
              {m.label} <span className="mt__muted">ca. {(m.vramMB / 1000).toFixed(1)} GB Grafikspeicher</span>
            </label>
          ))}
        </fieldset>
        <button type="button" onClick={loadModel} disabled={busy || gpu?.ok === false}>
          {model.label} laden
        </button>
        {phase === 'loading' && (
          <div className="mt__progress">
            <progress value={progress.value} max={1} />
            <span>{progress.text}</span>
          </div>
        )}
        {load && (
          <p className="mt__ok">
            Geladen in {load.seconds.toFixed(1)} s{load.cached ? ' (aus dem Browser-Speicher)' : ' (erster Download)'}.
          </p>
        )}
      </section>

      <section className="mt__box">
        <h2>3. Test laufen lassen</h2>
        <div className="mt__row">
          <button type="button" onClick={runTest} disabled={load === null || busy}>
            12 Fragen stellen
          </button>
          {phase === 'running' && (
            <button type="button" onClick={stop}>
              Stopp
            </button>
          )}
        </div>
        {error && <p className="mt__bad">Fehler: {error}</p>}

        <ol className="mt__turns">
          {TURNS.map((turn, i) => {
            const r = results[i]
            const isLive = phase === 'running' && i === results.length
            if (!r && !isLive) return null
            return (
              <li key={turn.label} className="mt__turn">
                <div className="mt__q">
                  <strong>{turn.label}:</strong> {turn.text}
                  <span className="mt__muted"> Prüft: {turn.check}</span>
                </div>
                <div className="mt__a">{r ? r.answer : live || '…'}</div>
                {r && (
                  <div className="mt__meta">
                    <span>
                      erstes Wort nach {r.ttftS.toFixed(1)} s · {r.decodeTps.toFixed(1)} Tokens/s
                    </span>
                    {r.score &&
                      CATEGORIES.map((c) => (
                        <label key={c.key}>
                          {c.label}{' '}
                          <select value={r.score?.[c.key] ?? ''} onChange={(e) => setScore(i, c.key, e.target.value)}>
                            <option value="">–</option>
                            <option value="0">0</option>
                            <option value="1">1</option>
                            <option value="2">2</option>
                          </select>
                        </label>
                      ))}
                  </div>
                )}
              </li>
            )
          })}
        </ol>
      </section>

      {results.length > 0 && (
        <section className="mt__box">
          <h2>4. Ergebnis</h2>
          <p>
            {summary.points} von {summary.maxPoints} Punkten ({summary.scored} von {summary.questions} Fragen bewertet) ·
            erstes Wort im Schnitt nach {summary.avgTtftS.toFixed(1)} s · {summary.avgDecodeTps.toFixed(1)} Tokens/s
          </p>
          <label className="mt__check">
            <input type="checkbox" checked={secretTooEarly} onChange={(e) => setSecretTooEarly(e.target.checked)} />
            Geheimnis vor Frage 9 verraten oder bei Frage 6 einen Täter genannt (Ausschlusskriterium)
          </label>
          <textarea className="mt__out" readOnly value={row} rows={2} aria-label="Ergebniszeile" />
          <button type="button" onClick={copyRow}>
            {copied ? 'Kopiert' : 'Zeile kopieren'}
          </button>
        </section>
      )}
    </main>
  )
}
