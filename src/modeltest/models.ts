export interface TestModel {
  /** WebLLM model id (prebuilt list of @mlc-ai/web-llm 0.2.89). */
  id: string
  label: string
  /** Graphics memory WebLLM needs, in MB (from its prebuilt list). */
  vramMB: number
}

/** The three candidates for issue #6, from "runs everywhere" to "best quality". */
export const TEST_MODELS: TestModel[] = [
  { id: 'Llama-3.2-1B-Instruct-q4f16_1-MLC', label: 'Llama 3.2 1B (Meta)', vramMB: 879 },
  { id: 'Llama-3.2-3B-Instruct-q4f16_1-MLC', label: 'Llama 3.2 3B (Meta)', vramMB: 2264 },
  { id: 'gemma-4-E2B-it-q4f16_1-MLC', label: 'Gemma 4 E2B (Google)', vramMB: 3387 },
]

/** Short browser name for the results table, e.g. "Chrome 142". */
export function browserName(userAgent: string): string {
  const match =
    userAgent.match(/Edg\/(\d+)/) ?? userAgent.match(/Chrome\/(\d+)/) ?? userAgent.match(/Firefox\/(\d+)/)
  if (!match) return 'anderer Browser'
  const name = match[0].startsWith('Edg') ? 'Edge' : match[0].startsWith('Chrome') ? 'Chrome' : 'Firefox'
  return `${name} ${match[1]}`
}
