import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

type Snapshot = { status: 'loading' | 'ready' | 'unavailable', value: { enabled?: boolean } | undefined }

interface ClientModule {
  apply(ctx: unknown): void
  inject: string[]
  dictionaries: Record<string, Record<string, string>>
  KeepAwakeRow(props: { form: unknown, t: (key: string) => string }): React.ReactElement
}

const source = readFileSync(fileURLToPath(new URL('../client/client.js', import.meta.url)), 'utf8')

/** Evaluate client.js the way the page's module loader does. */
function loadClient(switchImpl: (props: Record<string, unknown>) => React.ReactElement | null) {
  let registered: { id: string, factory: (require: (id: string) => unknown) => ClientModule } | undefined
  const window = { __ModuleLoader__: { load: (row: typeof registered) => { registered = row } } }
  new Function('window', source)(window)
  expect(registered?.id).toBe('@elixir03/dsh-keep-awake')
  const required: string[] = []
  const mod = registered!.factory((id) => {
    required.push(id)
    if (id === 'react') return React
    if (id === '@deepseek-ai/dsh-client-ui-primitives') return { Switch: switchImpl }
    throw new Error(`unexpected require ${id}`)
  })
  return { mod, required }
}

function fakeForm(initial: Snapshot) {
  let snapshot = initial
  return {
    getSnapshot: () => snapshot,
    subscribe: () => () => {},
    set: vi.fn(async (_field: string, value: unknown) => {
      snapshot = { status: 'ready', value: { enabled: value as boolean } }
      return true
    }),
  }
}

describe('client half', () => {
  it('requires only modules from the DSH platform table', () => {
    const { required } = loadClient(() => null)
    expect(required.sort()).toEqual(['@deepseek-ai/dsh-client-ui-primitives', 'react'])
  })

  it('ships the same keys in every language', () => {
    const { mod } = loadClient(() => null)
    const keys = Object.keys(mod.dictionaries.en).sort()
    for (const lang of ['en', 'zh', 'ja', 'es', 'fr', 'de', 'ru', 'pt', 'vi']) {
      expect(Object.keys(mod.dictionaries[lang]).sort()).toEqual(keys)
    }
  })

  it('renders the localized row with the switch reflecting the setting', () => {
    let switchProps: Record<string, unknown> = {}
    const { mod } = loadClient((props) => { switchProps = props; return null })
    const t = (key: string) => mod.dictionaries.vi[key]
    const html = renderToStaticMarkup(React.createElement(mod.KeepAwakeRow, {
      form: fakeForm({ status: 'ready', value: { enabled: false } }), t,
    }))
    expect(html).toContain('Giữ máy tính luôn thức')
    expect(html).toContain('Không cho máy tính ngủ khi DeepSeek Harness đang mở')
    expect(switchProps.checked).toBe(false)
    expect(switchProps.disabled).toBe(false)
    expect(switchProps.label).toBe('Giữ máy tính luôn thức')
  })

  it('treats a missing value as on and disables the switch until the form is ready', () => {
    let switchProps: Record<string, unknown> = {}
    const { mod } = loadClient((props) => { switchProps = props; return null })
    renderToStaticMarkup(React.createElement(mod.KeepAwakeRow, {
      form: fakeForm({ status: 'loading', value: undefined }), t: (k: string) => k,
    }))
    expect(switchProps.checked).toBe(true)
    expect(switchProps.disabled).toBe(true)
  })

  it('writes the enabled field when the switch is flipped', () => {
    let switchProps: Record<string, unknown> = {}
    const { mod } = loadClient((props) => { switchProps = props; return null })
    const form = fakeForm({ status: 'ready', value: { enabled: true } })
    renderToStaticMarkup(React.createElement(mod.KeepAwakeRow, { form, t: (k: string) => k }))
    ;(switchProps.onChange as (next: boolean) => void)(false)
    expect(form.set).toHaveBeenCalledWith('enabled', false)
  })

  it('registers dictionaries and the General row only while the Host serves the entry', () => {
    const { mod } = loadClient(() => null)
    expect(mod.inject).toEqual(['slots', 'locale', 'configForms'])
    const register = vi.fn(() => () => {})
    let serve: (() => () => void) | undefined
    const ctx = {
      effect: (fn: () => unknown) => fn(),
      locale: { register: vi.fn(() => () => {}) },
      slots: { inject: (_name: string, cb: () => unknown) => cb(), register },
      configForms: {
        get: vi.fn(() => fakeForm({ status: 'ready', value: {} })),
        whileServed: vi.fn((namespaces: string[], cb: () => () => void) => {
          expect(namespaces).toEqual(['keep-awake'])
          serve = cb
          return () => {}
        }),
      },
    }
    mod.apply(ctx)
    expect(ctx.locale.register).toHaveBeenCalledWith('keepAwake', mod.dictionaries)
    expect(register).not.toHaveBeenCalled()
    serve!()
    expect(register).toHaveBeenCalledTimes(1)
    const [options] = register.mock.calls[0] as unknown as [Record<string, unknown>]
    expect(options).toMatchObject({ name: 'settings.general.item', id: 'keep-awake', locale: 'keepAwake' })
    ;(options.inject as () => unknown)()
    expect(ctx.configForms.get).toHaveBeenCalledWith('keep-awake')
  })
})
