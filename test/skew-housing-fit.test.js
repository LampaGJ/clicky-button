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
