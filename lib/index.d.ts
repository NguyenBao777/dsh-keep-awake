import type { Context, Volatile } from '@deepseek-ai/cordis';
import Schema from '@deepseek-ai/schemastery';
import { type Spawn } from './inhibitor.js';
export { AwakeController } from './controller.js';
export { buildInhibitCommand, ProcessInhibitor } from './inhibitor.js';
export declare const name = "dsh-keep-awake";
export interface Config {
    /**
     * The on/off switch shown in Settings → General. Volatile, so flipping it
     * applies at once without reloading the plugin.
     */
    enabled: Volatile<boolean>;
    /** `while-running`: only while an agent is working. `always`: as long as the switch is on. */
    mode: 'while-running' | 'always';
    /** Also keep the display on, not just prevent system sleep. */
    keepDisplayAwake: boolean;
    /** How long to keep holding after the last agent goes idle. */
    releaseDelayMs: number;
}
export declare const Config: Schema<Config>;
/** Test seam: override the platform and process spawner. */
export interface Internals {
    platform?: NodeJS.Platform;
    spawn?: Spawn;
}
export declare function apply(ctx: Context, config: Config, internals?: Internals): void;
