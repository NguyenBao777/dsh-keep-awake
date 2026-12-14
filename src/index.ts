import type { Context, Volatile } from '@deepseek-ai/cordis'
import Schema from '@deepseek-ai/schemastery'
import { AwakeController, type AgentStatus } from './controller.js'
import { ProcessInhibitor, type Spawn } from './inhibitor.js'

export { AwakeController } from './controller.js'
export { buildInhibitCommand, ProcessInhibitor } from './inhibitor.js'

export const name = 'dsh-keep-awake'

export interface Config {
  /**
   * The on/off switch shown in Settings → General. Volatile, so flipping it
   * applies at once without reloading the plugin.
   */
  enabled: Volatile<boolean>
  /**
   * Off (default): hold for as long as the switch is on, like a desktop
   * keep-awake toggle. On: hold only while an agent is working.
   * Replaces the 0.2 `mode` key, so a stale `mode: while-running` saved in a
   * profile no longer changes the behaviour.
   */
  onlyWhileAgentRuns: boolean
  /** Also keep the display on, not just prevent system sleep. */
  keepDisplayAwake: boolean
  /** With `onlyWhileAgentRuns`: how long to keep holding after the last agent goes idle. */
  releaseDelayMs: number
}

export const Config: Schema<Config> = Schema.object({
  enabled: Schema.boolean().default(true).volatile(),
  onlyWhileAgentRuns: Schema.boolean().default(false),
  keepDisplayAwake: Schema.boolean().default(false),
  releaseDelayMs: Schema.natural().default(60_000),
}) as unknown as Schema<Config>

interface AgentPayload {
  agent: object
  status?: AgentStatus
}

/** Test seam: override the platform and process spawner. */
export interface Internals {
  platform?: NodeJS.Platform
  spawn?: Spawn
}

/** Read the switch; outside Loader a volatile field arrives as a plain value. */
function readEnabled(value: Volatile<boolean> | boolean | undefined): boolean {
  const current = typeof value === 'object' && value !== null && 'get' in value ? value.get() : value
  return current !== false
}

export function apply(ctx: Context, config: Config, internals: Internals = {}) {
  const logger = ctx.logger(name)
  const inhibitor = new ProcessInhibitor(
    internals.platform ?? process.platform,
    { pid: process.pid, keepDisplayAwake: config.keepDisplayAwake },
    logger,
    internals.spawn,
  )

  const controller = new AwakeController(inhibitor, {
    releaseDelayMs: config.releaseDelayMs,
    always: !config.onlyWhileAgentRuns,
    enabled: readEnabled(config.enabled),
  })
  ctx.effect(() => () => controller.dispose())

  // `agent/status`, `agent/disposed` (@deepseek-ai/dsh-agent) and
  // `loader/volatile-update` (Loader) are listened to untyped so this package
  // does not pin those packages' versions.
  const on = ctx.on.bind(ctx) as unknown as (name: string, listener: (payload: AgentPayload) => void) => void
  on('agent/status', ({ agent, status }) => {
    if (status === 'running' || status === 'idle') controller.setStatus(agent, status)
  })
  on('agent/disposed', ({ agent }) => controller.remove(agent))
  on('loader/volatile-update', () => controller.setEnabled(readEnabled(config.enabled)))
}
