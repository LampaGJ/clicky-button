import { describe, it, expect } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

// Issue #103: the committed .d.ts files are generated from the JSDoc.
// The drift test regenerates them and fails if they differ from lib/.
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const tscBin = require.resolve('typescript/bin/tsc');
const tsxNode = process.execPath;

function tsc(args, cwd = root) {
  return spawnSync(tsxNode, [tscBin, ...args], { cwd, encoding: 'utf8' });
}

describe('TypeScript declarations (issue #103)', () => {
  it('committed lib/*.d.ts match a fresh build (drift gate)', () => {
    const out = mkdtempSync(join(tmpdir(), 'clicky-dts-'));
    const r = tsc(['-p', 'tsconfig.json', '--outDir', out]);
    expect(r.status, r.stdout + r.stderr).toBe(0);
    for (const f of ['clicky-button.d.ts', 'clicky-button-enhancer.d.ts']) {
      const fresh = readFileSync(join(out, f), 'utf8');
      const committed = readFileSync(join(root, 'lib', f), 'utf8');
      expect(committed, `${f} is stale: run npm run build:types`).toBe(fresh);
    }
  });

  it('a consumer file using the public API type-checks under moduleResolution bundler', () => {
    const r = tsc(['--noEmit', '--strict', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext',
      '--moduleResolution', 'bundler', '--lib', 'es2022,dom', 'test/types/consumer-ok.ts']);
    expect(r.status, r.stdout + r.stderr).toBe(0);
  });

  it('a consumer that assigns a wrong type to a ClickyConfig key fails tsc', () => {
    const r = tsc(['--noEmit', '--strict', '--skipLibCheck', '--target', 'es2022', '--module', 'esnext',
      '--moduleResolution', 'bundler', '--lib', 'es2022,dom', 'test/types/consumer-bad.ts']);
    expect(r.status).not.toBe(0);
    expect(r.stdout).toMatch(/TS2322/);
  });
});
