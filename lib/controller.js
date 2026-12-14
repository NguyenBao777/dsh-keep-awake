/**
 * Tracks which agents are running and holds the machine awake while at least
 * one is. Releasing is delayed by `releaseDelayMs` so short gaps between turns
 * (or a follow-up message typed right after a reply) do not let it sleep.
 */
export class AwakeController {
    hold;
    releaseDelayMs;
    running = new Set();
    releaseTimer;
    holding = false;
    disposed = false;
    constructor(hold, releaseDelayMs) {
        this.hold = hold;
        this.releaseDelayMs = releaseDelayMs;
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
    dispose() {
        this.disposed = true;
        this.running.clear();
        this.clearReleaseTimer();
        if (this.holding) {
            this.holding = false;
            this.hold.stop();
        }
    }
    update() {
        if (this.disposed)
            return;
        if (this.running.size > 0) {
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
            this.release();
        }, this.releaseDelayMs);
        // Never keep the host process alive just to release the hold.
        this.releaseTimer.unref?.();
    }
    release() {
        if (this.running.size > 0 || !this.holding)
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
