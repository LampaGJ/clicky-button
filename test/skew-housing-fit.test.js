import { describe, it, expect } from 'vitest';
import { buildClickyCss } from '../lib/clicky-button.js';

// A skew shears the housing, so its top and bottom edges move sideways by
// H * tanX. The live (cq) housing width must reserve that, so the SHEARED box
// fits the wrapper: W + H*tanX + W*tanX*tanY = 100cqw.
const num = n => +n.toFixed(4);
const housingWidthLines = css => css.match(/--housing-width: [^;]*;/g) || [];

describe('live housing width reserves the skew (sheared box fits wrapper)', () => {
  it('skewX only: emits the sheared-fit expression', () => {
    const css = buildClickyCss({ containerWidth: 180, containerHeight: 88, skewXAngle: 12 });
    const tanX = num(Math.tan(12 * Math.PI / 180));
    expect(housingWidthLines(css)).toContain(
      `--housing-width: calc((100cqw - var(--housing-height) * ${tanX}) / (1 + ${tanX} * 0));`,
    );
    expect(housingWidthLines(css)).not.toContain('--housing-width: 100cqw;');
  });

  it('skewX and skewY: emits the sheared-fit expression with both tangents', () => {
    const css = buildClickyCss({ containerWidth: 180, containerHeight: 88, skewXAngle: 12, skewYAngle: 5 });
    const tanX = num(Math.tan(12 * Math.PI / 180));
    const tanY = num(Math.tan(5 * Math.PI / 180));
    expect(housingWidthLines(css)).toContain(
      `--housing-width: calc((100cqw - var(--housing-height) * ${tanX}) / (1 + ${tanX} * ${tanY}));`,
    );
  });

  it('no skew: still emits 100cqw exactly', () => {
    const css = buildClickyCss({ containerWidth: 180, containerHeight: 88 });
    expect(housingWidthLines(css)).toContain('--housing-width: 100cqw;');
  });
});

// The skew splits the reserved width evenly on each side (H*tanX/2), so the
// housing's LAYOUT box must sit centred in its wrapper; left-aligned, the
// sheared bounding box overhangs the wrapper's left edge by that amount.
const housingCentreRules = css =>
  css.match(/\.btn-housing\s*\{[^}]*margin-inline:\s*auto;[^}]*\}/g) || [];

describe('skewed live housing is centred in its wrapper', () => {
  it('skewX: emits margin-inline: auto on .btn-housing inside the cq block', () => {
    const css = buildClickyCss({ containerWidth: 180, containerHeight: 88, skewXAngle: 12 });
    const supports = css.slice(css.indexOf('@supports (width: 1cqi)'));
    expect(housingCentreRules(supports).length).toBeGreaterThan(0);
  });

  it('skewX and skewY: emits the centring rule', () => {
    const css = buildClickyCss({ containerWidth: 180, containerHeight: 88, skewXAngle: 12, skewYAngle: 5 });
    expect(housingCentreRules(css).length).toBeGreaterThan(0);
  });

  it('no skew: emits no centring rule', () => {
    const css = buildClickyCss({ containerWidth: 180, containerHeight: 88 });
    expect(housingCentreRules(css)).toEqual([]);
    expect(css).not.toContain('margin-inline: auto');
  });
});
