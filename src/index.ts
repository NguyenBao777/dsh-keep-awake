import type { Context } from '@deepseek-ai/cordis'
import Schema from '@deepseek-ai/schemastery'
import { AwakeController, type AgentStatus } from './controller.js'
import { ProcessInhibitor, type Spawn } from './inhibitor.js'

export { AwakeController } from './controller.js'
export { buildInhibitCommand, ProcessInhibitor } from './inhibitor.js'

export const name = 'dsh-keep-awake'

export interface Config {
  /** `while-running`: only while an agent is working. `always`: as long as the plugin is loaded. */
  mode: 'while-running' | 'always'
  /** Also keep the display on, not just prevent system sleep. */
  keepDisplayAwake: boolean
  /** How long to keep holding after the last agent goes idle. */
  releaseDelayMs: number
}

export const Config: Schema<Config> = Schema.object({
  mode: Schema.union(['while-running', 'always']).default('while-running'),
  keepDisplayAwake: Schema.boolean().default(false),
  releaseDelayMs: Schema.natural().default(60_000),
})

interface AgentPayload {
  agent: object
  status?: AgentStatus
}

/** Test seam: override the platform and process spawner. */
export interface Internals {
  platform?: NodeJS.Platform
  spawn?: Spawn
}

export function apply(ctx: Context, config: Config, internals: Internals = {}) {
  const logger = ctx.logger(name)
  const inhibitor = new ProcessInhibitor(
    internals.platform ?? process.platform,
    { pid: process.pid, keepDisplayAwake: config.keepDisplayAwake },
    logger,
    internals.spawn,
  )

  if (config.mode === 'always') {
    ctx.effect(() => {
      inhibitor.start()
      return () => inhibitor.stop()
    })
    return
  }

  const controller = new AwakeController(inhibitor, config.releaseDelayMs)
  ctx.effect(() => () => controller.dispose())

  // `agent/status` and `agent/disposed` come from @deepseek-ai/dsh-agent. They
  // are listened to untyped so this package does not pin that package version.
  const on = ctx.on.bind(ctx) as unknown as (name: string, listener: (payload: AgentPayload) => void) => void
  on('agent/status', ({ agent, status }) => {
    if (status === 'running' || status === 'idle') controller.setStatus(agent, status)
  })
  on('agent/disposed', ({ agent }) => controller.remove(agent))
}
