import { describe, it, expect } from 'vitest';
import { buildClickyHtml, buildClickyGroupHtml, buildClickyCss, defaultClickyConfig } from '../lib/clicky-button.js';
import { ClickyConfigSchema } from './clicky-config.schema.js';
import { ELEMENT_ANNOTATIONS } from '../scripts/artifact-annotations.mjs';

// Epic #56 v2 element tree, wave B (claudedocs/v2-element-tree-design.md §1,
// §2, §6): face-top children (#69, #72, #77, #78) and legend children
// (#80, #81, #83). Every key defaults off; default output must not change.

const FACE_TOP_SPAN = '<span class="btn-face-top" aria-hidden="true"></span>';
const SEG = { housingLayout: 'segmented', groupLabel: 'g', gridWrap: 'nowrap' };
const count = (s, needle) => s.split(needle).length - 1;
const COUNTER = 'skewY(calc(-1 * var(--skew-y-angle))) skewX(calc(-1 * var(--skew-x-angle)))';

const NEW_KEYS = {
  dishedTop: false,
  faceTone: 'none',
  faceToneColor: '',
  frostedCap: false,
  squashOnImpact: false,
  legendRelief: 'none',
  legendBacklit: false,
};

describe('wave B: defaults', () => {
  it('every new key exists with an off default', () => {
    for (const [k, v] of Object.entries(NEW_KEYS)) expect(defaultClickyConfig[k], k).toBe(v);
  });

  it('default output carries no face-top and no legend paint', () => {
    expect(buildClickyHtml({ label: 'P' })).not.toContain('btn-face-top');
    const css = buildClickyCss();
    expect(css).not.toContain('.btn-face-top');
    expect(css).not.toContain('text-shadow');
    expect(css).not.toContain('backdrop-filter');
  });

  it('the strict schema accepts the defaults and rejects bad values', () => {
    expect(ClickyConfigSchema.safeParse(defaultClickyConfig).success).toBe(true);
    for (const k of ['dishedTop', 'frostedCap', 'squashOnImpact', 'legendBacklit']) {
      expect(ClickyConfigSchema.shape[k].safeParse(true).success).toBe(true);
      expect(ClickyConfigSchema.shape[k].safeParse('yes').success).toBe(false);
      expect(() => buildClickyCss({ [k]: 'yes' })).toThrow(`"${k}" expected boolean`);
    }
    expect(ClickyConfigSchema.shape.faceTone.safeParse('inset-panel').success).toBe(true);
    expect(ClickyConfigSchema.shape.faceTone.safeParse('stripes').success).toBe(false);
    expect(ClickyConfigSchema.shape.legendRelief.safeParse('embossed').success).toBe(true);
    expect(ClickyConfigSchema.shape.legendRelief.safeParse('carved').success).toBe(false);
    expect(() => buildClickyCss({ faceTone: 'stripes' })).toThrow('"faceTone" must be one of');
    expect(() => buildClickyCss({ legendRelief: 'carved' })).toThrow('"legendRelief" must be one of');
  });
});

describe('wave B: .btn-face-top features', () => {
  it('#69 dishedTop moves the dish shading onto .btn-face-top', () => {
    const off = buildClickyCss({ dish: 40 });
    expect(off).not.toContain('.btn-face-top');
    const on = buildClickyCss({ dish: 40, dishedTop: true });
    const top = on.slice(on.indexOf('.btn-face-top {'));
    expect(top).toContain('rgb(0 0 0 / calc(var(--dish) * 0.55))');
    // The face itself no longer paints the dish (one place at a time).
    expect(count(on, 'calc(var(--dish) * 0.55)')).toBe(1);
    expect(buildClickyHtml({ label: 'P', config: { dishedTop: true } })).toContain(FACE_TOP_SPAN);
  });

  it('#72 faceTone two-tone and inset-panel paint on .btn-face-top', () => {
    const two = buildClickyCss({ faceTone: 'two-tone' });
    expect(two).toMatch(/\.btn-face-top \{[^}]*linear-gradient\(to bottom, transparent 50%, color-mix\(in srgb, var\(--face-color\) 70%, black\) 50%\)/);
    const panel = buildClickyCss({ faceTone: 'inset-panel', faceToneColor: '#c0392b' });
    expect(panel).toMatch(/\.btn-face-top \{[^}]*linear-gradient\(#c0392b, #c0392b\)/);
    expect(panel).toMatch(/\.btn-face-top \{[^}]*background-repeat: no-repeat/);
    expect(buildClickyHtml({ label: 'P', config: { faceTone: 'two-tone' } })).toContain(FACE_TOP_SPAN);
    // faceToneColor alone does nothing.
    expect(buildClickyCss({ faceToneColor: '#c0392b' })).not.toContain('.btn-face-top');
  });

  it('#77 frostedCap: backdrop blur on .btn-face-top, prefixed and @supports-gated; the face keeps isolation', () => {
    const css = buildClickyCss({ frostedCap: true });
    expect(css).toContain('@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))');
    expect(css).toMatch(/\.btn-face-top \{[^}]*-webkit-backdrop-filter: blur\([^)]*\)[^;]*;[^}]*backdrop-filter: blur/);
    expect(css).toContain('.clicky-btn .btn-face { isolation: isolate; }');
    expect(buildClickyHtml({ label: 'P', config: { frostedCap: true } })).toContain(FACE_TOP_SPAN);
  });

  it('#78 squashOnImpact scales .btn-face-top on press, only under prefers-reduced-motion: no-preference', () => {
    const css = buildClickyCss({ squashOnImpact: true });
    const i = css.indexOf('@media (prefers-reduced-motion: no-preference)');
    expect(i).toBeGreaterThan(-1);
    const block = css.slice(i);
    expect(block).toMatch(/\.clicky-btn:active \.btn-face-top/);
    expect(block).toMatch(/transform: scale\(/);
    // The housing / face silhouette is not squashed.
    expect(css).not.toMatch(/\.btn-face \{[^}]*scale\(/);
    expect(buildClickyHtml({ label: 'P', config: { mode: 'toggle', squashOnImpact: true } })).toContain(FACE_TOP_SPAN);
  });

  it('face-top features without specular emit no specular gradient on .btn-face-top', () => {
    const css = buildClickyCss({ faceTone: 'two-tone' });
    const top = css.slice(css.indexOf('.btn-face-top {'));
    expect(top.slice(0, top.indexOf('}'))).not.toContain('--specular-alpha');
  });

  it('segmented: one .btn-face-top per key when a face-top feature is on', () => {
    const seg = buildClickyGroupHtml({ ...SEG, frostedCap: true });
    expect(count(seg, 'class="btn-face-top"')).toBe(count(seg, 'class="btn-legend"'));
  });
});

describe('wave B: .btn-legend features', () => {
  it('#80 legendRelief engraved / embossed puts a dual text-shadow on .btn-legend (inverted for emboss)', () => {
    const eng = buildClickyCss({ legendRelief: 'engraved' });
    expect(eng).toMatch(/\.btn-legend \{[^}]*text-shadow: 0 -0\.04em 0 rgb\(0 0 0 \/ 0\.45\), 0 0\.04em 0 rgb\(255 255 255 \/ 0\.35\)/);
    const emb = buildClickyCss({ legendRelief: 'embossed' });
    expect(emb).toMatch(/\.btn-legend \{[^}]*text-shadow: 0 -0\.04em 0 rgb\(255 255 255 \/ 0\.35\), 0 0\.04em 0 rgb\(0 0 0 \/ 0\.45\)/);
  });

  it('#83 legendBacklit makes the legend glow with its own colour', () => {
    const css = buildClickyCss({ legendBacklit: true });
    expect(css).toMatch(/\.btn-legend \{[^}]*text-shadow: 0 0 0\.15em currentColor, 0 0 0\.5em currentColor/);
  });

  it('#80 + #83 combine into one text-shadow list', () => {
    const css = buildClickyCss({ legendRelief: 'engraved', legendBacklit: true });
    expect(count(css, 'text-shadow:')).toBe(1);
  });

  it('#81 the skew counter-transform lives on .btn-legend, not on .btn-label/.btn-icon', () => {
    const css = buildClickyCss({ skewXAngle: 10, skewYAngle: 4 });
    expect(css).toMatch(new RegExp(`\\.btn-legend \\{[^}]*transform: ${COUNTER.replace(/[()*.-]/g, '\\$&')};`));
    expect(css).not.toMatch(/\.btn-label,\n\.btn-icon \{/);
    expect(buildClickyCss()).not.toContain(COUNTER);
  });

  it('registry: every wave-B key is annotated', () => {
    for (const k of ['btn-face-top', 'btn-legend']) expect(ELEMENT_ANNOTATIONS[k], k).toBeTruthy();
  });
});
