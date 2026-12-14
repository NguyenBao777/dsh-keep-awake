/** Something that can hold the machine awake. Both calls must be idempotent. */
export interface AwakeHold {
  start(): void
  stop(): void
}

export type AgentStatus = 'idle' | 'running'

export interface AwakeControllerOptions {
  /** How long to keep holding after the last agent goes idle. */
  releaseDelayMs: number
  /** Hold whenever enabled, whether or not an agent is running. */
  always?: boolean
  /** Initial state of the user's on/off switch. */
  enabled?: boolean
}

/**
 * Tracks which agents are running and holds the machine awake while the
 * switch is on and at least one agent runs (or always, in `always` mode).
 * Releasing after the last agent goes idle is delayed by `releaseDelayMs` so
 * short gaps between turns do not let the machine sleep. Turning the switch
 * off releases at once.
 */
export class AwakeController {
  private readonly running = new Set<object>()
  private readonly releaseDelayMs: number
  private readonly always: boolean
  private releaseTimer: ReturnType<typeof setTimeout> | undefined
  private enabled: boolean
  private holding = false
  private disposed = false

  constructor(private readonly hold: AwakeHold, options: AwakeControllerOptions) {
    this.releaseDelayMs = options.releaseDelayMs
    this.always = options.always ?? false
    this.enabled = options.enabled ?? true
    this.update()
  }

  get isHolding(): boolean {
    return this.holding
  }

  setStatus(agent: object, status: AgentStatus): void {
    if (status === 'running') this.running.add(agent)
    else this.running.delete(agent)
    this.update()
  }

  /** Forget an agent that went away without reporting `idle`. */
  remove(agent: object): void {
    this.running.delete(agent)
    this.update()
  }

  setEnabled(enabled: boolean): void {
    if (this.enabled === enabled) return
    this.enabled = enabled
    if (!enabled) {
      this.clearReleaseTimer()
      this.release()
      return
    }
    this.update()
  }

  dispose(): void {
    this.disposed = true
    this.running.clear()
    this.clearReleaseTimer()
    this.release()
  }

  private get wanted(): boolean {
    return this.enabled && (this.always || this.running.size > 0)
  }

  private update(): void {
    if (this.disposed) return
    if (this.wanted) {
      this.clearReleaseTimer()
      if (!this.holding) {
        this.holding = true
        this.hold.start()
      }
      return
    }
    if (!this.holding || this.releaseTimer) return
    if (this.releaseDelayMs <= 0) {
      this.release()
      return
    }
    this.releaseTimer = setTimeout(() => {
      this.releaseTimer = undefined
      if (!this.wanted) this.release()
    }, this.releaseDelayMs)
    // Never keep the host process alive just to release the hold.
    this.releaseTimer.unref?.()
  }

  private release(): void {
    if (!this.holding) return
    this.holding = false
    this.hold.stop()
  }

  private clearReleaseTimer(): void {
    if (this.releaseTimer) {
      clearTimeout(this.releaseTimer)
      this.releaseTimer = undefined
    }
  }
}
