import { EventEmitter } from 'node:events'
import type { ChildProcess } from 'node:child_process'
import { Context } from '@deepseek-ai/cordis'
import { describe, expect, it, vi } from 'vitest'
import * as plugin from '../src/index.js'

function setup(config: Partial<plugin.Config>) {
  const kill = vi.fn()
  const spawn = vi.fn(() => Object.assign(new EventEmitter(), { kill }) as unknown as ChildProcess)
  const ctx = new Context()
  const fiber = ctx.plugin({
    name: plugin.name,
    Config: plugin.Config,
    apply: (c: Context, cfg: plugin.Config) => plugin.apply(c, cfg, { platform: 'darwin', spawn }),
  }, config as plugin.Config)
  const emit = ctx.emit.bind(ctx) as unknown as (name: string, payload: unknown) => void
  return { ctx, fiber, spawn, kill, emit }
}

describe('dsh-keep-awake plugin', () => {
  it('holds from load by default, without any agent running', async () => {
    const { fiber, spawn, kill } = setup({})
    await fiber
    expect(spawn).toHaveBeenCalledTimes(1)
    await fiber.dispose()
    expect(kill).toHaveBeenCalledTimes(1)
  })

  it('ignores a stale 0.2 `mode: while-running` saved in a profile', async () => {
    const { fiber, spawn } = setup({ mode: 'while-running' } as never)
    await fiber
    expect(spawn).toHaveBeenCalledTimes(1)
    await fiber.dispose()
  })

  it('holds only while an agent is running with onlyWhileAgentRuns', async () => {
    const { fiber, spawn, kill, emit } = setup({ onlyWhileAgentRuns: true, releaseDelayMs: 0 })
    await fiber
    expect(spawn).not.toHaveBeenCalled()
    const agent = {}
    emit('agent/status', { agent, status: 'running' })
    expect(spawn).toHaveBeenCalledTimes(1)
    emit('agent/status', { agent, status: 'idle' })
    expect(kill).toHaveBeenCalledTimes(1)
    await fiber.dispose()
  })

  it('releases when the plugin unloads', async () => {
    const { fiber, kill, emit } = setup({ onlyWhileAgentRuns: true, releaseDelayMs: 60_000 })
    await fiber
    emit('agent/status', { agent: {}, status: 'running' })
    await fiber.dispose()
    expect(kill).toHaveBeenCalledTimes(1)
  })
})

describe('dsh-keep-awake switch', () => {
  it('does nothing while the switch is off', async () => {
    const { fiber, spawn, emit } = setup({ enabled: false as never })
    await fiber
    emit('agent/status', { agent: {}, status: 'running' })
    expect(spawn).not.toHaveBeenCalled()
    await fiber.dispose()
  })

  it('follows the volatile switch when Loader reports an update', async () => {
    let enabled = true
    const volatile = { get: () => enabled }
    const kill = vi.fn()
    const spawn = vi.fn(() => Object.assign(new EventEmitter(), { kill }) as unknown as ChildProcess)
    const ctx = new Context()
    const fiber = ctx.plugin({
      name: plugin.name,
      apply: (c: Context) => plugin.apply(c, {
        enabled: volatile, onlyWhileAgentRuns: false, keepDisplayAwake: false, releaseDelayMs: 0,
      }, { platform: 'darwin', spawn }),
    })
    await fiber
    const emit = ctx.emit.bind(ctx) as unknown as (name: string, payload: unknown) => void
    expect(spawn).toHaveBeenCalledTimes(1)
    enabled = false
    emit('loader/volatile-update', [['enabled']])
    expect(kill).toHaveBeenCalledTimes(1)
    enabled = true
    emit('loader/volatile-update', [['enabled']])
    expect(spawn).toHaveBeenCalledTimes(2)
    await fiber.dispose()
  })
})
