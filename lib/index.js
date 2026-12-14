import Schema from '@deepseek-ai/schemastery';
import { AwakeController } from './controller.js';
import { ProcessInhibitor } from './inhibitor.js';
export { AwakeController } from './controller.js';
export { buildInhibitCommand, ProcessInhibitor } from './inhibitor.js';
export const name = 'dsh-keep-awake';
export const Config = Schema.object({
    mode: Schema.union(['while-running', 'always']).default('while-running'),
    keepDisplayAwake: Schema.boolean().default(false),
    releaseDelayMs: Schema.natural().default(60_000),
});
export function apply(ctx, config, internals = {}) {
    const logger = ctx.logger(name);
    const inhibitor = new ProcessInhibitor(internals.platform ?? process.platform, { pid: process.pid, keepDisplayAwake: config.keepDisplayAwake }, logger, internals.spawn);
    if (config.mode === 'always') {
        ctx.effect(() => {
            inhibitor.start();
            return () => inhibitor.stop();
        });
        return;
    }
    const controller = new AwakeController(inhibitor, config.releaseDelayMs);
    ctx.effect(() => () => controller.dispose());
    // `agent/status` and `agent/disposed` come from @deepseek-ai/dsh-agent. They
    // are listened to untyped so this package does not pin that package version.
    const on = ctx.on.bind(ctx);
    on('agent/status', ({ agent, status }) => {
        if (status === 'running' || status === 'idle')
            controller.setStatus(agent, status);
    });
    on('agent/disposed', ({ agent }) => controller.remove(agent));
}
