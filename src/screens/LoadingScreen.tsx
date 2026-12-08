import './loading.css'

export interface LoadingScreenProps {
  caseTitle: string
  /** 0 to 1 while loading. */
  progress: number
  detail: string
  /** Set when the AI cannot run here; the player can still try the demo. */
  problem?: string
  onDemo(): void
}

const FILES = 8

/** "Pulling the case files…": the model download shown as a growing stack of case files (issue #15). */
export function LoadingScreen({ caseTitle, progress, detail, problem, onDemo }: LoadingScreenProps) {
  const percent = Math.round(Math.min(Math.max(progress, 0), 1) * 100)
  const filed = Math.round((percent / 100) * FILES)

  return (
    <main className="loading">
      <h1 className="loading__title">Spill</h1>
      <p className="loading__case">{caseTitle}</p>

      {problem ? (
        <div className="loading__problem" role="alert">
          <p>{problem}</p>
          <button type="button" className="loading__demo" onClick={onDemo}>
            Play the demo without AI
          </button>
        </div>
      ) : (
        <>
          <div className="loading__stack" aria-hidden="true">
            {Array.from({ length: FILES }, (_, i) => (
              <span key={i} className={i < filed ? 'loading__file loading__file--in' : 'loading__file'} />
            ))}
          </div>
          <p className="loading__label">Pulling the case files…</p>
          <div
            className="loading__bar"
            role="progressbar"
            aria-label="Loading the AI"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
          >
            <span style={{ transform: `scaleX(${percent / 100})` }} />
          </div>
          <p className="loading__detail">{detail}</p>
          <p className="loading__hint">The first visit downloads the AI once (0.7 to 3 GB). After that it starts quickly.</p>
        </>
      )}
    </main>
  )
}
