import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'

const root = fileURLToPath(new URL('..', import.meta.url))

// lib/ is committed so the plugin installs from Git without a build step; a
// stale lib/ ships old code even when every src/ test passes.
describe('lib/', () => {
  it('matches a fresh build of src/', () => {
    const out = mkdtempSync(join(tmpdir(), 'keep-awake-lib-'))
    try {
      execFileSync(join(root, 'node_modules/.bin/tsc'), ['-p', 'tsconfig.build.json', '--outDir', out], { cwd: root })
      const files = readdirSync(out).sort()
      expect(readdirSync(join(root, 'lib')).sort()).toEqual(files)
      for (const file of files) {
        expect(readFileSync(join(root, 'lib', file), 'utf8'), `lib/${file} is stale: run pnpm run build`).toBe(readFileSync(join(out, file), 'utf8'))
      }
    } finally {
      rmSync(out, { recursive: true, force: true })
    }
  }, 60_000)
})
