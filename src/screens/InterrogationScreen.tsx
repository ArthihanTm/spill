import { useState, type FormEvent } from 'react'
import { DialogBox } from '../dialog/DialogBox'
import { InterrogationScene } from '../scene/InterrogationScene'
import { useAmbient } from '../scene/ambient'
import { tableTime } from '../scene/tableTime'
import { toPuppetState } from '../character/puppetState'
import { useBlink } from '../character/useBlink'
import { expressionFor, lookFor } from '../game/appearance'
import { useInterrogation } from '../game/useInterrogation'
import type { Case } from '../game/types'
import type { ChatEngine } from '../llm/engine'
import { paperCast } from '../paper/cast'
import { PaperStage } from '../paper/PaperStage'
import '../app.css'

export interface InterrogationScreenProps {
  caseData: Case
  engine: ChatEngine
}

/** The interrogation room with the real case: suspects as tabs, the puppet on stage, the dialog box. */
export function InterrogationScreen({ caseData, engine }: InterrogationScreenProps) {
  const interrogation = useInterrogation(caseData, engine)
  const { activeId, game, answer } = interrogation
  const [question, setQuestion] = useState('')
  const { ambient, setAmbient } = useAmbient()
  const blinking = useBlink(true)
  const suspect = caseData.characters.find((c) => c.id === activeId)!
  const expression = expressionFor(suspect, game.characterStates[activeId])
  const puppetState = toPuppetState(answer.phase, false)
  const table = tableTime(interrogation.questionsAsked(activeId))

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!question.trim()) return
    interrogation.ask(question)
    setQuestion('')
  }

  return (
    <main className="app">
      <div className="app__tabs" role="tablist" aria-label="Suspects">
        {caseData.characters.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={c.id === activeId}
            className="app__tab"
            onClick={() => interrogation.switchTo(c.id)}
          >
            {c.name}
          </button>
        ))}
      </div>

      {paperCast[activeId] ? (
        <PaperStage
          art={paperCast[activeId]}
          expression={expression}
          state={puppetState}
          table={table}
        />
      ) : (
        <InterrogationScene
          look={lookFor(caseData, activeId)}
          expression={expression}
          state={puppetState}
          blinking={blinking}
          table={table}
        />
      )}

      <p className="app__role">
        {suspect.role}, {suspect.age}. {suspect.description}
      </p>

      <DialogBox
        speaker={suspect.name}
        text={answer.error && !answer.text ? '(The suspect stares at you in silence.)' : answer.text}
        streaming={answer.phase === 'thinking' || answer.phase === 'talking'}
      />

      <form className="app__ask" onSubmit={submit}>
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
      </form>

      <label className="app__ambient">
        <input type="checkbox" checked={ambient} onChange={(e) => setAmbient(e.target.checked)} />
        Ambient effects
      </label>
    </main>
  )
}
