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

  it('skewY: centres the housing vertically (shear reserve split top and bottom)', () => {
    const css = buildClickyCss({ containerWidth: 180, containerHeight: 88, skewYAngle: 6 });
    const supports = css.slice(css.indexOf('@supports (width: 1cqi)'));
    expect(supports).toMatch(/\.btn-housing\s*\{[^}]*margin-top:\s*calc\(\(100cqh - var\(--housing-height\)\) \/ 2\);/);
  });

  it('no skew: emits no centring rule', () => {
    const css = buildClickyCss({ containerWidth: 180, containerHeight: 88 });
    expect(housingCentreRules(css)).toEqual([]);
    expect(css).not.toContain('margin-inline: auto');
  });
});

// skewX(a) skewY(b) composes to [[1 + tanX*tanY, tanX], [tanY, 1]], so the
// SHEARED box of a W x H housing is (W(1 + tanX*tanY) + H*tanX) x (H + W*tanY).
// Fitting both axes to the wrapper (Cw x Ch) is a 2x2 linear system with
// determinant 1: W = Cw - Ch*tanX, H = Ch - W*tanY. This evaluates the live cq
// var chain numerically and checks the sheared box fits on BOTH axes.
const cqDecls = css => {
  const block = css.slice(css.indexOf('@supports (width: 1cqi)'));
  const open = block.indexOf('{', block.indexOf('{') + 1);
  const body = block.slice(open + 1, block.indexOf('}', open));
  const decls = {};
  for (const m of body.matchAll(/(--[\w-]+):\s*([^;]*);/g)) decls[m[1]] = m[2];
  return decls;
};
const evalCq = (decls, name, cqw, cqh, seen = []) => {
  if (seen.includes(name)) throw new Error(`cycle: ${[...seen, name].join(' -> ')}`);
  let e = decls[name];
  e = e.replace(/var\((--[\w-]+)(?:,\s*[^)]*)?\)/g, (_, v) => `(${evalCq(decls, v, cqw, cqh, [...seen, name])})`);
  e = e.replace(/([\d.]+)cqmin/g, (_, n) => `(${n}*${Math.min(cqw, cqh) / 100})`)
    .replace(/([\d.]+)cqw/g, (_, n) => `(${n}*${cqw / 100})`)
    .replace(/([\d.]+)cqh/g, (_, n) => `(${n}*${cqh / 100})`)
    .replace(/([\d.]+)px/g, '$1')
    .replace(/calc\(/g, '(').replace(/max\(/g, 'Math.max(').replace(/min\(/g, 'Math.min(');
  return Function(`return ${e}`)();
};

describe('live housing height reserves the skewY shear (sheared box fits wrapper vertically)', () => {
  const cases = [
    { skewXAngle: 0, skewYAngle: 6 },
    { skewXAngle: 8, skewYAngle: 4 },
    { skewXAngle: 12, skewYAngle: 5 },
  ];
  for (const c of cases) {
    it(`skewX ${c.skewXAngle} skewY ${c.skewYAngle}: sheared box fits on both axes`, () => {
      const css = buildClickyCss({ containerWidth: 180, containerHeight: 88, ...c });
      const d = cqDecls(css);
      const tx = Math.tan(c.skewXAngle * Math.PI / 180), ty = Math.tan(c.skewYAngle * Math.PI / 180);
      for (const [cqw, cqh] of [[200, 100], [320, 150], [120, 60]]) {
        const W = evalCq(d, '--housing-width', cqw, cqh);
        const H = evalCq(d, '--housing-height', cqw, cqh);
        expect(W * (1 + tx * ty) + H * tx).toBeLessThanOrEqual(cqw + 0.05);
        expect(H + W * ty).toBeLessThanOrEqual(cqh + 0.05);
        expect(W).toBeCloseTo(cqw - cqh * tx, 1);
        expect(H).toBeCloseTo(cqh - (cqw - cqh * tx) * ty, 1);
      }
    });
  }
});
