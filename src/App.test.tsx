import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { AmbientProvider } from './scene/ambient'
import { fakeStream } from './demo/fakeStream'
import { demoSuspects } from './demo/demoSuspects'
import { stubReducedMotion } from './test/matchMedia'

const [hale, oduya] = demoSuspects

const setup = (wordMs = 0) => {
  const user = userEvent.setup()
  const utils = render(
    <AmbientProvider>
      <App makeStream={(t) => fakeStream(t, { thinkMs: 0, wordMs })} />
    </AmbientProvider>,
  )
  const ask = async (q: string) => {
    await user.type(screen.getByRole('textbox', { name: 'Question' }), `${q}{Enter}`)
  }
  const dialogText = () => utils.container.querySelector('.dialog__text')!.textContent!.replace('▌', '')
  const puppet = () => utils.container.querySelector('.puppet')!
  return { user, ask, dialogText, puppet, ...utils }
}

beforeEach(() => {
  localStorage.clear()
  stubReducedMotion(false)
})
afterEach(() => vi.unstubAllGlobals())

describe('App', () => {
  it('shows a tab per suspect with the first one selected', () => {
    setup()
    const tabs = screen.getAllByRole('tab')
    expect(tabs.map((t) => t.textContent)).toEqual(demoSuspects.map((s) => s.name))
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
    expect(tabs[1]).toHaveAttribute('aria-selected', 'false')
  })

  it('answers a question with the suspect’s first answer', async () => {
    const { ask, dialogText } = setup()
    await ask('Where were you?')
    await waitFor(() => expect(dialogText()).toBe(hale.answers[0]))
    expect(screen.getByText(hale.name.toUpperCase())).toBeInTheDocument()
  })

  it('does not start a stream for an empty question', async () => {
    const { ask, dialogText, puppet } = setup()
    await ask('   ')
    expect(dialogText()).toBe('')
    expect(puppet()).toHaveAttribute('data-state', 'idle')
  })

  it('lets the coffee go cold after four questions to the same suspect', async () => {
    const { ask, container } = setup()
    for (let i = 0; i < 4; i++) await ask(`Question ${i}`)
    await waitFor(() => expect(container.querySelector('.coffee__steam')).toBeNull())
  })

  it('counts questions per suspect', async () => {
    const { ask, user, container } = setup()
    for (let i = 0; i < 4; i++) await ask(`Question ${i}`)
    await user.click(screen.getByRole('tab', { name: oduya.name }))
    expect(container.querySelectorAll('.coffee__steam')).toHaveLength(2)
  })

  it('shocks the suspect on evidence, then shows the reaction and a caught face', async () => {
    const { user, dialogText, puppet } = setup()
    await user.click(screen.getByRole('button', { name: 'Show evidence' }))
    expect(puppet()).toHaveAttribute('data-state', 'shock')
    await waitFor(() => expect(dialogText()).toBe(hale.reaction))
    await waitFor(() => expect(puppet()).toHaveAttribute('data-state', 'idle'))
    expect(puppet()).toHaveAttribute('data-expression', 'caught')
  })

  it('drops the old answer when switching suspects mid-sentence', async () => {
    const { ask, user, dialogText } = setup(30)
    await ask('Where were you?')
    await waitFor(() => expect(dialogText().length).toBeGreaterThan(0))
    await user.click(screen.getByRole('tab', { name: oduya.name }))
    expect(dialogText()).toBe('')
    await ask('And you?')
    await waitFor(() => expect(dialogText()).toBe(oduya.answers[0]), { timeout: 3000 })
  })

  it('keeps the answer when the already active tab is clicked', async () => {
    const { ask, user, dialogText } = setup()
    await ask('Where were you?')
    await waitFor(() => expect(dialogText()).toBe(hale.answers[0]))
    await user.click(screen.getByRole('tab', { name: hale.name }))
    expect(dialogText()).toBe(hale.answers[0])
  })

  it('switches ambient effects off with the checkbox', async () => {
    const { user, container } = setup()
    await user.click(screen.getByRole('checkbox', { name: 'Ambient effects' }))
    expect(container.querySelector('.scene')).toHaveClass('no-ambient')
  })
})
