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

  it('does nothing on unsupported platforms', () => {
    const spawn = vi.fn()
    const warn = vi.fn()
    const inhibitor = new ProcessInhibitor('aix', { pid: 42, keepDisplayAwake: false }, { ...logger, warn }, spawn)
    inhibitor.start()
    expect(spawn).not.toHaveBeenCalled()
    expect(warn).toHaveBeenCalledTimes(1)
  })
})
