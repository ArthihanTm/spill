import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { AmbientProvider } from './scene/ambient'
import { fakeEngine, type ChatEngine } from './llm/engine'
import type { Progress } from './llm/loadModel'
import type { WebGpuCheck } from './modeltest/webgpu'
import { stubReducedMotion } from './test/matchMedia'

beforeEach(() => {
  localStorage.clear()
  stubReducedMotion(false)
})
afterEach(() => vi.unstubAllGlobals())

function setup(opts: { gpu: WebGpuCheck; modelId?: string; loadEngine?: (id: string, p: Progress) => Promise<ChatEngine> }) {
  const loadEngine = vi.fn(opts.loadEngine ?? (async () => fakeEngine({ thinkMs: 0, wordMs: 0 })))
  render(
    <AmbientProvider>
      <App modelId={opts.modelId ?? 'Llama-3.2-3B-Instruct-q4f16_1-MLC'} checkGpu={async () => opts.gpu} loadEngine={loadEngine} />
    </AmbientProvider>,
  )
  return { loadEngine, user: userEvent.setup() }
}

describe('App', () => {
  it('shows the case files being pulled while the model loads, then the interrogation', async () => {
    let report: Progress = () => {}
    let finish: (e: ChatEngine) => void = () => {}
    const { loadEngine } = setup({
      gpu: { ok: true, adapter: 'intel' },
      loadEngine: (_, p) => {
        report = p
        return new Promise((r) => (finish = r))
      },
    })
    await waitFor(() => expect(loadEngine).toHaveBeenCalledWith('Llama-3.2-3B-Instruct-q4f16_1-MLC', expect.any(Function)))
    expect(screen.getByText('Pulling the case files…')).toBeInTheDocument()
    act(() => report('Fetching param cache[3/22]', 0.42))
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '42')
    expect(screen.getByText('Fetching param cache[3/22]')).toBeInTheDocument()
    act(() => finish(fakeEngine()))
    expect(await screen.findByRole('tablist', { name: 'Suspects' })).toBeInTheDocument()
    expect(loadEngine).toHaveBeenCalledTimes(1)
  })

  it('explains a missing WebGPU and offers the demo without AI', async () => {
    const { loadEngine, user } = setup({ gpu: { ok: false, reason: 'Dieser Browser unterstützt kein WebGPU.' } })
    expect(await screen.findByText(/This browser cannot run the AI/)).toBeInTheDocument()
    expect(loadEngine).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Play the demo without AI' }))
    await waitFor(() => expect(loadEngine).toHaveBeenCalledWith('fake', expect.any(Function)))
    expect(await screen.findByRole('tablist', { name: 'Suspects' })).toBeInTheDocument()
  })

  it('shows a loading error and offers the demo', async () => {
    const { user } = setup({
      gpu: { ok: true, adapter: 'intel' },
      loadEngine: async (id) => (id === 'fake' ? fakeEngine() : Promise.reject(new Error('Out of memory'))),
    })
    expect(await screen.findByText(/Out of memory/)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Play the demo without AI' }))
    expect(await screen.findByRole('tablist', { name: 'Suspects' })).toBeInTheDocument()
  })

  it('skips the WebGPU check in demo mode', async () => {
    const { loadEngine } = setup({ gpu: { ok: false, reason: 'none' }, modelId: 'fake' })
    await waitFor(() => expect(loadEngine).toHaveBeenCalledWith('fake', expect.any(Function)))
    expect(await screen.findByRole('tablist', { name: 'Suspects' })).toBeInTheDocument()
  })
})
