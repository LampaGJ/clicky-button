// Issue #47 — the default chrome frame Hi/Mid/Lo family derives from the face
// color instead of a hardcoded silver. Explicit frame colors always win.
import { describe, it, expect } from 'vitest';
import { buildClickyVars, buildClickyCss, buildClickyHtml, defaultClickyConfig, internals } from '../lib/clicky-button.js';

const FRAME = ['--frame-color-hi', '--frame-color', '--frame-color-lo'];
const frameOf = (cfg) => { const v = buildClickyVars(cfg); return FRAME.map(k => v[k]); };
const silver = [defaultClickyConfig.frameColorHi, defaultClickyConfig.frameColor, defaultClickyConfig.frameColorLo];
const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114; };

describe('#47 frame color default derives from the face', () => {
  it('the library default face (light, low-chroma) keeps the silver family', () => {
    expect(frameOf({})).toEqual(silver);
  });

  it('a silver-like face keeps the silver family', () => {
    expect(frameOf({ faceColor: '#b8bcc0' })).toEqual(silver);
  });

  it('a dark face gets a dark frame family, hi > mid > lo in luminance', () => {
    const [hi, mid, lo] = frameOf({ faceColor: '#1c1c1c' });
    expect([hi, mid, lo]).not.toEqual(silver);
    expect(lum(mid)).toBeLessThan(lum(silver[1]));
    expect(lum(hi)).toBeGreaterThan(lum(mid));
    expect(lum(mid)).toBeGreaterThan(lum(lo));
  });

  it('a vivid face gets a frame family carrying its hue', () => {
    const [hi, mid, lo] = frameOf({ faceColor: '#e03030' });
    for (const c of [hi, mid, lo]) {
      const n = parseInt(c.slice(1), 16);
      expect((n >> 16) & 255).toBeGreaterThan(n & 255); // red channel dominates blue
    }
  });

  it('each explicit frame color wins over the derived default, key by key', () => {
    const [hi, mid, lo] = frameOf({ faceColor: '#1c1c1c', frameColor: '#123456' });
    expect(mid).toBe('#123456');
    expect(hi).not.toBe(silver[0]);
    expect(lo).not.toBe(silver[2]);
    expect(frameOf({ faceColor: '#1c1c1c', frameColorHi: silver[0], frameColor: silver[1], frameColorLo: silver[2] })).toEqual(silver);
  });

  it('the cavity-wall fallback follows the derived frame color', () => {
    const v = buildClickyVars({ faceColor: '#1c1c1c' });
    expect(v['--cavity-wall-color']).toBe(v['--frame-color']);
  });

  it('buildClickyCss and buildClickyHtml paths use the same derivation', () => {
    const [hi] = frameOf({ faceColor: '#1c1c1c' });
    expect(buildClickyCss({ faceColor: '#1c1c1c' })).toContain(hi);
    expect(typeof buildClickyHtml({ label: 'Go', config: { faceColor: '#1c1c1c' } })).toBe('string');
  });

  it('a non-hex face derives via color-mix instead of throwing', () => {
    const [hi, mid, lo] = frameOf({ faceColor: 'var(--accent)' });
    for (const c of [hi, mid, lo]) expect(c).toContain('color-mix');
  });

  it('deriveFrameColorFamily is exposed on internals', () => {
    expect(internals.deriveFrameColorFamily('#1c1c1c')).toHaveProperty('frameColorHi');
  });
});

// surroundColor — the frame ring (surround) gets its own colour, independent of
// the face. '' (default) keeps the face-derived family; any colour derives the
// family from it via the same deriveFrameColorFamily method.
describe('surroundColor sets the frame family independently of the face', () => {
  const YELLOW = '#f0d000';
  const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

  it('a yellow surround derives a yellow-family ring while the face stays grey', () => {
    const cfg = { faceColor: '#1c1c1c', surroundColor: YELLOW };
    expect(buildClickyVars(cfg)['--face-color']).toBe('#1c1c1c');
    const [hi, mid, lo] = frameOf(cfg);
    const fam = internals.deriveFrameColorFamily(YELLOW);
    expect([hi, mid, lo]).toEqual([fam.frameColorHi, fam.frameColor, fam.frameColorLo]);
    expect([hi, mid, lo]).not.toEqual(frameOf({ faceColor: '#1c1c1c' }));
    for (const c of [hi, mid, lo]) {
      const [r, g, b] = rgb(c);
      expect(r).toBeGreaterThan(b); // yellow hue: red and green dominate blue
      expect(g).toBeGreaterThan(b);
    }
  });

  it("surroundColor '' keeps the face-derived frame family", () => {
    expect(frameOf({ faceColor: '#1c1c1c', surroundColor: '' })).toEqual(frameOf({ faceColor: '#1c1c1c' }));
  });

  it("surroundColor '' is byte-identical CSS to the default output", () => {
    expect(buildClickyCss({ surroundColor: '' })).toBe(buildClickyCss({}));
    expect(buildClickyCss({ faceColor: '#1c1c1c', surroundColor: '' })).toBe(buildClickyCss({ faceColor: '#1c1c1c' }));
  });

  it('a silver-like surround keeps the silver family', () => {
    expect(frameOf({ faceColor: '#1c1c1c', surroundColor: '#b8bcc0' })).toEqual(silver);
  });

  it('explicit frame colour keys still win over the surround', () => {
    const [, mid] = frameOf({ faceColor: '#1c1c1c', surroundColor: YELLOW, frameColor: '#123456' });
    expect(mid).toBe('#123456');
  });
});
