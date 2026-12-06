import { describe, it, expect } from 'vitest';
import { buildClickyVars, buildClickyCss } from '../lib/clicky-button.js';

// Owner defect (2026-12-05, pinch arrows): the recess's outer wall narrows where it
// meets the rounded housing corner, at the left and right ends of the recess.
// Band model: the housing corner is an arc of radius Ro = --radius-bot centred at
// (Ro, Ro). The recess corner is an arc of radius Rr = --radius centred at
// (leftInset + Rr, topAbs + Rr). The band between them is constant (= Ro - Rr)
// exactly when the two centres coincide, i.e. leftInset = fw and topAbs = fw.
// Any offset d between the centres changes the band by up to |d| along the arc.
const px = s => parseFloat(s);

describe('recess corner band is constant along the arc (owner pinch, corner band)', () => {
  it('the housing top corners are concentric with the outer radius (no shrink)', () => {
    const css = buildClickyCss({});
    const housing = css.match(/:root \.btn-housing \{[^}]*\}/s)[0];
    expect(housing).toContain('border-radius: var(--radius-bot) var(--radius-bot) var(--radius-bot) var(--radius-bot);');
  });

  it('the recess is not inset past the cell on left, right or bottom (-1px inflation removed)', () => {
    const css = buildClickyCss({});
    const cavity = css.match(/\.btn-cell::before \{[^}]*\}/s)[0];
    expect(cavity).not.toContain('left: -1px;');
    expect(cavity).not.toContain('right: -1px;');
    expect(cavity).not.toContain('bottom: -1px;');
  });

  it.each([
    ['default', {}],
    ['SUBMIT', { containerWidth: 400, radiusRatio: 50, frameBevelWidth: 3 }],
  ])('%s: band = Ro - Rr is fw everywhere, and the arc centres coincide within 0.5px', (_, cfg) => {
    const v = buildClickyVars(cfg);
    const fw = px(v['--frame-width']);
    const wallH = px(v['--wall-h']);
    const Ro = px(v['--radius-bot']);
    const Rr = px(v['--radius']);
    const topAbs = Math.max(0, fw - wallH) + wallH;   // recess top, housing coords
    const leftInset = fw;                             // recess left = cell left (fw), no -1px
    const dx = (leftInset + Rr) - Ro;                 // centre offset, x
    const dy = (topAbs + Rr) - Ro;                    // centre offset, y
    expect(Math.abs(dx), 'x centre offset').toBeLessThanOrEqual(0.5);
    expect(Math.abs(dy), 'y centre offset').toBeLessThanOrEqual(0.5);
    expect(Math.abs((Ro - Rr) - fw), 'band equals fw').toBeLessThanOrEqual(0.5);
  });
});
