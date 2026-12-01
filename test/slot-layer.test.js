// Slot-layer wave C (epic #56): #61 frame-level cast filter, #63 attention
// pulse, #65 backlight bleed, #66 group ring. Each key defaults off (D3).
import { describe, it, expect } from 'vitest';
import {
  buildClickyCss, buildClickyHtml, buildClickyGroupHtml, defaultClickyConfig,
} from '../lib/clicky-button.js';
import { ClickyConfigSchema } from './clicky-config.schema.js';
import { ELEMENT_ANNOTATIONS, KEYFRAME_GROUPS } from '../scripts/artifact-annotations.mjs';

const SEG = { housingLayout: 'segmented', groupLabel: 'g', gridWrap: 'nowrap' };
const NEW_KEYS = ['attentionPulse', 'backlightBleed', 'groupRing'];

describe('slot-layer keys: defaults and validation', () => {
  it('each new key defaults to false', () => {
    for (const k of NEW_KEYS) expect(defaultClickyConfig[k], k).toBe(false);
  });
  it('each new key is a strict boolean in validation and the schema', () => {
    for (const k of NEW_KEYS) {
      expect(() => buildClickyCss({ [k]: 'yes' })).toThrow(`"${k}" expected boolean`);
      expect(ClickyConfigSchema.shape[k].safeParse(true).success).toBe(true);
      expect(ClickyConfigSchema.shape[k].safeParse('yes').success).toBe(false);
    }
    expect(ClickyConfigSchema.safeParse(defaultClickyConfig).success).toBe(true);
  });
});

describe('#61 frame-level cast filter (non-segmented)', () => {
  it('castShadow on a separate housing adds a drop-shadow filter on .btn-housing', () => {
    expect(buildClickyCss({ castShadow: true })).toMatch(/\.btn-housing \{[^}]*filter:[^;]*drop-shadow\(3px 2px/);
    expect(buildClickyCss({ castShadow: true, frameEnabled: false })).toMatch(/\.btn-housing \{[^}]*filter: var\(--housing-drop-shadow\) drop-shadow\(3px 2px/);
    expect(buildClickyCss()).not.toMatch(/drop-shadow\(3px 2px/);
  });
  it('segmented path is unchanged: no housing filter, per-segment .btn-cast kept', () => {
    const css = buildClickyCss({ ...SEG, castShadow: true });
    expect(css).not.toMatch(/drop-shadow\(3px 2px/);
    expect(css).toContain('.btn-cast {');
  });
});

describe('#63 attention pulse', () => {
  it('emits a breathing .btn-slot::after only when on, behind no-preference', () => {
    expect(buildClickyCss()).not.toContain('clicky-attention-pulse');
    const css = buildClickyCss({ attentionPulse: true });
    expect(css).toMatch(/\.btn-slot::after \{[^}]*box-shadow/);
    expect(css).toMatch(/@keyframes clicky-attention-pulse \{[^@]*opacity/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: no-preference\) \{\s*(:root )?\.btn-slot::after \{\s*animation: clicky-attention-pulse/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*(:root )?\.btn-slot::after \{\s*animation: none;/);
    expect(css).toMatch(/\.btn-slot::after \{(?![^}]*animation)[^}]*opacity: 0;[^}]*\}/);
    expect(buildClickyHtml({ label: 'P', config: { attentionPulse: true } })).toContain('<div class="btn-slot">');
  });
});

describe('#65 backlight bleed', () => {
  it('emits a .btn-slot::before glow behind the housing only when on', () => {
    expect(buildClickyCss()).not.toContain('.btn-slot::before');
    expect(buildClickyCss({ backlightBleed: true })).toMatch(/\.btn-slot::before \{[^}]*box-shadow/);
    expect(buildClickyHtml({ label: 'P', config: { backlightBleed: true } })).toContain('<div class="btn-slot">');
  });
});

describe('#66 group ring', () => {
  it('outlines the .btn-slot of a segmented bank only', () => {
    const css = buildClickyCss({ ...SEG, groupRing: true });
    expect(css).toMatch(/\.btn-slot \{[^}]*outline: 2px solid/);
    expect(buildClickyGroupHtml({ ...SEG, groupRing: true })).toContain('<div class="btn-slot">');
    expect(buildClickyCss({ groupRing: true })).not.toContain('outline: 2px solid');
    expect(buildClickyHtml({ label: 'P', config: { groupRing: true } })).not.toContain('btn-slot');
  });
});

describe('registry annotations', () => {
  it('new pseudo nodes and keyframes are annotated', () => {
    expect(ELEMENT_ANNOTATIONS['btn-slot::before']).toBeTruthy();
    expect(ELEMENT_ANNOTATIONS['btn-slot::after']).toBeTruthy();
    expect(Object.values(KEYFRAME_GROUPS).some(g => g.names.includes('clicky-attention-pulse'))).toBe(true);
  });
});
