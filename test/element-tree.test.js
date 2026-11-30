import { describe, it, expect } from 'vitest';
import { buildClickyHtml, buildClickyGroupHtml, buildClickyCss, defaultClickyConfig } from '../lib/clicky-button.js';
import { ClickyConfigSchema } from './clicky-config.schema.js';
import { ELEMENT_ANNOTATIONS } from '../scripts/artifact-annotations.mjs';

// Epic #56 v2 element tree (claudedocs/v2-element-tree-design.md §1, §3).
// `.btn-legend` is the only node added to default output (§6 "DOM weight").

const GATED_NEW_NODES = ['btn-face-top', 'btn-seat', 'btn-cast', 'btn-reflection'];

describe('#56 v2 element tree: .btn-legend', () => {
  it('default config emits .btn-legend and no gated new node', () => {
    const html = buildClickyHtml({ label: 'Play' });
    expect(html).toContain('<span class="btn-legend"><span class="btn-label">Play</span></span>');
    for (const cls of GATED_NEW_NODES) expect(html).not.toContain(cls);
    const css = buildClickyCss();
    for (const cls of GATED_NEW_NODES) expect(css).not.toContain(`.${cls}`);
  });

  it('wraps icon and label together; the press layer stays outside, first', () => {
    const html = buildClickyHtml({ label: 'Go', config: { iconName: 'send' } });
    expect(html).toMatch(/<span class="btn-face"><span class="btn-press" aria-hidden="true"><\/span><span class="btn-legend"><span class="btn-icon[^"]*" aria-hidden="true">send<\/span><span class="btn-label">Go<\/span><\/span><\/span>/);
  });

  it('is emitted on every HTML path: toggle, segmented, radio, icon-only', () => {
    expect(buildClickyHtml({ label: 'T', config: { mode: 'toggle' } })).toContain('btn-legend');
    expect(buildClickyHtml({ label: '', attrs: { 'aria-label': 'x' }, config: { iconName: 'send' } })).toContain('btn-legend');
    const seg = buildClickyGroupHtml({ housingLayout: 'segmented', groupLabel: 'g', gridWrap: 'nowrap' });
    const radio = buildClickyGroupHtml(
      { housingLayout: 'segmented', groupLabel: 'g', gridWrap: 'nowrap', mode: 'radio' },
      { name: 'n', values: ['a', 'b', 'c', 'd'], checked: 'a' }
    );
    for (const h of [seg, radio]) {
      expect(h.split('class="btn-legend"').length - 1).toBe(h.split('class="btn-face').length - 1);
    }
  });

  it('CSS: the legend is layout-transparent (display: contents), so face flex, gap and edge-icon anchoring are unchanged', () => {
    expect(buildClickyCss()).toMatch(/\.btn-legend \{\n {2}display: contents;\n\}/);
  });

  it('registry: btn-legend, btn-slot and btn-glow carry annotations', () => {
    for (const k of ['btn-legend', 'btn-slot', 'btn-glow']) {
      expect(ELEMENT_ANNOTATIONS[k], k).toBeTruthy();
      expect(ELEMENT_ANNOTATIONS[k].displayName).toBeTruthy();
      expect(ELEMENT_ANNOTATIONS[k].strategicPurpose).toBeTruthy();
      expect(ELEMENT_ANNOTATIONS[k].tacticalObjective).toBeTruthy();
    }
  });
});

const SEG = { housingLayout: 'segmented', groupLabel: 'g', gridWrap: 'nowrap' };
const count = (s, needle) => s.split(needle).length - 1;

describe('#56 v2 element tree: gated nodes', () => {
  it('.btn-face-top (#69/#72/#77/#78) is emitted only when specularIndependent && specularAlpha > 0, after .btn-press and before .btn-legend', () => {
    expect(buildClickyHtml({ label: 'P' })).not.toContain('btn-face-top');
    expect(buildClickyHtml({ label: 'P', config: { specularAlpha: 40, specularIndependent: false } })).not.toContain('btn-face-top');
    const on = buildClickyHtml({ label: 'P', config: { specularAlpha: 40 } });
    expect(on).toContain('<span class="btn-press" aria-hidden="true"></span><span class="btn-face-top" aria-hidden="true"></span><span class="btn-legend">');
    expect(buildClickyCss({ specularAlpha: 40 })).toContain('.btn-face-top {');
    expect(buildClickyCss()).not.toContain('.btn-face-top');
    const seg = buildClickyGroupHtml({ ...SEG, specularAlpha: 40 });
    expect(count(seg, 'class="btn-face-top"')).toBe(count(seg, 'class="btn-legend"'));
  });

  it('seat, castShadow and ambientOcclusion default to false', () => {
    expect(defaultClickyConfig.seat).toBe(false);
    expect(defaultClickyConfig.castShadow).toBe(false);
    expect(defaultClickyConfig.ambientOcclusion).toBe(false);
  });

  it('.btn-seat (#60) is emitted only when seat is on, inside .btn-slot and before .btn-housing', () => {
    expect(buildClickyHtml({ label: 'P' })).not.toContain('btn-seat');
    const on = buildClickyHtml({ label: 'P', config: { seat: true } });
    expect(on).toMatch(/^<div class="btn-scale"><div class="btn-slot"><div class="btn-seat" aria-hidden="true"><\/div><div class="btn-housing">/);
    expect(on).not.toContain('btn-glow');
    expect(buildClickyCss({ seat: true })).toContain('.btn-seat {');
    expect(buildClickyCss()).not.toContain('.btn-seat');
    const seg = buildClickyGroupHtml({ ...SEG, seat: true });
    expect(count(seg, 'class="btn-seat"')).toBe(1);
  });

  it('ambientOcclusion (#62) emits .btn-seat and its .btn-seat::after crease only when on', () => {
    const on = buildClickyHtml({ label: 'P', config: { ambientOcclusion: true } });
    expect(on).toContain('<div class="btn-seat" aria-hidden="true"></div>');
    expect(buildClickyCss({ ambientOcclusion: true })).toContain('.btn-seat::after {');
    expect(buildClickyCss({ seat: true })).not.toContain('.btn-seat::after');
  });

  it('.btn-cast (#61) is emitted only when castShadow is on, one per segment, segmented only', () => {
    expect(buildClickyGroupHtml(SEG)).not.toContain('btn-cast');
    const seg = buildClickyGroupHtml({ ...SEG, castShadow: true });
    expect(count(seg, 'class="btn-cast"')).toBe(count(seg, 'class="btn-cell'));
    expect(seg).toContain('<div class="btn-slot">');
    expect(buildClickyCss({ ...SEG, castShadow: true })).toContain('.btn-cast {');
    expect(buildClickyHtml({ label: 'P', config: { castShadow: true } })).not.toContain('btn-cast');
    expect(buildClickyCss({ castShadow: true })).not.toContain('.btn-cast');
  });

  it('the new keys are validated as booleans and accepted by the strict schema', () => {
    for (const k of ['seat', 'castShadow', 'ambientOcclusion']) {
      expect(() => buildClickyCss({ [k]: 'yes' })).toThrow(`"${k}" expected boolean`);
      expect(ClickyConfigSchema.shape[k].safeParse(true).success).toBe(true);
      expect(ClickyConfigSchema.shape[k].safeParse('yes').success).toBe(false);
    }
    expect(ClickyConfigSchema.safeParse(defaultClickyConfig).success).toBe(true);
  });

  it('registry: every new node carries an annotation', () => {
    for (const k of ['btn-face-top', 'btn-seat', 'btn-seat::after', 'btn-cast']) {
      expect(ELEMENT_ANNOTATIONS[k], k).toBeTruthy();
    }
    expect(ELEMENT_ANNOTATIONS['btn-face::after']).toBeUndefined();
  });
});
