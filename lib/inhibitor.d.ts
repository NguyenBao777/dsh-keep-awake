import { type ChildProcess } from 'node:child_process';
import type { AwakeHold } from './controller.js';
export interface InhibitCommand {
    command: string;
    args: string[];
}
export interface InhibitOptions {
    /** Host process id; the helper exits on its own once this process is gone. */
    pid: number;
    /** Also keep the display from turning off. */
    keepDisplayAwake: boolean;
}
/**
 * Build the OS helper command that keeps the machine awake for as long as the
 * helper runs. Every helper also watches `pid`, so a crashed host never leaves
 * the machine stuck awake. Returns `null` on unsupported platforms.
 */
export declare function buildInhibitCommand(platform: NodeJS.Platform, options: InhibitOptions): InhibitCommand | null;
export interface Logger {
    info(format: any, ...param: any[]): void;
    warn(format: any, ...param: any[]): void;
    debug(format: any, ...param: any[]): void;
}
export type Spawn = (command: string, args: string[]) => ChildProcess;
/** Holds the machine awake by running the platform helper while started. */
export declare class ProcessInhibitor implements AwakeHold {
    private readonly logger;
    private readonly spawnFn;
    private child;
    private readonly command;
    private wanted;
    private restartTimer;
    private restartDelayMs;
    constructor(platform: NodeJS.Platform, options: InhibitOptions, logger: Logger, spawnFn?: Spawn);
    get active(): boolean;
    start(): void;
    private spawnHelper;
    stop(): void;
    /** Keep trying while the hold is wanted, so one helper failure does not let the machine sleep for good. */
    private scheduleRestart;
    private clearRestart;
}
