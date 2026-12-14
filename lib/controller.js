/**
 * Tracks which agents are running and holds the machine awake while the
 * switch is on and at least one agent runs (or always, in `always` mode).
 * Releasing after the last agent goes idle is delayed by `releaseDelayMs` so
 * short gaps between turns do not let the machine sleep. Turning the switch
 * off releases at once.
 */
export class AwakeController {
    hold;
    running = new Set();
    releaseDelayMs;
    always;
    releaseTimer;
    enabled;
    holding = false;
    disposed = false;
    constructor(hold, options) {
        this.hold = hold;
        this.releaseDelayMs = options.releaseDelayMs;
        this.always = options.always ?? false;
        this.enabled = options.enabled ?? true;
        this.update();
    }
    get isHolding() {
        return this.holding;
    }
    setStatus(agent, status) {
        if (status === 'running')
            this.running.add(agent);
        else
            this.running.delete(agent);
        this.update();
    }
    /** Forget an agent that went away without reporting `idle`. */
    remove(agent) {
        this.running.delete(agent);
        this.update();
    }
    setEnabled(enabled) {
        if (this.enabled === enabled)
            return;
        this.enabled = enabled;
        if (!enabled) {
            this.clearReleaseTimer();
            this.release();
            return;
        }
        this.update();
    }
    dispose() {
        this.disposed = true;
        this.running.clear();
        this.clearReleaseTimer();
        this.release();
    }
    get wanted() {
        return this.enabled && (this.always || this.running.size > 0);
    }
    update() {
        if (this.disposed)
            return;
        if (this.wanted) {
            this.clearReleaseTimer();
            if (!this.holding) {
                this.holding = true;
                this.hold.start();
            }
            return;
        }
        if (!this.holding || this.releaseTimer)
            return;
        if (this.releaseDelayMs <= 0) {
            this.release();
            return;
        }
        this.releaseTimer = setTimeout(() => {
            this.releaseTimer = undefined;
            if (!this.wanted)
                this.release();
        }, this.releaseDelayMs);
        // Never keep the host process alive just to release the hold.
        this.releaseTimer.unref?.();
    }
    release() {
        if (!this.holding)
            return;
        this.holding = false;
        this.hold.stop();
    }
    clearReleaseTimer() {
        if (this.releaseTimer) {
            clearTimeout(this.releaseTimer);
            this.releaseTimer = undefined;
        }
    }
}
