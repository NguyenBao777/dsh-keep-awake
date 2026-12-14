import { spawn, type ChildProcess } from 'node:child_process'
import type { AwakeHold } from './controller.js'

export interface InhibitCommand {
  command: string
  args: string[]
}

export interface InhibitOptions {
  /** Host process id; the helper exits on its own once this process is gone. */
  pid: number
  /** Also keep the display from turning off. */
  keepDisplayAwake: boolean
}

// SetThreadExecutionState flags.
const ES_CONTINUOUS = 0x80000000
const ES_SYSTEM_REQUIRED = 0x00000001
const ES_DISPLAY_REQUIRED = 0x00000002

/**
 * Build the OS helper command that keeps the machine awake for as long as the
 * helper runs. Every helper also watches `pid`, so a crashed host never leaves
 * the machine stuck awake. Returns `null` on unsupported platforms.
 */
export function buildInhibitCommand(platform: NodeJS.Platform, options: InhibitOptions): InhibitCommand | null {
  const pid = Math.trunc(options.pid)
  if (!Number.isSafeInteger(pid) || pid <= 0) throw new RangeError(`invalid pid: ${options.pid}`)

  switch (platform) {
    case 'darwin':
      return {
        command: 'caffeinate',
        args: [options.keepDisplayAwake ? '-di' : '-i', '-w', String(pid)],
      }
    case 'linux':
      return {
        command: 'systemd-inhibit',
        args: [
          `--what=${options.keepDisplayAwake ? 'idle:sleep' : 'sleep'}`,
          '--who=dsh-keep-awake',
          '--why=DeepSeek Harness keep-awake is on',
          '--mode=block',
          'sh', '-c', `while kill -0 ${pid} 2>/dev/null; do sleep 5; done`,
        ],
      }
    case 'win32': {
      const flags = (ES_CONTINUOUS | ES_SYSTEM_REQUIRED | (options.keepDisplayAwake ? ES_DISPLAY_REQUIRED : 0)) >>> 0
      // Any failure must end the helper: a helper that keeps looping after
      // Add-Type or the API call failed looks alive but holds nothing.
      const script = [
        `$ErrorActionPreference = 'Stop'`,
        `Add-Type -Namespace DshKeepAwake -Name Native -MemberDefinition '[DllImport("kernel32.dll")] public static extern uint SetThreadExecutionState(uint esFlags);'`,
        `if ([DshKeepAwake.Native]::SetThreadExecutionState([uint32]${flags}) -eq 0) { [Console]::Error.WriteLine('SetThreadExecutionState failed'); exit 1 }`,
        `while (Get-Process -Id ${pid} -ErrorAction SilentlyContinue) { Start-Sleep -Seconds 5 }`,
      ].join('; ')
      return {
        command: 'powershell.exe',
        args: ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', script],
      }
    }
    default:
      return null
  }
}

export interface Logger {
  info(format: any, ...param: any[]): void
  warn(format: any, ...param: any[]): void
  debug(format: any, ...param: any[]): void
}

export type Spawn = (command: string, args: string[]) => ChildProcess

// stderr is kept so a failing helper says why in the DSH log.
const defaultSpawn: Spawn = (command, args) => spawn(command, args, { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true })

/** Keep only the tail of the helper's stderr. */
const STDERR_LIMIT = 2000
/** Restart a helper that died while the hold is wanted: 30 s, doubling up to 5 min. */
const RESTART_MIN_MS = 30_000
const RESTART_MAX_MS = 300_000

/** Holds the machine awake by running the platform helper while started. */
export class ProcessInhibitor implements AwakeHold {
  private child: ChildProcess | undefined
  private readonly command: InhibitCommand | null
  private wanted = false
  private restartTimer: ReturnType<typeof setTimeout> | undefined
  private restartDelayMs = RESTART_MIN_MS

  constructor(
    platform: NodeJS.Platform,
    options: InhibitOptions,
    private readonly logger: Logger,
    private readonly spawnFn: Spawn = defaultSpawn,
  ) {
    this.command = buildInhibitCommand(platform, options)
    if (!this.command) {
      this.logger.warn('keep-awake is not supported on platform %s; the plugin does nothing', platform)
    }
  }

  get active(): boolean {
    return this.child !== undefined
  }

  start(): void {
    this.wanted = true
    this.spawnHelper()
  }

  private spawnHelper(): void {
    if (this.child || !this.command || !this.wanted) return
    this.clearRestart()
    let child: ChildProcess
    try {
      child = this.spawnFn(this.command.command, this.command.args)
    } catch (error) {
      this.logger.warn('cannot start %s: %s', this.command.command, String(error))
      this.scheduleRestart()
      return
    }
    this.child = child
    let stderr = ''
    child.stderr?.setEncoding('utf8')
    child.stderr?.on('data', (chunk: string) => { stderr = (stderr + chunk).slice(-STDERR_LIMIT) })
    child.once('error', (error) => {
      this.logger.warn('cannot start %s: %s', this.command!.command, error.message)
      if (this.child !== child) return
      this.child = undefined
      this.scheduleRestart()
    })
    child.once('exit', (code, signal) => {
      if (this.child !== child) return
      this.child = undefined
      this.logger.warn('%s exited unexpectedly (code %s, signal %s): the computer is not held awake. %s',
        this.command!.command, code, signal, stderr.trim())
      this.scheduleRestart()
    })
    this.logger.debug('holding the computer awake')
  }

  stop(): void {
    this.wanted = false
    this.clearRestart()
    this.restartDelayMs = RESTART_MIN_MS
    const child = this.child
    if (!child) return
    this.child = undefined
    child.kill()
    this.logger.debug('released the computer')
  }

  /** Keep trying while the hold is wanted, so one helper failure does not let the machine sleep for good. */
  private scheduleRestart(): void {
    if (!this.wanted || this.restartTimer) return
    const delay = this.restartDelayMs
    this.restartDelayMs = Math.min(delay * 2, RESTART_MAX_MS)
    this.logger.warn('restarting the keep-awake helper in %d s', delay / 1000)
    this.restartTimer = setTimeout(() => {
      this.restartTimer = undefined
      this.spawnHelper()
    }, delay)
    // Never keep the host process alive just to restart the helper.
    this.restartTimer.unref?.()
  }

  private clearRestart(): void {
    if (this.restartTimer) {
      clearTimeout(this.restartTimer)
      this.restartTimer = undefined
    }
  }
}
