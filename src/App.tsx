import { useEffect, useRef, useState, type FormEvent } from 'react'
import { demoSuspects } from './demo/demoSuspects'
import { fakeStream } from './demo/fakeStream'
import { useStreamedText } from './dialog/useStreamedText'
import { DialogBox } from './dialog/DialogBox'
import { InterrogationScene } from './scene/InterrogationScene'
import { useAmbient } from './scene/ambient'
import { tableTime } from './scene/tableTime'
import { toPuppetState } from './character/puppetState'
import { useBlink } from './character/useBlink'
import type { Expression } from './character/types'
import './app.css'

const SHOCK_MS = 450

export interface AppProps {
  /** Where answers come from. Demo: fake word-by-word stream; later: WebLLM. */
  makeStream?: (text: string) => AsyncIterable<string>
}

function App({ makeStream = (t) => fakeStream(t) }: AppProps) {
  const [activeId, setActiveId] = useState(demoSuspects[0].id)
  const [asked, setAsked] = useState<Record<string, number>>({})
  const [expressions, setExpressions] = useState<Record<string, Expression>>({})
  const [stream, setStream] = useState<AsyncIterable<string> | null>(null)
  const [shocked, setShocked] = useState(false)
  const [question, setQuestion] = useState('')
  const shockTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const { ambient, setAmbient } = useAmbient()
  const { text, phase } = useStreamedText(stream)
  const blinking = useBlink(true)

  const suspect = demoSuspects.find((s) => s.id === activeId)!
  const questionsAsked = asked[activeId] ?? 0

  useEffect(() => () => clearTimeout(shockTimer.current), [])

  const switchTo = (id: string) => {
    if (id === activeId) return
    clearTimeout(shockTimer.current)
    setShocked(false)
    setStream(null)
    setActiveId(id)
  }

  const ask = (e: FormEvent) => {
    e.preventDefault()
    if (!question.trim()) return
    clearTimeout(shockTimer.current)
    setShocked(false)
    setStream(makeStream(suspect.answers[questionsAsked % suspect.answers.length]))
    setAsked((a) => ({ ...a, [activeId]: questionsAsked + 1 }))
    setQuestion('')
  }

  const showEvidence = () => {
    clearTimeout(shockTimer.current)
    setStream(null)
    setShocked(true)
    const target = suspect
    shockTimer.current = setTimeout(() => {
      setShocked(false)
      setExpressions((x) => ({ ...x, [target.id]: 'caught' }))
      setStream(makeStream(target.reaction))
    }, SHOCK_MS)
  }

  return (
    <main className="app">
      <div className="app__tabs" role="tablist" aria-label="Suspects">
        {demoSuspects.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={s.id === activeId}
            className="app__tab"
            onClick={() => switchTo(s.id)}
          >
            {s.name}
          </button>
        ))}
        <span className="app__tab app__tab--evidence">Evidence 2</span>
      </div>

      <InterrogationScene
        look={suspect.look}
        expression={expressions[activeId] ?? 'neutral'}
        state={toPuppetState(phase, shocked)}
        blinking={blinking}
        table={tableTime(questionsAsked)}
      />

      <DialogBox speaker={suspect.name} text={text} streaming={phase === 'thinking' || phase === 'talking'} />

      <form className="app__ask" onSubmit={ask}>
        <input
          className="app__input"
          aria-label="Question"
          placeholder={`Ask ${suspect.name} something...`}
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
        />
        <button type="submit" className="app__button">
          Ask
        </button>
        <button type="button" className="app__button app__button--red" onClick={showEvidence}>
          Show evidence
        </button>
      </form>

      <label className="app__ambient">
        <input type="checkbox" checked={ambient} onChange={(e) => setAmbient(e.target.checked)} />
        Ambient effects
      </label>
    </main>
  )
}

export default App
