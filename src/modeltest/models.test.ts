import { describe, it, expect } from 'vitest'
import { prebuiltAppConfig } from '@mlc-ai/web-llm'
import { TEST_MODELS, browserName } from './models'

describe('TEST_MODELS', () => {
  it('only lists models WebLLM 0.2.89 actually ships', () => {
    const known = new Set(prebuiltAppConfig.model_list.map((m) => m.model_id))
    for (const m of TEST_MODELS) expect(known.has(m.id), m.id).toBe(true)
  })

  it('takes the memory need from WebLLM, so the page shows real numbers', () => {
    for (const m of TEST_MODELS) {
      const record = prebuiltAppConfig.model_list.find((r) => r.model_id === m.id)!
      expect(m.vramMB, m.id).toBe(Math.round(record.vram_required_MB ?? 0))
    }
  })
})

describe('browserName', () => {
  it('names Edge before Chrome, because Edge also says Chrome', () => {
    expect(browserName('Mozilla/5.0 (Windows NT 10.0) AppleWebKit/537.36 Chrome/142.0.0.0 Safari/537.36 Edg/142.0.1')).toBe(
      'Edge 142',
    )
  })
  it('names Chrome and Firefox', () => {
    expect(browserName('Mozilla/5.0 AppleWebKit/537.36 Chrome/142.0.0.0 Safari/537.36')).toBe('Chrome 142')
    expect(browserName('Mozilla/5.0 (X11; Linux) Gecko/20100101 Firefox/145.0')).toBe('Firefox 145')
  })
  it('falls back for anything else', () => {
    expect(browserName('curl/8')).toBe('anderer Browser')
  })
})
