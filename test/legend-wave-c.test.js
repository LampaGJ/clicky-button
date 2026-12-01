import { describe, it, expect } from 'vitest';
import { buildClickyHtml, buildClickyCss, defaultClickyConfig } from '../lib/clicky-button.js';
import { ClickyConfigSchema } from './clicky-config.schema.js';
import { ELEMENT_ANNOTATIONS } from '../scripts/artifact-annotations.mjs';

// Epic #56 legend wave: #84 subLabel, #85 legendPlacement, #86 legendMasked,
// #87 labelOverflow, and face #75 cornerLighting. Every key defaults off (D3).

const NEW_KEYS = {
  subLabel: '',
  legendPlacement: 'inline',
  legendMasked: false,
  labelOverflow: 'none',
  cornerLighting: false,
};

describe('legend wave: defaults', () => {
  it('every new key exists with an off default', () => {
    for (const [k, v] of Object.entries(NEW_KEYS)) expect(defaultClickyConfig[k], k).toBe(v);
  });

  it('default output carries none of the new nodes or rules', () => {
    const html = buildClickyHtml({ label: 'P' });
    expect(html).not.toContain('btn-sublabel');
    expect(html).not.toContain('--label-chars');
    const css = buildClickyCss();
    expect(css).not.toContain('.btn-sublabel');
    expect(css).not.toContain('background-clip: text');
    expect(css).not.toContain('mask-image');
    expect(css).not.toContain('Corner lighting');
  });

  it('the strict schema and validation accept the keys and reject bad values', () => {
    expect(ClickyConfigSchema.safeParse(defaultClickyConfig).success).toBe(true);
    for (const k of ['legendMasked', 'cornerLighting']) {
      expect(ClickyConfigSchema.shape[k].safeParse(true).success).toBe(true);
      expect(ClickyConfigSchema.shape[k].safeParse('yes').success).toBe(false);
      expect(() => buildClickyCss({ [k]: 'yes' })).toThrow(`"${k}" expected boolean`);
    }
    expect(ClickyConfigSchema.shape.subLabel.safeParse('⌘K').success).toBe(true);
    expect(ClickyConfigSchema.shape.subLabel.safeParse(3).success).toBe(false);
    expect(() => buildClickyCss({ subLabel: 3 })).toThrow('"subLabel" expected string');
    expect(ClickyConfigSchema.shape.legendPlacement.safeParse('corner').success).toBe(true);
    expect(ClickyConfigSchema.shape.legendPlacement.safeParse('middle').success).toBe(false);
    expect(() => buildClickyCss({ legendPlacement: 'middle' })).toThrow('"legendPlacement" must be one of');
    for (const v of ['clip', 'fade', 'scale']) {
      expect(ClickyConfigSchema.shape.labelOverflow.safeParse(v).success).toBe(true);
    }
    expect(ClickyConfigSchema.shape.labelOverflow.safeParse('wrap').success).toBe(false);
    expect(() => buildClickyCss({ labelOverflow: 'wrap' })).toThrow('"labelOverflow" must be one of');
  });

  it('the new node is annotated in the artifact registry', () => {
    expect(ELEMENT_ANNOTATIONS['btn-sublabel']).toBeTruthy();
  });
});

describe('#84 subLabel', () => {
  it('renders an escaped caption inside .btn-legend', () => {
    const html = buildClickyHtml({ label: 'Search', config: { subLabel: '⌘<K>' } });
    const legend = html.slice(html.indexOf('<span class="btn-legend">'));
    expect(legend).toContain('<span class="btn-sublabel">⌘&lt;K&gt;</span>');
    expect(legend.indexOf('btn-label')).toBeLessThan(legend.indexOf('btn-sublabel'));
  });
  it('emits a caption rule that wraps under the main legend', () => {
    const css = buildClickyCss({ subLabel: 'shift' });
    const rule = css.slice(css.indexOf('.btn-sublabel {'));
    expect(rule).toContain('flex: 0 0 100%;');
    expect(css).toContain('flex-wrap: wrap;');
  });
});

describe('#85 legendPlacement', () => {
  it("'corner' pins the label to the top-left, icon stays centred", () => {
    const css = buildClickyCss({ legendPlacement: 'corner' });
    const rule = css.slice(css.indexOf('/* Corner legend (#85)'));
    expect(rule).toContain('.btn-face .btn-label {');
    expect(rule).toContain('position: absolute;');
    expect(rule).not.toContain('.btn-icon');
  });
});

describe('#86 legendMasked', () => {
  it('clips the face specular into the label text', () => {
    const css = buildClickyCss({ legendMasked: true });
    const rule = css.slice(css.indexOf('/* Masked legend (#86)'));
    expect(rule).toContain('background-clip: text;');
    expect(rule).toContain('var(--specular-alpha)');
    expect(rule).toContain('@supports');
  });
  it('leaves the press rules unchanged', () => {
    const a = buildClickyCss();
    const b = buildClickyCss({ legendMasked: true });
    expect(b.startsWith(a.slice(0, a.indexOf('.btn-legend {')))).toBe(true);
  });
});

describe('#87 labelOverflow', () => {
  it("'clip' cuts the text without an ellipsis", () => {
    expect(buildClickyCss({ labelOverflow: 'clip' })).toContain('text-overflow: clip;');
  });
  it("'fade' masks the trailing edge", () => {
    const css = buildClickyCss({ labelOverflow: 'fade' });
    expect(css).toContain('-webkit-mask-image: linear-gradient(to right');
    expect(css).toContain('mask-image: linear-gradient(to right');
  });
  it("'scale' sizes the label from its character count", () => {
    const css = buildClickyCss({ labelOverflow: 'scale' });
    expect(css).toContain('container-type: inline-size;');
    expect(css).toContain('var(--label-chars, 1)');
    expect(buildClickyHtml({ label: 'Longer', config: { labelOverflow: 'scale' } })).toContain('style="--label-chars: 6"');
  });
});

describe('#75 cornerLighting', () => {
  it('emits .btn-face-top with four corner overlays from the radius vars', () => {
    expect(buildClickyHtml({ label: 'P', config: { cornerLighting: true } })).toContain('btn-face-top');
    const css = buildClickyCss({ cornerLighting: true });
    const rule = css.slice(css.indexOf('.btn-face-top {'));
    for (const c of ['tl', 'tr', 'br', 'bl']) expect(rule).toContain(`var(--radius-${c}, var(--radius))`);
  });
  it('does not change face geometry', () => {
    const css = buildClickyCss({ cornerLighting: true });
    const rule = css.slice(css.indexOf('.btn-face-top {'), css.indexOf('}', css.indexOf('.btn-face-top {')));
    expect(rule).toContain('inset: 0;');
    expect(rule).toContain('border-radius: inherit;');
  });
});
