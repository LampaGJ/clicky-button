import { describe, it, expect } from 'vitest';
import { buildClickyCss, buildClickyVars } from '../lib/clicky-button.js';

// Bug: .btn-housing--segmented is content-box with padding-inline: frame-width,
// so its outer width = --housing-width + 2 x frame-width and overflows the
// .btn-scale wrapper (measured 600px vs 572px). The outer width must equal
// the wrapper width, as for the non-segmented housing.
const cfg = { housingLayout: 'segmented', gridWrap: 'nowrap', groupLabel: 'View mode', btnCount: 3, btnLabels: 'One,Two,Three' };

function ruleBody(css, selector) {
  const start = css.indexOf(`${selector} {`);
  expect(start).toBeGreaterThanOrEqual(0);
  return css.slice(start, css.indexOf('}', start));
}

describe('segmented housing fills its wrapper (no 2 x frame-width overflow)', () => {
  it('outer width (width + padding-inline when content-box) equals the wrapper width', () => {
    const css = buildClickyCss(cfg);
    const vars = buildClickyVars(cfg);
    const housing = ruleBody(css, '.btn-housing');
    const segmented = ruleBody(css, '.btn-housing--segmented');
    expect(housing).toContain('width: var(--housing-width);');
    expect(vars['--housing-width']).toBe(vars['--housing-width-base']);
    const fw = parseFloat(vars['--frame-width']);
    expect(fw).toBeGreaterThan(0);
    const borderBox = /box-sizing:\s*border-box/.test(segmented) || /box-sizing:\s*border-box/.test(housing);
    const padded = /padding-inline:\s*var\(--frame-width\)/.test(segmented);
    const outer = parseFloat(vars['--housing-width']) + (padded && !borderBox ? 2 * fw : 0);
    expect(outer).toBe(parseFloat(vars['--housing-width-base']));
  });
});
