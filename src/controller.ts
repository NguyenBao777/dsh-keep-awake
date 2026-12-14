/** Something that can hold the machine awake. Both calls must be idempotent. */
export interface AwakeHold {
  start(): void
  stop(): void
}

export type AgentStatus = 'idle' | 'running'

/**
 * Tracks which agents are running and holds the machine awake while at least
 * one is. Releasing is delayed by `releaseDelayMs` so short gaps between turns
 * (or a follow-up message typed right after a reply) do not let it sleep.
 */
export class AwakeController {
  private readonly running = new Set<object>()
  private releaseTimer: ReturnType<typeof setTimeout> | undefined
  private holding = false
  private disposed = false

  constructor(
    private readonly hold: AwakeHold,
    private readonly releaseDelayMs: number,
  ) {}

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

  dispose(): void {
    this.disposed = true
    this.running.clear()
    this.clearReleaseTimer()
    if (this.holding) {
      this.holding = false
      this.hold.stop()
    }
  }

  private update(): void {
    if (this.disposed) return
    if (this.running.size > 0) {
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
      this.release()
    }, this.releaseDelayMs)
    // Never keep the host process alive just to release the hold.
    this.releaseTimer.unref?.()
  }

  private release(): void {
    if (this.running.size > 0 || !this.holding) return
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
