// @vitest-environment jsdom
import { AssistantRuntimeProvider, useExternalStoreRuntime } from '@assistant-ui/react'
import type { ThreadMessageLike } from '@assistant-ui/react'
import { cleanup, render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { I18nProvider } from '@/i18n'
import { $approvalModes } from '@/store/approval-mode'
import { setInterfaceMode } from '@/store/interface-mode'
import { $shellChoice } from '@/store/shell-variant'

import type { ChatBarState } from './types'

import { ChatBar } from './index'

const state: ChatBarState = {
  model: { canSwitch: false, model: '', provider: '' },
  tools: { enabled: false, label: '' },
  voice: { enabled: true, active: false }
}

function Harness() {
  const runtime = useExternalStoreRuntime({
    convertMessage: (message: ThreadMessageLike) => message,
    isRunning: false,
    messages: [] as ThreadMessageLike[],
    onNew: async () => {}
  })

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <MemoryRouter>
        <I18nProvider configClient={null} initialLocale="en">
          <ChatBar
            busy={false}
            disabled={false}
            gateway={null}
            onCancel={vi.fn()}
            onSubmit={vi.fn(async () => true)}
            sessionId="rt-1"
            state={state}
          />
        </I18nProvider>
      </MemoryRouter>
    </AssistantRuntimeProvider>
  )
}

function renderPortal() {
  $shellChoice.set(true)

  return render(<Harness />)
}

beforeEach(() => {
  setInterfaceMode('advanced')
})

afterEach(() => {
  cleanup()
  $shellChoice.set(null)
  setInterfaceMode('simple')
  $approvalModes.set({})
})

describe('portal composer card structure (HADESK-378)', () => {
  it('keeps the Engineer sub-row OUTSIDE the card, as the shell’s next sibling', () => {
    const { container } = renderPortal()
    const card = container.querySelector<HTMLElement>("[data-slot='composer-surface']")
    const meta = container.querySelector<HTMLElement>("[data-slot='portal-composer-engineer-row']")

    expect(card).toBeTruthy()
    expect(meta).toBeTruthy()
    // Not a descendant of the card — the card is a single 52–54px bar.
    expect(card!.contains(meta)).toBe(false)
    // A sibling in the card's shell, painted after it (the 6px meta gap below the card).
    expect(meta!.parentElement).toBe(card!.parentElement)
    expect(card!.compareDocumentPosition(meta!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  it('keeps the card to the queued line, chips and one add · field · tools lane', () => {
    const { container } = renderPortal()
    const card = container.querySelector<HTMLElement>("[data-slot='composer-surface']")

    for (const slot of [
      'composer-leading-actions',
      'composer-tools',
      'composer-trailing-actions',
      'composer-rich-input'
    ]) {
      expect(card!.querySelector(`[data-slot='${slot}']`)).toBeTruthy()
    }

    // The sub-row slots are NOT in there.
    expect(card!.querySelector("[data-slot='portal-composer-engineer-row']")).toBeNull()
    expect(card!.querySelector("[data-slot='portal-composer-simple-row']")).toBeNull()
  })

  it('keeps Simple’s amber approvals chip outside the card too', () => {
    setInterfaceMode('simple')
    $approvalModes.set({ default: 'off' })

    const { container } = renderPortal()
    const card = container.querySelector<HTMLElement>("[data-slot='composer-surface']")
    const meta = container.querySelector<HTMLElement>("[data-slot='portal-composer-simple-row']")

    expect(meta).toBeTruthy()
    expect(meta!.querySelector('.portal-approvals-off')).toBeTruthy()
    expect(card!.contains(meta)).toBe(false)
    expect(meta!.parentElement).toBe(card!.parentElement)
  })
})
