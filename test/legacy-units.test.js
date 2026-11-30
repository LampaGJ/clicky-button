import { describe, it, expect } from 'vitest';
import {
  buildClickyCss,
  buildClickyVars,
  defaultClickyConfig,
  migrateLegacyClickyConfig,
} from '../lib/clicky-button.js';
import { ClickyConfigSchema } from './clicky-config.schema.js';

// Issue #97: frameWidth / iconInset / iconGap (px) became frameWidthRatio /
// iconInsetRatio (% of containerWidth) and iconGapEm (em of the label font).
// A saved px payload must never be read as a ratio: the builders reject the
// old keys loudly, and migrateLegacyClickyConfig converts them explicitly.
describe('legacy px payloads (issue #97)', () => {
  it('a saved frameWidth:14 is rejected by the builders, naming the new key', () => {
    expect(() => buildClickyCss({ frameWidth: 14 })).toThrowError(/frameWidth.*frameWidthRatio/);
    expect(() => buildClickyVars({ iconInset: 12 })).toThrowError(/iconInset.*iconInsetRatio/);
    expect(() => buildClickyVars({ iconGap: 8 })).toThrowError(/iconGap.*iconGapEm/);
  });

  it('a saved frameWidth:14 is rejected by the Zod schema (strict, never stripped)', () => {
    expect(ClickyConfigSchema.safeParse({ ...defaultClickyConfig, frameWidth: 14 }).success).toBe(false);
  });

  it('migrateLegacyClickyConfig converts frameWidth:14 px to a ratio of that config\'s own width', () => {
    const out = migrateLegacyClickyConfig({ containerWidth: 400, frameWidth: 14 });
    expect(out).not.toHaveProperty('frameWidth');
    expect(out.frameWidthRatio).toBeCloseTo(3.5, 6);
    // Default width (180) when the payload carries none.
    expect(migrateLegacyClickyConfig({ frameWidth: 14 }).frameWidthRatio).toBeCloseTo(14 / 180 * 100, 6);
  });

  it('migrated frameWidth:14 renders the same 14px frame, not 14%', () => {
    const v = buildClickyVars(migrateLegacyClickyConfig({ frameWidth: 14 }));
    expect(v['--frame-width']).toBe('14px');
  });

  it('migrates iconInset (px -> % of width) and iconGap (px -> em of the auto font)', () => {
    const out = migrateLegacyClickyConfig({ containerWidth: 200, containerHeight: 100, iconInset: 10, iconGap: 8 });
    expect(out.iconInsetRatio).toBeCloseTo(5, 6);
    // auto font = min(200*0.08, 100*0.22) = 16px -> 8px = 0.5em
    expect(out.iconGapEm).toBeCloseTo(0.5, 6);
    const out2 = migrateLegacyClickyConfig({ containerWidth: 200, fontSizeRatio: 10, iconGap: 10 });
    expect(out2.iconGapEm).toBeCloseTo(0.5, 6); // font = 20px
  });

  it('refuses a payload carrying both the old and the new key (ambiguous)', () => {
    expect(() => migrateLegacyClickyConfig({ frameWidth: 14, frameWidthRatio: 3 })).toThrow(TypeError);
  });

  it('leaves a new-unit payload untouched', () => {
    const cfg = { frameWidthRatio: 4, iconGapEm: 0.4 };
    expect(migrateLegacyClickyConfig(cfg)).toEqual(cfg);
  });

  it('iconGapEm emits em and iconInsetRatio goes live in the cq block', () => {
    const v = buildClickyVars({ iconGapEm: 0.5 });
    expect(v['--icon-gap']).toBe('0.5em');
    const css = buildClickyCss({ iconName: 'send', iconPlacement: 'edge', iconInsetRatio: 5 });
    expect(css).toMatch(/--icon-inset: calc\(var\(--container-width\) \* 0\.05\);/);
  });
});
