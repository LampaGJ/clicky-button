import { describe, it, expect } from 'vitest';
import { buildClickyVars, buildClickyCss, defaultClickyConfig } from '../lib/clicky-button.js';

// Owner directive (2026-12-05): walk back the dynamic conic bevel. The straight-edge
// bevel is the default; the conic ring stays behind frameBevelConic: true (opt-in).
describe('conic bevel walkback — straight-edge default', () => {
  it('defaultClickyConfig.frameBevelConic is false', () => {
    expect(defaultClickyConfig.frameBevelConic).toBe(false);
  });

  it('the default buildClickyCss emits no conic bevel ring', () => {
    const css = buildClickyCss(defaultClickyConfig);
    expect(css).not.toMatch(/\.btn-housing::after\s*\{[^}]*conic-gradient\(/s);
    expect(css).not.toContain('--frame-bevel-conic-');
  });

  it('the default buildClickyVars emits no conic stop vars', () => {
    const vars = buildClickyVars(defaultClickyConfig);
    const conicKeys = Object.keys(vars).filter(k => k.startsWith('--frame-bevel-conic-'));
    expect(conicKeys).toEqual([]);
  });

  it('the default ring carries no rotated conic from angle', () => {
    const css = buildClickyCss(defaultClickyConfig);
    const ring = /\.btn-housing::after\s*\{[^}]*?conic-gradient\(\s*from\s+-?[\d.]+deg/s;
    expect(ring.test(css)).toBe(false);
  });
});
