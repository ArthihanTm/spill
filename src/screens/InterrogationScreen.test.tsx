import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { InterrogationScreen } from './InterrogationScreen'
import { AmbientProvider } from '../scene/ambient'
import { loadCase } from '../cases'
import { fakeStream } from '../demo/fakeStream'
import type { ChatEngine } from '../llm/engine'
import { stubReducedMotion } from '../test/matchMedia'

const caseData = loadCase('ashford-emerald')

function setup(wordMs = 0) {
  let n = 0
  const engine: ChatEngine = {
    // With a word delay the answer is long, so a test can act while it is still coming.
    reply: () => fakeStream(`Answer ${++n}.${wordMs > 0 ? ' And so on.'.repeat(40) : ''}`, { thinkMs: 0, wordMs }),
    interrupt: vi.fn(),
  }
  const user = userEvent.setup()
  const utils = render(
    <AmbientProvider>
      <InterrogationScreen caseData={caseData} engine={engine} />
    </AmbientProvider>,
  )
  const ask = (q: string) => user.type(screen.getByRole('textbox', { name: 'Question' }), `${q}{Enter}`)
  const dialogText = () => utils.container.querySelector('.dialog__text')!.textContent!.replace('▌', '')
  const puppet = () => utils.container.querySelector('.puppet')!
  return { user, ask, dialogText, puppet, engine, ...utils }
}

beforeEach(() => {
  localStorage.clear()
  stubReducedMotion(false)
})
afterEach(() => vi.unstubAllGlobals())

describe('InterrogationScreen', () => {
  it('shows a tab for every suspect of the case, the first one selected', () => {
    setup()
    const tabs = screen.getAllByRole('tab')
    expect(tabs.map((t) => t.textContent)).toEqual(caseData.characters.map((c) => c.name))
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true')
  })

  it('shows the paper stage with the suspect as a paper puppet', async () => {
    const { user, container } = setup()
    expect(container.querySelector('.scene--paper')).not.toBeNull()
    expect(container.querySelector('.puppet image')).toHaveAttribute('href', expect.stringContaining('daniel'))
    await user.click(screen.getByRole('tab', { name: caseData.characters[2].name }))
    expect(container.querySelector('.puppet image')).toHaveAttribute('href', expect.stringContaining('victor'))
  })

  it('shows who is being questioned and their role', () => {
    setup()
    expect(screen.getByText(caseData.characters[0].name.toUpperCase())).toBeInTheDocument()
    expect(screen.getByText(caseData.characters[0].role, { exact: false })).toBeInTheDocument()
  })

  it('streams the model answer into the dialog box', async () => {
    const { ask, dialogText } = setup()
    await ask('Where were you?')
    await waitFor(() => expect(dialogText()).toBe('Answer 1.'))
  })

  it('does not ask an empty question', async () => {
    const { ask, dialogText, puppet } = setup()
    await ask('   ')
    expect(dialogText()).toBe('')
    expect(puppet()).toHaveAttribute('data-state', 'idle')
  })

  it('lets the coffee go cold after four questions to the same suspect', async () => {
    const { ask, container, dialogText } = setup()
    for (let i = 1; i <= 4; i++) {
      await ask(`Question ${i}`)
      await waitFor(() => expect(dialogText()).toBe(`Answer ${i}.`))
    }
    expect(container.querySelector('.coffee__steam')).toBeNull()
  })

  it('stops the answer and clears the box when switching suspects mid-answer', async () => {
    const { ask, user, dialogText, engine } = setup(30)
    await ask('Where were you?')
    await waitFor(() => expect(dialogText().length).toBeGreaterThan(0))
    await user.click(screen.getByRole('tab', { name: caseData.characters[1].name }))
    expect(engine.interrupt).toHaveBeenCalled()
    expect(dialogText()).toBe('')
  })

  it('keeps the answer when the active tab is clicked again', async () => {
    const { ask, user, dialogText } = setup()
    await ask('Where were you?')
    await waitFor(() => expect(dialogText()).toBe('Answer 1.'))
    await user.click(screen.getByRole('tab', { name: caseData.characters[0].name }))
    expect(dialogText()).toBe('Answer 1.')
  })

  it('switches ambient effects off with the checkbox', async () => {
    const { user, container } = setup()
    await user.click(screen.getByRole('checkbox', { name: 'Ambient effects' }))
    expect(container.querySelector('.scene')).toHaveClass('no-ambient')
  })
})
