import { describe, it, expect } from 'vitest'
import { checkWebGPU } from './webgpu'

describe('checkWebGPU', () => {
  it('reports a browser without WebGPU', async () => {
    expect(await checkWebGPU(undefined)).toEqual({ ok: false, reason: 'Dieser Browser unterstützt kein WebGPU.' })
  })

  it('reports when no graphics adapter is available', async () => {
    const gpu = { requestAdapter: async () => null }
    expect(await checkWebGPU(gpu)).toEqual({ ok: false, reason: 'WebGPU ist da, aber kein passender Grafikchip.' })
  })

  it('reports a failing adapter request with its message', async () => {
    const gpu = {
      requestAdapter: async () => {
        throw new Error('blocked by policy')
      },
    }
    expect(await checkWebGPU(gpu)).toEqual({ ok: false, reason: 'WebGPU-Fehler: blocked by policy' })
  })

  it('describes the adapter that was found', async () => {
    const gpu = { requestAdapter: async () => ({ info: { vendor: 'intel', architecture: 'gen-12lp', description: '' } }) }
    expect(await checkWebGPU(gpu)).toEqual({ ok: true, adapter: 'intel gen-12lp' })
  })

  it('still works when the adapter has no info', async () => {
    const gpu = { requestAdapter: async () => ({}) }
    expect(await checkWebGPU(gpu)).toEqual({ ok: true, adapter: 'unbekannter Grafikchip' })
  })
})
