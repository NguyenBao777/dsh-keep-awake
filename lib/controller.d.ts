/** Something that can hold the machine awake. Both calls must be idempotent. */
export interface AwakeHold {
    start(): void;
    stop(): void;
}
export type AgentStatus = 'idle' | 'running';
export interface AwakeControllerOptions {
    /** How long to keep holding after the last agent goes idle. */
    releaseDelayMs: number;
    /** Hold whenever enabled, whether or not an agent is running. */
    always?: boolean;
    /** Initial state of the user's on/off switch. */
    enabled?: boolean;
}
/**
 * Tracks which agents are running and holds the machine awake while the
 * switch is on and at least one agent runs (or always, in `always` mode).
 * Releasing after the last agent goes idle is delayed by `releaseDelayMs` so
 * short gaps between turns do not let the machine sleep. Turning the switch
 * off releases at once.
 */
export declare class AwakeController {
    private readonly hold;
    private readonly running;
    private readonly releaseDelayMs;
    private readonly always;
    private releaseTimer;
    private enabled;
    private holding;
    private disposed;
    constructor(hold: AwakeHold, options: AwakeControllerOptions);
    get isHolding(): boolean;
    setStatus(agent: object, status: AgentStatus): void;
    /** Forget an agent that went away without reporting `idle`. */
    remove(agent: object): void;
    setEnabled(enabled: boolean): void;
    dispose(): void;
    private get wanted();
    private update;
    private release;
    private clearReleaseTimer;
}
