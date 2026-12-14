/** Something that can hold the machine awake. Both calls must be idempotent. */
export interface AwakeHold {
    start(): void;
    stop(): void;
}
export type AgentStatus = 'idle' | 'running';
/**
 * Tracks which agents are running and holds the machine awake while at least
 * one is. Releasing is delayed by `releaseDelayMs` so short gaps between turns
 * (or a follow-up message typed right after a reply) do not let it sleep.
 */
export declare class AwakeController {
    private readonly hold;
    private readonly releaseDelayMs;
    private readonly running;
    private releaseTimer;
    private holding;
    private disposed;
    constructor(hold: AwakeHold, releaseDelayMs: number);
    get isHolding(): boolean;
    setStatus(agent: object, status: AgentStatus): void;
    /** Forget an agent that went away without reporting `idle`. */
    remove(agent: object): void;
    dispose(): void;
    private update;
    private release;
    private clearReleaseTimer;
}
