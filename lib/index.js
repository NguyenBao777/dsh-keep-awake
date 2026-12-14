import Schema from '@deepseek-ai/schemastery';
import { AwakeController } from './controller.js';
import { ProcessInhibitor } from './inhibitor.js';
export { AwakeController } from './controller.js';
export { buildInhibitCommand, ProcessInhibitor } from './inhibitor.js';
export const name = 'dsh-keep-awake';
export const Config = Schema.object({
    enabled: Schema.boolean().default(true).volatile(),
    mode: Schema.union(['while-running', 'always']).default('while-running'),
    keepDisplayAwake: Schema.boolean().default(false),
    releaseDelayMs: Schema.natural().default(60_000),
});
/** Read the switch; outside Loader a volatile field arrives as a plain value. */
function readEnabled(value) {
    const current = typeof value === 'object' && value !== null && 'get' in value ? value.get() : value;
    return current !== false;
}
export function apply(ctx, config, internals = {}) {
    const logger = ctx.logger(name);
    const inhibitor = new ProcessInhibitor(internals.platform ?? process.platform, { pid: process.pid, keepDisplayAwake: config.keepDisplayAwake }, logger, internals.spawn);
    const controller = new AwakeController(inhibitor, {
        releaseDelayMs: config.releaseDelayMs,
        always: config.mode === 'always',
        enabled: readEnabled(config.enabled),
    });
    ctx.effect(() => () => controller.dispose());
    // `agent/status`, `agent/disposed` (@deepseek-ai/dsh-agent) and
    // `loader/volatile-update` (Loader) are listened to untyped so this package
    // does not pin those packages' versions.
    const on = ctx.on.bind(ctx);
    on('agent/status', ({ agent, status }) => {
        if (status === 'running' || status === 'idle')
            controller.setStatus(agent, status);
    });
    on('agent/disposed', ({ agent }) => controller.remove(agent));
    on('loader/volatile-update', () => controller.setEnabled(readEnabled(config.enabled)));
}
