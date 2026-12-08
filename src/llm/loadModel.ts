import { fakeEngine, webllmEngine, type ChatEngine, type MlcLike } from './engine'

export type Progress = (text: string, value: number) => void

/**
 * Loads the model in a web worker and warms it up, so the first answer is as fast as the others.
 * WebLLM is imported only here and on demand, so the game's own code stays small.
 */
export async function loadModel(modelId: string, onProgress: Progress): Promise<ChatEngine> {
  if (modelId === 'fake') {
    onProgress('Demo mode, no model needed.', 1)
    return fakeEngine()
  }
  const { CreateWebWorkerMLCEngine } = await import('@mlc-ai/web-llm')
  const worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
  const engine = await CreateWebWorkerMLCEngine(worker, modelId, {
    initProgressCallback: (r) => onProgress(r.text, r.progress),
  })
  onProgress('Warming up the witnesses…', 1)
  await engine.chat.completions.create({ messages: [{ role: 'user', content: 'Hello' }], max_tokens: 1 })
  await engine.resetChat()
  return webllmEngine(engine as unknown as MlcLike)
}
