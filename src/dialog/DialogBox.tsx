import { useLayoutEffect, useRef } from 'react'
import './dialog.css'

export interface DialogBoxProps {
  speaker: string
  text: string
  streaming: boolean
}

/** Noir dialog box: speaker in capitals, typewriter text, newest line always in view. */
export function DialogBox({ speaker, text, streaming }: DialogBoxProps) {
  const textRef = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const el = textRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [text])

  return (
    <section className="dialog">
      <div className="dialog__speaker">{speaker.toUpperCase()}</div>
      <div className="dialog__text" ref={textRef} aria-live="polite" aria-busy={streaming}>
        {text}
        {streaming && (
          <span className="dialog__caret" aria-hidden="true">
            ▌
          </span>
        )}
      </div>
    </section>
  )
}
