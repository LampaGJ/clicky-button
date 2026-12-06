import { describe, it, expect } from 'vitest';
import { buildClickyVars, buildClickyCss } from '../lib/clicky-button.js';

// Owner defect (2026-12-05 diagram): the default button's surround reads thick at
// the top and thin at the bottom, and the top inner corners cut across the
// housing curve. Model (rest, default config, from lib/clicky-button.js):
//   top surround    = housing top -> dark recess top  = cellTop + wall-h
//                   = max(0, fw - wallH) + wallH
//   bottom surround = recess bottom -> housing bottom = fw (cell bottom is pinned at fw)
//   outer top radius  = .btn-housing top-corner radius (housingRadiusTop)
//   inner top radius  = .btn-cell::before radius (cavityRadiusExpr = --radius)
//   concentric        : outer = inner + surround
const px = s => parseFloat(s);

describe('surround is even and the top corners are concentric (owner defect, default config)', () => {
  it('top surround equals bottom surround at rest within 0.5px', () => {
    const v = buildClickyVars({});
    const fw = px(v['--frame-width']);
    const wallH = px(v['--wall-h']);
    const cellTop = Math.max(0, fw - wallH);
    const topSurround = cellTop + wallH;
    const bottomSurround = fw;
    expect(Math.abs(topSurround - bottomSurround)).toBeLessThanOrEqual(0.5);
  });

  it('top inner corner radius equals outer radius minus the surround (concentric)', () => {
    const v = buildClickyVars({});
    const fw = px(v['--frame-width']);
    const wallH = px(v['--wall-h']);
    const surround = Math.max(0, fw - wallH) + wallH;        // top surround
    const outerTop = px(v['--radius-bot']);                  // housingRadiusTop (concentric, C)
    const innerTop = px(v['--radius']);                      // cavity radius (cavityRadiusExpr)
    expect(outerTop).toBeCloseTo(innerTop + surround, 1);
  });

  it('the emitted housing top corner uses the same expression the test models', () => {
    const css = buildClickyCss({});
    const housing = css.match(/\.btn-housing\s*\{[^}]*\}/s)[0];
    expect(housing).toContain('border-radius: var(--radius-bot) var(--radius-bot) var(--radius-bot) var(--radius-bot);');
  });
});
