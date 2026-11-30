import { describe, it, expect } from 'vitest';
import { buildClickyHtml, buildClickyCss, defaultClickyConfig } from '../lib/clicky-button.js';
import { ClickyConfigSchema } from './clicky-config.schema.js';

// Issue #44: rocker light-switch archetype. Shading only (no 3D transform):
// UP = on (checked), DOWN = off. Gated on `lightSwitch` (default false, D3).

const TOGGLE = { mode: 'toggle' };
const LS = { mode: 'toggle', lightSwitch: true };

describe('#44 lightSwitch', () => {
  it('defaults to false and the strict schema accepts it, rejects a non-boolean', () => {
    expect(defaultClickyConfig.lightSwitch).toBe(false);
    expect(ClickyConfigSchema.safeParse({ ...defaultClickyConfig, lightSwitch: true }).success).toBe(true);
    expect(ClickyConfigSchema.safeParse({ ...defaultClickyConfig, lightSwitch: 'yes' }).success).toBe(false);
  });

  it('validation rejects a non-boolean lightSwitch', () => {
    expect(() => buildClickyCss({ lightSwitch: 'yes' })).toThrow();
  });

  it('off (default) emits no rocker paint in toggle mode', () => {
    const css = buildClickyCss(TOGGLE);
    expect(css).not.toContain('Rocker light switch');
    expect(buildClickyCss({ ...TOGGLE, lightSwitch: false })).toBe(css);
  });

  it('is inert in click mode', () => {
    expect(buildClickyCss({ lightSwitch: true })).toBe(buildClickyCss());
    expect(buildClickyHtml({ label: 'P', config: { lightSwitch: true } }))
      .toBe(buildClickyHtml({ label: 'P' }));
  });

  it('on: emits a face-top plate with UP (checked) and DOWN (unchecked) shading', () => {
    const css = buildClickyCss(LS);
    expect(css).toContain('Rocker light switch');
    expect(buildClickyHtml({ label: 'P', config: LS })).toContain('btn-face-top');
    // DOWN (off): lit lower half; UP (on): lit upper half — mirrored gradients.
    expect(css).toMatch(/\.clicky-toggle \.btn-face-top \{[^}]*linear-gradient\(to bottom/);
    expect(css).toMatch(/:has\(input:checked\) \.btn-face-top[^{]*\{[^}]*linear-gradient\(to top/);
  });

  it('on: the plate does not translate and uses no 3D transform', () => {
    const css = buildClickyCss(LS);
    expect(css).not.toMatch(/rotateX|perspective/);
    expect(css).toMatch(/:has\(input:checked\) \.btn-face[^{]*\{[^}]*transform: none/);
    expect(css).toMatch(/toggle-did-interact[^{]*\.btn-face[^{]*\{[^}]*animation: none/);
  });

  it('on: reduced motion drops the shading crossfade', () => {
    const css = buildClickyCss(LS);
    expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*\{[^@]*\.btn-face-top[^}]*transition: none/);
  });
});
