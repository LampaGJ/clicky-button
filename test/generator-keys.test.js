import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildClickyCss, defaultClickyConfig, migrateLegacyClickyConfig } from '../lib/clicky-button.js';

// Issue #97: the generator UI (app.js + index.html) must drive only live keys.
// app.js needs a DOM to run, so this reads its source headlessly.
const appJs = readFileSync(new URL('../app.js', import.meta.url), 'utf8');
const indexHtml = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

describe('generator keys (issue #97)', () => {
  it('every wired control state key exists in defaultClickyConfig', () => {
    const keys = [...appJs.matchAll(/wire(?:RangeNum|Select|Color|Checkbox|Text)\([^)]*?'(\w+)'\s*(?:,|\))/g)].map(m => m[1]);
    const ratioKeys = ['frameWidthRatio', 'iconInsetRatio', 'iconGapEm'];
    for (const k of ratioKeys) expect(keys).toContain(k);
    for (const k of ratioKeys) expect(k in defaultClickyConfig).toBe(true);
  });

  it('no control references a removed px key', () => {
    for (const src of [appJs, indexHtml]) {
      expect(src).not.toMatch(/\b(frameWidth|iconInset|iconGap)\b(?!Ratio|Em)/);
    }
  });

  it('slider bounds cover the defaults', () => {
    const bounds = id => {
      const m = indexHtml.match(new RegExp(`id="${id}" min="([\\d.]+)" max="([\\d.]+)"`));
      return [+m[1], +m[2]];
    };
    for (const [id, key] of [['btn-frame-width', 'frameWidthRatio'], ['btn-icon-inset', 'iconInsetRatio'], ['btn-icon-gap', 'iconGapEm']]) {
      const [lo, hi] = bounds(id);
      expect(defaultClickyConfig[key]).toBeGreaterThanOrEqual(lo);
      expect(defaultClickyConfig[key]).toBeLessThanOrEqual(hi);
    }
  });

  it('a pre-#97 saved style opens after migration and builds', () => {
    const saved = { ...defaultClickyConfig };
    delete saved.frameWidthRatio; delete saved.iconInsetRatio; delete saved.iconGapEm;
    Object.assign(saved, { containerWidth: 400, frameWidth: 14, iconInset: 12, iconGap: 8 });
    const css = buildClickyCss(migrateLegacyClickyConfig(saved));
    expect(css).toContain('--frame-width: 14px;');
    expect(css).not.toContain('NaN');
  });
});
