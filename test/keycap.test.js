import { describe, it, expect } from 'vitest';
import { buildClickyHtml, buildClickyCss, defaultClickyConfig } from '../lib/clicky-button.js';
import { ClickyConfigSchema } from './clicky-config.schema.js';

// #71 keycap skirt (four-sided sloped base) and #43 keycap archetype.
// Both default off; default output must not change.
const FACE_TOP_SPAN = '<span class="btn-face-top" aria-hidden="true"></span>';
const rule = (css, sel) => {
  const i = css.indexOf(`${sel} {`);
  return i < 0 ? '' : css.slice(i, css.indexOf('}', i));
};
const wallH = css => Number(css.match(/--wall-h: +(\d+)px/)[1]);

describe('#71 keycapSkirt', () => {
  it('defaults off and emits nothing', () => {
    expect(defaultClickyConfig.keycapSkirt).toBe(false);
    expect(buildClickyCss()).not.toContain('Keycap skirt');
    expect(buildClickyHtml({ label: 'P' })).not.toContain('btn-face-top');
  });

  it('schema and validation are strict', () => {
    expect(ClickyConfigSchema.shape.keycapSkirt.safeParse(true).success).toBe(true);
    expect(ClickyConfigSchema.shape.keycapSkirt.safeParse('yes').success).toBe(false);
    expect(() => buildClickyCss({ keycapSkirt: 'yes' })).toThrow('"keycapSkirt" expected boolean');
  });

  it('insets the top surface on all four sides and shades four slopes on the face', () => {
    const css = buildClickyCss({ keycapSkirt: true });
    expect(css).toContain('/* Keycap skirt (#71)');
    const top = rule(css, '.btn-face-top');
    expect(top).toContain('inset: 9% 8% 15% 8%;');
    expect(top).toContain('background-color: inherit;');
    expect(css).toMatch(/\.clicky-btn \.btn-face,\n(?::root )?\.clicky-toggle \.btn-face \{[^}]*linear-gradient\(to bottom,[^}]*linear-gradient\(to right,/);
    expect(buildClickyHtml({ label: 'P', config: { keycapSkirt: true } })).toContain(FACE_TOP_SPAN);
  });
});

describe('#43 capStyle keycap archetype', () => {
  it('defaults flat; enum is strict', () => {
    expect(defaultClickyConfig.capStyle).toBe('flat');
    expect(ClickyConfigSchema.shape.capStyle.safeParse('keycap').success).toBe(true);
    expect(ClickyConfigSchema.shape.capStyle.safeParse('round').success).toBe(false);
    expect(() => buildClickyCss({ capStyle: 'round' })).toThrow('"capStyle" must be one of');
  });

  it('keycap = skirt + dished top + proud wall', () => {
    const css = buildClickyCss({ capStyle: 'keycap' });
    expect(css).toContain('/* Keycap skirt (#71)');
    expect(rule(css, '.btn-face-top')).toContain('calc(var(--dish) * 0.55)');
    expect(wallH(css)).toBeGreaterThan(wallH(buildClickyCss()));
    expect(buildClickyHtml({ label: 'P', config: { capStyle: 'keycap' } })).toContain(FACE_TOP_SPAN);
  });

  it('keycap keeps a caller wall when it is taller', () => {
    const css = buildClickyCss({ capStyle: 'keycap', wallHRatio: 40 });
    expect(wallH(css)).toBe(Math.round(88 * 0.4));
  });
});
