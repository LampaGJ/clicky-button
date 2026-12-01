import { describe, it, expect } from 'vitest';
import { buildClickyHtml, buildClickyCss, defaultClickyConfig } from '../lib/clicky-button.js';
import { ClickyConfigSchema } from './clicky-config.schema.js';
import { ELEMENT_ANNOTATIONS } from '../scripts/artifact-annotations.mjs';

// #70 material overlay (`.btn-face-top::before`) and #79 wear band
// (`.btn-face-top::after`), design §1. Both default off (D3).
const FACE_TOP_SPAN = '<span class="btn-face-top" aria-hidden="true"></span>';

describe('#70 materialOverlay', () => {
  it('defaults to none and emits nothing', () => {
    expect(defaultClickyConfig.materialOverlay).toBe('none');
    const css = buildClickyCss();
    expect(css).not.toContain('.btn-face-top::before');
    expect(css).not.toContain('soft-light');
  });

  it('schema and validation take only none | brushed | grain', () => {
    for (const v of ['none', 'brushed', 'grain']) {
      expect(ClickyConfigSchema.shape.materialOverlay.safeParse(v).success).toBe(true);
    }
    expect(ClickyConfigSchema.shape.materialOverlay.safeParse('noise').success).toBe(false);
    expect(() => buildClickyCss({ materialOverlay: 'noise' })).toThrow('"materialOverlay" must be one of');
  });

  for (const kind of ['brushed', 'grain']) {
    it(`${kind}: CSS-gradient texture on .btn-face-top::before, soft-light, no SVG filter`, () => {
      expect(buildClickyHtml({ label: 'P', config: { materialOverlay: kind } })).toContain(FACE_TOP_SPAN);
      const css = buildClickyCss({ materialOverlay: kind });
      const i = css.indexOf('.btn-face-top::before {');
      expect(i).toBeGreaterThan(-1);
      const rule = css.slice(i, css.indexOf('}', i));
      expect(rule).toContain('mix-blend-mode: soft-light;');
      expect(rule).toMatch(/gradient\(/);
      expect(css).not.toContain('feTurbulence');
      expect(css).not.toMatch(/filter:\s*url\(/);
      expect(css).not.toContain('.btn-face-top::after');
    });
  }

  it('brushed and grain paint different textures', () => {
    expect(buildClickyCss({ materialOverlay: 'brushed' })).not.toBe(buildClickyCss({ materialOverlay: 'grain' }));
  });
});

describe('#79 wearBand', () => {
  it('defaults to false and emits nothing', () => {
    expect(defaultClickyConfig.wearBand).toBe(false);
    expect(buildClickyCss()).not.toContain('.btn-face-top::after');
  });

  it('schema and validation take only a boolean', () => {
    expect(ClickyConfigSchema.shape.wearBand.safeParse(true).success).toBe(true);
    expect(ClickyConfigSchema.shape.wearBand.safeParse('yes').success).toBe(false);
    expect(() => buildClickyCss({ wearBand: 'yes' })).toThrow('"wearBand" expected boolean');
  });

  it('paints a lighter band on .btn-face-top::after, its own layer', () => {
    expect(buildClickyHtml({ label: 'P', config: { wearBand: true } })).toContain(FACE_TOP_SPAN);
    const css = buildClickyCss({ wearBand: true });
    const i = css.indexOf('.btn-face-top::after {');
    expect(i).toBeGreaterThan(-1);
    const rule = css.slice(i, css.indexOf('}', i));
    expect(rule).toContain('rgb(255 255 255');
    expect(rule).toContain('pointer-events: none;');
    expect(css).not.toContain('.btn-face-top::before');
  });
});

describe('#70 #79 registry', () => {
  it('both pseudo nodes are annotated', () => {
    for (const k of ['btn-face-top::before', 'btn-face-top::after']) {
      const a = ELEMENT_ANNOTATIONS[k];
      expect(a, k).toBeTruthy();
      expect(a.displayName && a.strategicPurpose && a.tacticalObjective).toBeTruthy();
    }
  });
});
