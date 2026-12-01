import { describe, it, expect } from 'vitest';
import { buildClickyHtml, buildClickyCss, defaultClickyConfig } from '../lib/clicky-button.js';
import { ClickyConfigSchema } from './clicky-config.schema.js';
import { ELEMENT_ANNOTATIONS, KEYFRAME_GROUPS } from '../scripts/artifact-annotations.mjs';

// #1 labelDepth, #2 iconDepth, #3 toggleGlow / hoverFlash / faceSweep.
// Every key defaults flat or off (D3).

const NEW_KEYS = {
  labelDepth: 'flat',
  iconDepth: 'flat',
  toggleGlow: false,
  hoverFlash: false,
  faceSweep: false,
};

describe('depth + state effects: defaults', () => {
  it('every new key exists with a flat/off default', () => {
    for (const [k, v] of Object.entries(NEW_KEYS)) expect(defaultClickyConfig[k], k).toBe(v);
  });

  it('default output carries none of the new rules or nodes', () => {
    const html = buildClickyHtml({ label: 'P', config: { mode: 'toggle' } });
    expect(html).not.toContain('btn-face-sweep');
    const css = buildClickyCss();
    for (const s of ['Label depth', 'Icon depth', 'Toggle glow', 'Hover flash', 'Face sweep',
      'clicky-hover-flash', 'clicky-face-sweep']) {
      expect(css, s).not.toContain(s);
    }
  });

  it('the strict schema and validation accept the keys and reject bad values', () => {
    expect(ClickyConfigSchema.safeParse(defaultClickyConfig).success).toBe(true);
    for (const k of ['labelDepth', 'iconDepth']) {
      for (const v of ['flat', 'engraved', 'raised']) {
        expect(ClickyConfigSchema.shape[k].safeParse(v).success).toBe(true);
      }
      expect(ClickyConfigSchema.shape[k].safeParse('embossed').success).toBe(false);
      expect(() => buildClickyCss({ [k]: 'embossed' })).toThrow(`"${k}" must be one of`);
    }
    for (const k of ['toggleGlow', 'hoverFlash', 'faceSweep']) {
      expect(ClickyConfigSchema.shape[k].safeParse(true).success).toBe(true);
      expect(ClickyConfigSchema.shape[k].safeParse('yes').success).toBe(false);
      expect(() => buildClickyCss({ [k]: 'yes' })).toThrow(`"${k}" expected boolean`);
    }
  });

  it('the new node and keyframes are annotated in the artifact registry', () => {
    expect(ELEMENT_ANNOTATIONS['btn-face-sweep']).toBeTruthy();
    const names = Object.values(KEYFRAME_GROUPS).flatMap(g => g.names);
    expect(names).toContain('clicky-hover-flash');
    expect(names).toContain('clicky-face-sweep');
  });
});

const ruleAfter = (css, marker) => {
  const i = css.indexOf(marker);
  expect(i, marker).toBeGreaterThan(-1);
  return css.slice(i, css.indexOf('\n\n', i) === -1 ? undefined : css.indexOf('\n\n', i));
};

describe('#1 labelDepth', () => {
  it("'engraved' puts a dark-above, light-below text-shadow on .btn-label only", () => {
    const rule = ruleAfter(buildClickyCss({ labelDepth: 'engraved' }), '/* Label depth (#1)');
    expect(rule).toContain('.btn-label {');
    expect(rule).not.toContain('.btn-icon');
    expect(rule).toMatch(/text-shadow: 0 -1px 1px rgb\(0 0 0 \/ [\d.]+\), 0 1px 0 rgb\(255 255 255 \/ [\d.]+\);/);
  });
  it("'raised' inverts it: light above, dark below", () => {
    const rule = ruleAfter(buildClickyCss({ labelDepth: 'raised' }), '/* Label depth (#1)');
    expect(rule).toMatch(/text-shadow: 0 -1px 0 rgb\(255 255 255 \/ [\d.]+\), 0 1px 1px rgb\(0 0 0 \/ [\d.]+\);/);
  });
});

describe('#2 iconDepth', () => {
  it("'engraved' chains two drop-shadows on .btn-icon only", () => {
    const rule = ruleAfter(buildClickyCss({ iconDepth: 'engraved' }), '/* Icon depth (#2)');
    expect(rule).toContain('.btn-icon {');
    expect(rule).not.toContain('.btn-label');
    expect(rule).not.toContain('text-shadow');
    expect(rule).toMatch(/filter: drop-shadow\(0 -1px 1px rgb\(0 0 0 \/ [\d.]+\)\) drop-shadow\(0 1px 0 rgb\(255 255 255 \/ [\d.]+\)\);/);
  });
  it("'raised' inverts it", () => {
    const rule = ruleAfter(buildClickyCss({ iconDepth: 'raised' }), '/* Icon depth (#2)');
    expect(rule).toMatch(/filter: drop-shadow\(0 -1px 0 rgb\(255 255 255 \/ [\d.]+\)\) drop-shadow\(0 1px 1px rgb\(0 0 0 \/ [\d.]+\)\);/);
  });
  it('is independent of labelDepth', () => {
    const css = buildClickyCss({ iconDepth: 'raised' });
    expect(css).not.toContain('/* Label depth (#1)');
    const both = buildClickyCss({ iconDepth: 'raised', labelDepth: 'engraved' });
    expect(both).toContain('/* Label depth (#1)');
    expect(both).toContain('/* Icon depth (#2)');
  });
});

describe('#3 state effects', () => {
  it('toggleGlow glows the face-top only when checked, with no animation', () => {
    const html = buildClickyHtml({ label: 'T', config: { mode: 'toggle', toggleGlow: true } });
    expect(html).toContain('btn-face-top');
    const css = buildClickyCss({ mode: 'toggle', toggleGlow: true });
    const rule = ruleAfter(css, '/* Toggle glow (#3)');
    expect(rule).toContain('.clicky-toggle:has(input:checked) .btn-face-top');
    expect(rule).toContain('box-shadow: inset');
    expect(rule).not.toContain('animation');
    expect(rule).not.toContain('transition');
  });

  it('hoverFlash animates .btn-face-top on pointer hover only, under no-preference', () => {
    const css = buildClickyCss({ hoverFlash: true });
    const i = css.indexOf('/* Hover flash (#3)');
    expect(i).toBeGreaterThan(-1);
    const block = css.slice(i, css.indexOf('@keyframes clicky-hover-flash', i));
    expect(block).toContain('@media (hover: hover) and (prefers-reduced-motion: no-preference)');
    expect(block).toContain(':hover .btn-face-top');
    expect(block).toContain('animation: clicky-hover-flash');
    expect(css).toMatch(/^@keyframes clicky-hover-flash/m);
  });

  it('faceSweep emits a clipped sweep node inside the face-top, animated on hover only', () => {
    const html = buildClickyHtml({ label: 'S', config: { faceSweep: true } });
    expect(html).toContain('<span class="btn-face-top" aria-hidden="true"><span class="btn-face-sweep"></span></span>');
    const css = buildClickyCss({ faceSweep: true });
    const i = css.indexOf('/* Face sweep (#3)');
    expect(i).toBeGreaterThan(-1);
    const block = css.slice(i, css.indexOf('@keyframes clicky-face-sweep', i));
    expect(block).toContain('overflow: hidden;');
    expect(block).toContain('border-radius: inherit;');
    expect(block).toContain('@media (hover: hover) and (prefers-reduced-motion: no-preference)');
    expect(block).toContain('animation: clicky-face-sweep');
    expect(css).toMatch(/^@keyframes clicky-face-sweep/m);
  });

  it('each effect is independent', () => {
    const g = buildClickyCss({ mode: 'toggle', toggleGlow: true });
    expect(g).not.toContain('Hover flash');
    expect(g).not.toContain('Face sweep');
    const all = buildClickyCss({ mode: 'toggle', toggleGlow: true, hoverFlash: true, faceSweep: true });
    for (const s of ['Toggle glow', 'Hover flash', 'Face sweep']) expect(all).toContain(s);
  });

  it('no state effect adds a transition to the face press-darken', () => {
    const base = buildClickyCss();
    const all = buildClickyCss({ toggleGlow: true, hoverFlash: true, faceSweep: true });
    const count = s => (s.match(/transition:/g) || []).length;
    expect(count(all)).toBe(count(base));
  });
});
