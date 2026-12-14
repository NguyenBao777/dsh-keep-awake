import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AwakeController } from '../src/controller.js'

function fakeHold() {
  return { start: vi.fn(), stop: vi.fn() }
}

describe('AwakeController', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('holds while an agent runs and releases after the delay', () => {
    const hold = fakeHold()
    const c = new AwakeController(hold, 1000)
    const agent = {}
    c.setStatus(agent, 'running')
    expect(hold.start).toHaveBeenCalledTimes(1)
    c.setStatus(agent, 'idle')
    expect(hold.stop).not.toHaveBeenCalled()
    vi.advanceTimersByTime(999)
    expect(hold.stop).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(hold.stop).toHaveBeenCalledTimes(1)
    expect(c.isHolding).toBe(false)
  })

  it('keeps holding when an agent restarts within the delay', () => {
    const hold = fakeHold()
    const c = new AwakeController(hold, 1000)
    const agent = {}
    c.setStatus(agent, 'running')
    c.setStatus(agent, 'idle')
    vi.advanceTimersByTime(500)
    c.setStatus(agent, 'running')
    vi.advanceTimersByTime(5000)
    expect(hold.start).toHaveBeenCalledTimes(1)
    expect(hold.stop).not.toHaveBeenCalled()
  })

  it('holds until the last of several agents goes idle', () => {
    const hold = fakeHold()
    const c = new AwakeController(hold, 0)
    const a = {}
    const b = {}
    c.setStatus(a, 'running')
    c.setStatus(b, 'running')
    c.setStatus(a, 'idle')
    expect(hold.stop).not.toHaveBeenCalled()
    c.setStatus(b, 'idle')
    expect(hold.stop).toHaveBeenCalledTimes(1)
    expect(hold.start).toHaveBeenCalledTimes(1)
  })

  it('forgets a disposed agent that never reported idle', () => {
    const hold = fakeHold()
    const c = new AwakeController(hold, 0)
    const agent = {}
    c.setStatus(agent, 'running')
    c.remove(agent)
    expect(hold.stop).toHaveBeenCalledTimes(1)
  })

  it('ignores idle without a prior running', () => {
    const hold = fakeHold()
    const c = new AwakeController(hold, 0)
    c.setStatus({}, 'idle')
    expect(hold.start).not.toHaveBeenCalled()
    expect(hold.stop).not.toHaveBeenCalled()
  })

  it('releases immediately on dispose and ignores later events', () => {
    const hold = fakeHold()
    const c = new AwakeController(hold, 1000)
    const agent = {}
    c.setStatus(agent, 'running')
    c.dispose()
    expect(hold.stop).toHaveBeenCalledTimes(1)
    c.setStatus(agent, 'running')
    vi.advanceTimersByTime(5000)
    expect(hold.start).toHaveBeenCalledTimes(1)
    expect(hold.stop).toHaveBeenCalledTimes(1)
  })
})
