import { useEffect, useState } from 'react'
import { loadCase } from './cases'
import { pickModel, type ChatEngine } from './llm/engine'
import { loadModel, type Progress } from './llm/loadModel'
import { checkWebGPU, type GpuLike, type WebGpuCheck } from './modeltest/webgpu'
import { InterrogationScreen } from './screens/InterrogationScreen'
import { LoadingScreen } from './screens/LoadingScreen'

const CASE_ID = 'ashford-emerald'

export interface AppProps {
  /** WebLLM model id, or "fake" for the demo without AI. Default: ?model= from the address. */
  modelId?: string
  checkGpu?: () => Promise<WebGpuCheck>
  loadEngine?: (modelId: string, onProgress: Progress) => Promise<ChatEngine>
}

const browserGpu = () => checkWebGPU((navigator as Navigator & { gpu?: GpuLike }).gpu)

function App({ modelId = pickModel(location.search), checkGpu = browserGpu, loadEngine = loadModel }: AppProps) {
  const [caseData] = useState(() => loadCase(CASE_ID))
  const [model, setModel] = useState(modelId)
  const [engine, setEngine] = useState<ChatEngine | null>(null)
  const [progress, setProgress] = useState({ value: 0, detail: '' })
  const [problem, setProblem] = useState<string | undefined>()

  useEffect(() => {
    let current = true
    void (async () => {
      if (model !== 'fake') {
        const gpu = await checkGpu()
        if (!current) return
        if (!gpu.ok) {
          setProblem(
            `This browser cannot run the AI: ${gpu.reason} Try the newest Chrome or Edge on a laptop, or play the demo.`,
          )
          return
        }
      }
      try {
        const loaded = await loadEngine(model, (detail, value) => {
          if (current) setProgress({ detail, value })
        })
        if (current) setEngine(loaded)
      } catch (e) {
        if (current) setProblem(`The AI could not be loaded: ${e instanceof Error ? e.message : String(e)}`)
      }
    })()
    return () => {
      current = false
    }
  }, [model, checkGpu, loadEngine])

  if (engine) return <InterrogationScreen caseData={caseData} engine={engine} />
  return (
    <LoadingScreen
      caseTitle={caseData.title}
      progress={progress.value}
      detail={progress.detail}
      problem={problem}
      onDemo={() => {
        setProblem(undefined)
        setModel('fake')
      }}
    />
  )
}

export default App
