import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildClickyCss, buildClickyVars, defaultClickyConfig, migrateLegacyClickyConfig } from '../lib/clicky-button.js';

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

// Owner decision "Follow the face": the generator app must not seed explicit
// silver frame colours, so the library derives the frame from the face.
describe('generator frame follows the face', () => {
  const FRAME_KEYS = ['frameColorHi', 'frameColor', 'frameColorLo'];
  const silver = FRAME_KEYS.map(k => defaultClickyConfig[k]);
  const seedBlock = appJs.match(/const state = \{[\s\S]*?\n\};/)[0];

  it('the app seed carries no explicit silver frame keys', () => {
    expect(seedBlock).not.toMatch(/\.\.\.defaultClickyConfig/);
    for (const k of FRAME_KEYS) expect(seedBlock).not.toMatch(new RegExp(`\\b${k}\\s*:`));
    // The three frame colour inputs must not hard-code the silver values.
    const frameInputs = [...indexHtml.matchAll(/<input type="color" id="btn-frame-color(?:-hi|-lo)?" value="(#[0-9a-fA-F]{6})"/g)].map(m => m[1].toLowerCase());
    expect(frameInputs).toHaveLength(3);
    for (const hex of silver) expect(frameInputs).not.toContain(hex);
  });

  it("the app's default face produces the library's derived frame, not silver", () => {
    const face = appJs.match(/const CONFIGURATOR_DEFAULT = \{[\s\S]*?faceColor:\s*'(#[0-9a-fA-F]{6})'/)[1];
    const vars = buildClickyVars({ faceColor: face });
    const derived = [vars['--frame-color-hi'], vars['--frame-color'], vars['--frame-color-lo']];
    expect(derived).not.toEqual(silver);
    // Same value the app computes for its seed: the seed has no frame keys.
    const seed = { ...defaultClickyConfig, faceColor: face };
    for (const k of FRAME_KEYS) delete seed[k];
    const seedVars = buildClickyVars(seed);
    expect([seedVars['--frame-color-hi'], seedVars['--frame-color'], seedVars['--frame-color-lo']]).toEqual(derived);
  });
});
