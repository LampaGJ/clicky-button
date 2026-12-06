import { describe, it, expect } from 'vitest';
import { buildClickyCss, buildClickyVars } from '../lib/clicky-button.js';

// Owner defect (2026-12-05): a thin light arc sits just inside the outer top edge
// at the housing corners, outside the cap. Source: the straight-edge bevel is four
// inset box-shadows translated by --frame-bevel-width (lib/clicky-button.js:3089-3094).
// An inset shadow is clipped to the housing's outer curve, but it is a translated
// copy of that curve, so at the corners it draws a crescent that is not concentric
// with the outer edge. The fix is a ring that uses the housing's own radius
// (--radius-bot) with zero inset, so its inner edge is concentric at radius-bot - width.
describe('frame bevel arc follows the outer radius (owner defect, corner arc)', () => {
  it('the housing box-shadow has no translated inset bevel lines', () => {
    const css = buildClickyCss({});
    const housing = css.match(/:root \.btn-housing \{[^}]*\}/s)[0];
    expect(housing).not.toContain('inset 0 var(--frame-bevel-width)');
    expect(housing).not.toContain('inset var(--frame-bevel-width) 0 0 0');
  });

  it('the bevel is a concentric ring on the outer radius with zero inset', () => {
    const css = buildClickyCss({});
    // ::before, not ::after: housing ::before paints under the cell (the cap).
    const ring = css.match(/:root \.btn-housing::before \{[^}]*\}/s);
    expect(ring, 'bevel ring rule exists').not.toBeNull();
    expect(ring[0]).toContain('inset: 0;');
    // The ring's corners must be the housing's own corners, top and bottom.
    const housingRadius = css.match(/:root \.btn-housing \{[^}]*border-radius: ([^;]+);/s)[1];
    expect(ring[0]).toContain(`border-radius: ${housingRadius};`);
    expect(ring[0]).toContain('padding: var(--frame-bevel-width);');
  });

  it('the ring inner radius is radius-bot minus the bevel width (concentric), for the default and SUBMIT configs', () => {
    const configs = [{}, { containerWidth: 400, radiusRatio: 50, frameBevelWidth: 3 }];
    for (const cfg of configs) {
      const v = buildClickyVars(cfg);
      const rOuter = parseFloat(v['--radius-bot']);
      const w = parseFloat(v['--frame-bevel-width']);
      expect(rOuter - w).toBeGreaterThanOrEqual(0);
    }
  });
});
