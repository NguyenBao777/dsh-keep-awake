import { PassThrough } from 'node:stream'
import { EventEmitter } from 'node:events'
import type { ChildProcess } from 'node:child_process'
import { describe, expect, it, vi } from 'vitest'
import { buildInhibitCommand, ProcessInhibitor } from '../src/inhibitor.js'

const logger = { info: vi.fn(), warn: vi.fn(), debug: vi.fn() }

function fakeChild() {
  const child = new EventEmitter() as EventEmitter & { kill: ReturnType<typeof vi.fn> }
  child.kill = vi.fn()
  return child
}

describe('buildInhibitCommand', () => {
  it('uses caffeinate on macOS, watching the host pid', () => {
    expect(buildInhibitCommand('darwin', { pid: 42, keepDisplayAwake: false }))
      .toEqual({ command: 'caffeinate', args: ['-i', '-w', '42'] })
    expect(buildInhibitCommand('darwin', { pid: 42, keepDisplayAwake: true })?.args[0]).toBe('-di')
  })

  it('uses systemd-inhibit on Linux, watching the host pid', () => {
    const cmd = buildInhibitCommand('linux', { pid: 42, keepDisplayAwake: false })!
    expect(cmd.command).toBe('systemd-inhibit')
    expect(cmd.args).toContain('--what=sleep')
    expect(cmd.args).toContain('--mode=block')
    expect(cmd.args.at(-1)).toContain('kill -0 42')
    expect(buildInhibitCommand('linux', { pid: 42, keepDisplayAwake: true })!.args).toContain('--what=idle:sleep')
  })

  it('uses SetThreadExecutionState on Windows, watching the host pid', () => {
    const system = buildInhibitCommand('win32', { pid: 42, keepDisplayAwake: false })!
    expect(system.command).toBe('powershell.exe')
    const script = system.args.at(-1)!
    expect(script).toContain('[uint32]2147483649')
    expect(script).toContain('Get-Process -Id 42')
    // A failed Add-Type or API call must stop the helper, not leave it looping.
    expect(script.startsWith("$ErrorActionPreference = 'Stop'")).toBe(true)
    expect(script).toContain('-eq 0) { [Console]::Error.WriteLine')
    expect(script.indexOf('SetThreadExecutionState([uint32]')).toBeLessThan(script.indexOf('while ('))
    const display = buildInhibitCommand('win32', { pid: 42, keepDisplayAwake: true })!
    expect(display.args.at(-1)).toContain('[uint32]2147483651')
  })

  it('returns null on unsupported platforms', () => {
    expect(buildInhibitCommand('aix', { pid: 42, keepDisplayAwake: false })).toBeNull()
  })

  it('rejects an invalid pid', () => {
    expect(() => buildInhibitCommand('linux', { pid: 0, keepDisplayAwake: false })).toThrow(RangeError)
  })
})

describe('ProcessInhibitor', () => {
  it('spawns once and kills on stop', () => {
    const child = fakeChild()
    const spawn = vi.fn(() => child as unknown as ChildProcess)
    const inhibitor = new ProcessInhibitor('darwin', { pid: 42, keepDisplayAwake: false }, logger, spawn)
    inhibitor.start()
    inhibitor.start()
    expect(spawn).toHaveBeenCalledTimes(1)
    expect(spawn).toHaveBeenCalledWith('caffeinate', ['-i', '-w', '42'])
    expect(inhibitor.active).toBe(true)
    inhibitor.stop()
    inhibitor.stop()
    expect(child.kill).toHaveBeenCalledTimes(1)
    expect(inhibitor.active).toBe(false)
  })

  it('becomes inactive and warns when the helper is missing', () => {
    const child = fakeChild()
    const warn = vi.fn()
    const inhibitor = new ProcessInhibitor('linux', { pid: 42, keepDisplayAwake: false }, { ...logger, warn }, () => child as unknown as ChildProcess)
    inhibitor.start()
    child.emit('error', new Error('spawn systemd-inhibit ENOENT'))
    expect(inhibitor.active).toBe(false)
    expect(warn).toHaveBeenCalled()
    // Can try again on the next start.
    inhibitor.start()
    expect(inhibitor.active).toBe(true)
  })

  it('restarts a helper that dies while the hold is wanted, backing off to 5 minutes', () => {
    vi.useFakeTimers()
    try {
      const children: ReturnType<typeof fakeChild>[] = []
      const spawn = vi.fn(() => { const c = fakeChild(); children.push(c); return c as unknown as ChildProcess })
      const inhibitor = new ProcessInhibitor('win32', { pid: 42, keepDisplayAwake: false }, logger, spawn)
      inhibitor.start()
      children.at(-1)!.emit('exit', 1, null)
      expect(inhibitor.active).toBe(false)
      vi.advanceTimersByTime(29_999)
      expect(spawn).toHaveBeenCalledTimes(1)
      vi.advanceTimersByTime(1)
      expect(spawn).toHaveBeenCalledTimes(2)
      expect(inhibitor.active).toBe(true)
      children.at(-1)!.emit('exit', 1, null)
      vi.advanceTimersByTime(60_000)
      expect(spawn).toHaveBeenCalledTimes(3)
      for (let i = 0; i < 5; i++) { children.at(-1)!.emit('exit', 1, null); vi.advanceTimersByTime(300_000) }
      expect(spawn).toHaveBeenCalledTimes(8)
    } finally {
      vi.useRealTimers()
    }
  })

  it('does not restart after stop', () => {
    vi.useFakeTimers()
    try {
      const child = fakeChild()
      const spawn = vi.fn(() => child as unknown as ChildProcess)
      const inhibitor = new ProcessInhibitor('win32', { pid: 42, keepDisplayAwake: false }, logger, spawn)
      inhibitor.start()
      child.emit('exit', 1, null)
      inhibitor.stop()
      vi.advanceTimersByTime(600_000)
      expect(spawn).toHaveBeenCalledTimes(1)
      // A kill by stop() is not an unexpected exit.
      inhibitor.start()
      child.emit('exit', null, 'SIGTERM')
      inhibitor.stop()
      vi.advanceTimersByTime(600_000)
      expect(spawn).toHaveBeenCalledTimes(2)
    } finally {
      vi.useRealTimers()
    }
  })

  it('logs the helper stderr when it exits, so a failed Windows API call is visible', () => {
    const child = Object.assign(fakeChild(), { stderr: new PassThrough() })
    const warn = vi.fn()
    const inhibitor = new ProcessInhibitor('win32', { pid: 42, keepDisplayAwake: false }, { ...logger, warn }, () => child as unknown as ChildProcess)
    inhibitor.start()
    child.stderr.write('Add-Type : Cannot add type. Definition of new types is not supported in this language mode.')
    child.emit('exit', 1, null)
    expect(inhibitor.active).toBe(false)
    expect(warn.mock.calls[0]!.join(' ')).toContain('not supported in this language mode')
    expect(warn.mock.calls[1]!.join(' ')).toContain('restarting')
    inhibitor.stop()
  })

  it('does nothing on unsupported platforms', () => {
    const spawn = vi.fn()
    const warn = vi.fn()
    const inhibitor = new ProcessInhibitor('aix', { pid: 42, keepDisplayAwake: false }, { ...logger, warn }, spawn)
    inhibitor.start()
    expect(spawn).not.toHaveBeenCalled()
    expect(warn).toHaveBeenCalledTimes(1)
  })
})
