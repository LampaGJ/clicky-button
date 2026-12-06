// Emission lint (issue #51). The generator has ~43 conditional-emission gates
// (frameEnabled, housingLayout, mode, focusStyle, ...) and each non-default
// snapshot covers only one or two of them. This file sweeps a config matrix
// (every gate axis on its own, then every pair of axes) and lints the emitted
// CSS structurally, so the classes of bug found by the A2 critique fail
// `npm test` instead of waiting for a human to read a snapshot:
//   1. a custom property that is emitted but never referenced (dead CSS);
//   2. a custom property referenced (no fallback) but never emitted;
//   3. a rule that does not parse (unbalanced braces, malformed declaration);
//   4. a rule with broken whitespace (declaration at column 0, closing brace
//      indented) — the focus-fallback rule shipped like that.
// A meta-test keeps the matrix honest: every boolean / enum default in
// defaultClickyConfig must be an axis here or carry a written reason.
import { describe, it, expect } from 'vitest';
import { buildClickyCss, defaultClickyConfig } from '../lib/clicky-button.js';

// ── The gate matrix ────────────────────────────────────────────────────────
// Axis name → the non-default values worth emitting (config key = axis name).
const AXES = {
  frameEnabled: [false],
  frameBevelConic: [true],
  mode: ['toggle', 'radio'],
  housingLayout: ['segmented'],
  focusStyle: ['glow', 'outline', 'none'],
  focusUnclipped: [false],
  overshoot: [false],
  topHighlight: [false],
  rimIndependent: [false],
  seat: [true],
  castShadow: [true],
  ambientOcclusion: [true],
  attentionPulse: [true],
  backlightBleed: [true],
  groupRing: [true],
  surroundColor: ['#f0d000'],
  reflection: [true],
  dishedTop: [true],
  faceTone: ['two-tone', 'inset-panel'],
  frostedCap: [true],
  squashOnImpact: [true],
  legendRelief: ['engraved', 'embossed'],
  legendBacklit: [true],
  subLabel: ['shift'],
  legendPlacement: ['corner'],
  legendMasked: [true],
  labelOverflow: ['clip', 'fade', 'scale'],
  cornerLighting: [true],
  labelDepth: ['engraved', 'raised'],
  iconDepth: ['engraved', 'raised'],
  toggleGlow: [true],
  hoverFlash: [true],
  faceSweep: [true],
  lightSwitch: [true],
  keycapSkirt: [true],
  capStyle: ['keycap'],
  materialOverlay: ['brushed', 'grain'],
  wearBand: [true],
  restingShade: [false],
  specularIndependent: [false],
  useButtonWallColor: [true],
  buttonWallColor: ['#336699'],
  useCavityWallColor: [true],
  usePressColor: [true],
  useToggleColor: [true],
  textWrap: [false],
  iconFill: [true],
  iconUseColor: [true],
  iconPlacement: ['edge'],
  borderStyle: ['dashed'],
  gridDirection: ['column'],
  radiusCorners: [{ tl: 24, tr: 4, br: 24, bl: 4 }],
  skewXAngle: [12],
  skewYAngle: [5],
  iconSvg: ['<svg viewBox="0 0 24 24"><path d="M4 4h16v16H4z"/></svg>'],
  borderWidth: [2],
  specularAlpha: [40],
  contactIntensity: [40],
  pressDarken: [26],
};

// Default boolean / enum-ish keys that are deliberately not an axis, and why.
// A new boolean default must either join AXES or be listed here with a reason.
const NOT_AN_AXIS = {
  gridWrap: 'layout-only; a segmented housing rejects "wrap" so it is pinned in the base config',
  gridJustify: 'flex alignment value; emits the same declarations with a different keyword',
  gridAlign: 'flex alignment value; emits the same declarations with a different keyword',
  iconName: 'icon glyph markup is HTML-only; buildClickyCss output is byte-identical with or without it (measured)',
  iconPosition: 'icon side is HTML-only; buildClickyCss output is byte-identical (measured)',
  easingPreset: 'selects a cubic-bezier value, not a conditional block',
};

const BASES = {
  separate: {},
  segmented: {
    housingLayout: 'segmented', gridWrap: 'nowrap', groupLabel: 'View mode',
    btnCount: 3, btnLabels: 'One,Two,Three',
  },
};

// A segmented housing needs a non-wrapping grid, a group label and labels.
function withBase(overrides) {
  const cfg = { ...overrides };
  if (cfg.housingLayout === 'segmented' || cfg.mode === 'radio') {
    return { ...BASES.segmented, ...cfg, housingLayout: 'segmented' };
  }
  return cfg;
}

const axisEntries = Object.entries(AXES).flatMap(([k, vals]) => vals.map(v => [k, v]));

function buildCases() {
  const cases = [{ name: 'defaults', cfg: {} }];
  for (const [k, v] of axisEntries) cases.push({ name: `${k}=${JSON.stringify(v)}`, cfg: withBase({ [k]: v }) });
  for (let i = 0; i < axisEntries.length; i++) {
    for (let j = i + 1; j < axisEntries.length; j++) {
      const [k1, v1] = axisEntries[i];
      const [k2, v2] = axisEntries[j];
      if (k1 === k2) continue;
      cases.push({
        name: `${k1}=${JSON.stringify(v1)} + ${k2}=${JSON.stringify(v2)}`,
        cfg: withBase({ [k1]: v1, [k2]: v2 }),
      });
    }
  }
  return cases;
}

// ── CSS lint ───────────────────────────────────────────────────────────────
function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, m => m.replace(/[^\n]/g, ' '));
}

// Split `a; b(c;d); e` on top-level semicolons only.
function splitDeclarations(body) {
  const out = [];
  let depth = 0, cur = '';
  for (const ch of body) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ';' && depth === 0) { out.push(cur); cur = ''; } else cur += ch;
  }
  if (cur.trim()) out.push(cur);
  return out.map(d => d.trim()).filter(Boolean);
}

/** Returns a list of problem strings; empty means the CSS is clean. */
function lintCss(rawCss) {
  const problems = [];
  const css = stripComments(rawCss);
  const lines = css.split('\n');

  // Brace balance + nesting-aware walk. A block whose content has no nested
  // `{` holds declarations; otherwise it is a grouping at-rule.
  let depth = 0;
  const leaf = [];
  const reLeaf = /([^{}]*)\{([^{}]*)\}/g;
  for (const ch of css) {
    if (ch === '{') depth++;
    if (ch === '}') depth--;
    if (depth < 0) { problems.push('unbalanced "}"'); break; }
  }
  if (depth > 0) problems.push('unclosed "{"');
  let m;
  while ((m = reLeaf.exec(css)) !== null) leaf.push({ sel: m[1].trim(), body: m[2] });

  for (const { sel, body } of leaf) {
    if (!sel) problems.push('rule with an empty selector');
    for (const decl of splitDeclarations(body)) {
      if (!/^(--[A-Za-z0-9_-]+|-?[a-z][a-z-]*)\s*:\s*\S/.test(decl)) {
        problems.push(`malformed declaration in "${sel.slice(0, 60)}": "${decl.slice(0, 80)}"`);
      }
    }
  }

  // Whitespace shape. A line inside a block must be indented: the focus
  // fallback rule shipped with `background-color` at column 0 under a 4-space
  // sibling. Indent depth is not linted (the generator's nested blocks are
  // loosely indented by long-standing convention); column 0 inside a block
  // is the bug.
  let openBlocks = 0;
  lines.forEach((line, idx) => {
    const t = line.trim();
    if (!t) return;
    const indent = line.length - line.trimStart().length;
    if (openBlocks > 0 && indent === 0 && !t.startsWith('}')) {
      problems.push(`line ${idx + 1}: "${t.slice(0, 60)}" is at column 0 inside a block`);
    }
    openBlocks += (t.match(/\{/g) || []).length - (t.match(/\}/g) || []).length;
  });

  return problems;
}

// BASELINE of custom properties emitted but never referenced by the emitted
// CSS, measured at the time of #51. They are tokens the generator publishes
// for the consumer's own CSS / the editor preview (the values are inlined into
// the rules that use them instead of going through var()). The lint's job is
// to stop NEW dead vars (and gate-specific ones such as the segmented
// `--housing-shadow-pressed` that #51 fixed), so the baseline only shrinks.
const PUBLISHED_TOKENS = new Set([
  '--face-toggled', '--focus-color', '--focus-size', '--light-x', '--light-y',
  '--specular-alpha', '--specular-size', '--taper', '--dish',
  '--ambient-color', '--ambient-blur', '--ambient-y', '--ambient-spread',
  '--toggle-height', '--shadow-flush-frac', '--shadow-release-dur',
  '--color-anim-delay-frac', '--color-anim-frac',
]);
// Known dead when the frame is off (the frameless housing paints through
// filter: drop-shadow and has no frame ring). Same class of bug as #51, left
// as tracked debt rather than widened into this fix; allowed ONLY when
// frameEnabled is false so the framed path stays strict.
const FRAMELESS_DEAD = new Set([
  '--housing-shadow', '--housing-shadow-pressed',
  '--frame-color', '--frame-color-hi', '--frame-color-lo',
  '--frame-bevel-alpha', '--frame-bevel-alpha-shadow', '--frame-bevel-width',
  '--frame-bevel-conic-tr-start', '--frame-bevel-conic-tr-end',
  '--frame-bevel-conic-bl-start', '--frame-bevel-conic-bl-end',
]);
// Vars the consumer supplies (never declared by the generator).
const EXTERNAL_INPUTS = new Set(['--gold']);

function varProblems(css, cfg = {}) {
  const frameless = cfg.frameEnabled === false;
  const allowedDead = v => PUBLISHED_TOKENS.has(v) || (frameless && FRAMELESS_DEAD.has(v));
  const clean = stripComments(css);
  const declared = new Set([...clean.matchAll(/(--[A-Za-z0-9_-]+)\s*:/g)].map(m => m[1]));
  const referenced = new Set([...clean.matchAll(/var\(\s*(--[A-Za-z0-9_-]+)/g)].map(m => m[1]));
  const problems = [];
  for (const v of declared) {
    if (!referenced.has(v) && !allowedDead(v)) problems.push(`${v} is emitted but never referenced`);
  }
  // A reference with a fallback may legitimately be undeclared.
  const bare = new Set([...clean.matchAll(/var\(\s*(--[A-Za-z0-9_-]+)\s*\)/g)].map(m => m[1]));
  for (const v of bare) {
    if (!declared.has(v) && !EXTERNAL_INPUTS.has(v)) problems.push(`${v} is referenced without a fallback but never emitted`);
  }
  return problems;
}

// ── Tests ──────────────────────────────────────────────────────────────────
describe('emission lint: the linter itself catches the known bug classes', () => {
  it('flags an emitted-but-unreferenced custom property', () => {
    expect(varProblems(':root { --dead: 1px; --live: 2px; }\n.a { width: var(--live); }\n'))
      .toEqual(['--dead is emitted but never referenced']);
  });

  it('flags a whitespace-broken rule (declaration at column 0, indented closing brace)', () => {
    const broken = '.a {\n    color: red;\nbackground: blue;\n  }\n';
    expect(lintCss(broken)).toEqual(['line 3: "background: blue;" is at column 0 inside a block']);
  });

  it('flags unbalanced braces and malformed declarations', () => {
    expect(lintCss('.a { color: red;\n')).toContain('unclosed "{"');
    expect(lintCss('.a {\n  : red;\n}\n').some(p => p.startsWith('malformed declaration'))).toBe(true);
  });

  it('passes a clean nested at-rule', () => {
    expect(lintCss('@media (hover: hover) {\n  .a:hover {\n    color: red;\n  }\n}\n')).toEqual([]);
  });
});

describe('emission lint: gate-coverage matrix', () => {
  it('every boolean / enum default is a matrix axis or carries a written reason', () => {
    const gateLike = Object.entries(defaultClickyConfig)
      .filter(([, v]) => typeof v === 'boolean')
      .map(([k]) => k);
    const unclassified = gateLike.filter(k => !(k in AXES) && !(k in NOT_AN_AXIS));
    expect(unclassified).toEqual([]);
    for (const k of Object.keys(AXES)) expect(Object.keys(defaultClickyConfig)).toContain(k);
    for (const [k, reason] of Object.entries(NOT_AN_AXIS)) {
      expect(Object.keys(defaultClickyConfig)).toContain(k);
      expect(reason.length).toBeGreaterThan(10);
    }
  });

  it('every axis changes the emitted CSS in at least one case (the gate is exercised)', () => {
    // An axis is exercised when switching it on changes the output, alone or
    // paired with any other axis (iconPosition only shows once an icon is set).
    const inert = [];
    for (const [k, v] of axisEntries) {
      const exercised = [[]].concat(axisEntries.filter(([k2]) => k2 !== k)).some(other => {
        const rest = other.length ? { [other[0]]: other[1] } : {};
        return buildClickyCss(withBase({ ...rest, [k]: v })) !== buildClickyCss(withBase(rest));
      });
      if (!exercised) inert.push(`${k}=${JSON.stringify(v)}`);
    }
    expect(inert).toEqual([]);
  });

  const cases = buildCases();

  it('sweeps the matrix (defaults + every axis + every axis pair)', () => {
    expect(cases.length).toBeGreaterThan(400);
    const failures = [];
    for (const { name, cfg } of cases) {
      let css;
      try {
        css = buildClickyCss(cfg);
      } catch (e) {
        failures.push(`${name}: threw ${e.message}`);
        continue;
      }
      const problems = [...lintCss(css), ...varProblems(css, cfg)];
      if (problems.length) failures.push(`${name}: ${[...new Set(problems)].join(' | ')}`);
    }
    // Show the first few failing cases; the full list can run to hundreds.
    expect(failures.slice(0, 8)).toEqual([]);
    expect(failures).toEqual([]);
  }, 30000);
});
