/** The part of `navigator.gpu` this check needs, so tests can pass a fake. */
export interface GpuLike {
  requestAdapter(): Promise<{ info?: { vendor?: string; architecture?: string; description?: string } } | null>
}

export type WebGpuCheck = { ok: true; adapter: string } | { ok: false; reason: string }

/** Can this browser run a WebLLM model? Also names the graphics chip for the results table. */
export async function checkWebGPU(gpu: GpuLike | undefined): Promise<WebGpuCheck> {
  if (!gpu) return { ok: false, reason: 'Dieser Browser unterstützt kein WebGPU.' }
  try {
    const adapter = await gpu.requestAdapter()
    if (!adapter) return { ok: false, reason: 'WebGPU ist da, aber kein passender Grafikchip.' }
    const { vendor, architecture, description } = adapter.info ?? {}
    const name = [vendor, architecture, description].filter((s) => s && s.trim() !== '').join(' ')
    return { ok: true, adapter: name || 'unbekannter Grafikchip' }
  } catch (e) {
    return { ok: false, reason: `WebGPU-Fehler: ${e instanceof Error ? e.message : String(e)}` }
  }
}
