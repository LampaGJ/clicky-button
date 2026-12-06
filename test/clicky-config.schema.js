import { z } from 'zod';

// Mirrors lib/clicky-button.js's @typedef {object} ClickyConfig (post-#24 sync) with the richer
// contract (ranges/enums) that a plain typeof-check can't express — per D1, this lives in test/
// only; Zod never ships as a lib/ runtime dependency. Every key in defaultClickyConfig must appear
// here exactly once (see validation.test.js's key-set equality assertion).

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, { error: 'expected a 6-digit hex color' });
const pct0to100 = z.number().min(0).max(100);

// Strict (issue #97): an unknown key — notably a pre-#97 px key such as
// frameWidth — is an error, never silently stripped.
export const ClickyConfigSchema = z.strictObject({
  // Container & grid
  containerWidth: z.number().int().min(1),
  containerHeight: z.number().int().min(1),
  btnCount: z.number().int().min(1),
  btnLabels: z.string(),
  gridDirection: z.enum(['row', 'column']),
  gridWrap: z.enum(['wrap', 'nowrap', 'wrap-reverse']),
  gridGap: z.number().min(0),
  gridJustify: z.enum(['center', 'flex-start', 'flex-end', 'space-between', 'space-around']),
  gridAlign: z.enum(['center', 'flex-start', 'flex-end', 'stretch']),

  // Segmented housing (issue #36) / tri-state radio group (issue #37)
  housingLayout: z.enum(['separate', 'segmented']),
  segmentDividerWidth: z.number().min(0),
  groupLabel: z.string(),

  // Shape & typography
  radiusRatio: pct0to100,
  // Per-corner radius override (issue #35) — null = uniform radiusRatio path.
  radiusCorners: z.strictObject({
    tl: pct0to100,
    tr: pct0to100,
    br: pct0to100,
    bl: pct0to100,
  }).nullable(),
  chromeRadiusOffset: z.number().int().min(-48).max(96),
  // Parallelogram skew v2 (issue #40, extends #34 to two axes + moves the
  // shear to `.btn-housing`) — skewXAngle keeps #34's ±18° clamp (beyond
  // ~18-20° the tan() housing-width term dominates and adjacent grid buttons
  // start overlapping). skewYAngle is tighter, ±8°, per the issue #40 pin:
  // its housing-height widen term scales with housing WIDTH (W0), which
  // grows with segmentCount, so the same angle reserves proportionally more
  // height on wide/segmented housings than X does.
  skewXAngle: z.number().min(-18).max(18),
  skewYAngle: z.number().min(-8).max(8),
  faceColor: hex,
  textColor: hex,
  fontSizeRatio: z.number().min(0),
  fontWeight: z.string(),
  letterSpacing: z.number(),

  // Depth geometry
  wallHRatio: pct0to100,
  pressDepthRatio: pct0to100,

  // Button wall (moving side of the keycap)
  useButtonWallColor: z.boolean(),
  buttonWallColor: hex,
  buttonWallShadowAlpha: pct0to100,
  buttonWallShadowEdgeRatio: pct0to100,
  buttonWallGradientSpread: pct0to100,

  // Button cavity (static housing slot)
  useCavityWallColor: z.boolean(),
  cavityWallColor: hex,
  cavityWallShadowAlpha: pct0to100,
  cavityWallShadowEdgeRatio: pct0to100,
  cavityWallGradientSpread: pct0to100,

  // Face shadows / rim highlight
  insetDepthRatio: pct0to100,
  insetBlurRatio: pct0to100,
  insetAlphaTop: pct0to100,
  insetAlphaBot: pct0to100,
  topHighlight: z.boolean(),
  highlightColor: hex,
  highlightOpacity: pct0to100,
  rimHeightRatio: pct0to100,
  faceEdgeAlpha: pct0to100,
  // Independent rim light (issue #74). false = off (D3).
  rimIndependent: z.boolean(),
  // Resting-state face shading (issue #49). false = transparent resting slots.
  restingShade: z.boolean(),

  // Press/toggle face color + darken
  usePressColor: z.boolean(),
  pressColor: hex,
  useToggleColor: z.boolean(),
  toggleColor: hex,
  pressDarken: pct0to100,

  // Ambient shadow
  ambientIntensity: pct0to100,
  ambientBlurMult: z.number().min(0),
  ambientYMult: z.number().min(0),
  ambientPressReduction: pct0to100,

  // Chrome bevel frame
  frameEnabled: z.boolean(),
  // % of containerWidth (issue #97, was px `frameWidth`); the engine caps it
  // at FRAME_MAX_W_FRAC (25%), so 100 is a generous outer bound.
  frameWidthRatio: pct0to100,
  // Resting-chrome tangency floor (issue #90) — keeps restingChromeAbove
  // (buildGridCss) strictly off the corner-tangency singularity at
  // cellTop === 0. > 0 (default 25) is load-bearing; 0 reproduces the
  // #89/#90 wedge.
  frameColorHi: hex,
  frameColor: hex,
  frameColorLo: hex,
  // Surround colour (frame ring): '' derives the frame from the face; any CSS colour derives it from that.
  surroundColor: z.string(),
  frameBevelAlpha: pct0to100,
  frameBevelWidth: z.number().min(0),
  // Conic-gradient corner bevel (issue #18) — false (default) keeps the
  // straight-edge box-shadow insets; true swaps in the aspect/radius-correct
  // conic-gradient ring (see computeFrameBevelConicStops).
  frameBevelConic: z.boolean(),

  // Mode & timing
  mode: z.enum(['click', 'toggle', 'radio']),
  speedFactor: z.number().min(-2).max(0), // log10 multiplier
  duration: z.number().min(0),
  pressDuration: z.number().min(0),
  easingPreset: z.enum([
    'bouncy', 'snappy', 'soft', 'linear',
    'red', 'brown', 'blue', 'black', 'clear', 'topre', 'buckling',
    'custom',
  ]),
  overshoot: z.boolean(),
  // Cubic-bezier x-constraint is a CSS spec rule (x in [0,1]); y is unbounded
  // (the 'bouncy' preset itself uses bzY1: 1.56) — do not clamp y.
  bzX1: z.number().min(0).max(1),
  bzY1: z.number(),
  bzX2: z.number().min(0).max(1),
  bzY2: z.number(),
  toggleHeightRatio: z.number().min(-100).max(100),

  // Border & focus
  borderWidth: z.number().min(0),
  borderColor: hex,
  borderStyle: z.enum(['solid', 'dashed', 'dotted']),
  focusColor: hex,
  focusSize: z.number().min(0),
  focusStyle: z.enum(['tint', 'glow', 'outline', 'none']),
  hoverLift: z.number().min(0),
  textWrap: z.boolean(),

  // Per-property animation timing
  shadowAnimDelay: z.number().min(0).max(45),
  colorAnimDelay: z.number().min(0).max(45),

  // Icon (Material Symbols glyph)
  iconName: z.string(),
  iconPosition: z.enum(['left', 'right']),
  iconScale: z.number().min(0),
  // em of the label font-size (issue #97, was px `iconGap`).
  iconGapEm: z.number().min(0),
  iconUseColor: z.boolean(),
  iconColor: hex,
  iconFill: z.boolean(),

  // Edge-pinned icon layout (issue #30)
  iconPlacement: z.enum(['inline', 'edge']),
  // % of containerWidth (issue #97, was px `iconInset`).
  iconInsetRatio: pct0to100,

  // Inline SVG icon (issue #31)
  iconSvg: z.string().regex(/^$|^\s*<svg[\s>]/i, { error: 'must be inline <svg> markup or empty' }),

  // Realism pack (#7a specular hotspot, #7c contact shadow)
  specularAlpha: pct0to100,
  lightAngleX: pct0to100,
  lightAngleY: pct0to100,
  specularSize: pct0to100,
  // Independent specular layer (issue #73). false = off (D3).
  specularIndependent: z.boolean(),
  contactIntensity: pct0to100,

  // Mechanical-keycap sculpt (2.1.0). taper: per-side cap-top inset (% of
  // container width); dish: face concavity depth (%). Both 0 = flat button.
  taper: pct0to100,
  dish: pct0to100,

  // Per-button variants (issue #29) — v1: color + icon family only.
  variants: z.record(
    z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, { error: 'variant keys are label slugs' }),
    z.strictObject({
      faceColor: z.string().optional(),
      textColor: z.string().optional(),
      iconName:  z.string().optional(),
      iconColor: z.string().optional(),
      // Per-segment tri-state latch accent (issue #37).
      toggleColor: z.string().optional(),
    }),
  ).default({}),

  // Travelling halo + lit channel (issue #53/#56 v2 element tree). '' = off
  // (D3) — see lib/clicky-button.js's ClickyConfig typedef for
  // glowColor/glowIntensity.
  glowColor: z.string(),
  glowIntensity: pct0to100,
  // v2 element-tree nodes (epic #56). false = node not emitted (D3).
  seat: z.boolean(),
  castShadow: z.boolean(),
  ambientOcclusion: z.boolean(),
  // Slot-layer wave C (#63, #65, #66). false = nothing emitted (D3).
  attentionPulse: z.boolean(),
  backlightBleed: z.boolean(),
  groupRing: z.boolean(),
  // Reflection (#59): -webkit-box-reflect on .btn-housing; false = off (D3).
  reflection: z.boolean(),
  // v2 element tree, wave B (epic #56). Off = no face-top / legend paint (D3).
  dishedTop: z.boolean(),
  faceTone: z.enum(['none', 'two-tone', 'inset-panel']),
  faceToneColor: z.string(),
  frostedCap: z.boolean(),
  squashOnImpact: z.boolean(),
  legendRelief: z.enum(['none', 'engraved', 'embossed']),
  legendBacklit: z.boolean(),
  // Legend wave (#84, #85, #86, #87) and #75 corner lighting. Off = D3.
  subLabel: z.string(),
  legendPlacement: z.enum(['inline', 'corner']),
  legendMasked: z.boolean(),
  labelOverflow: z.enum(['none', 'clip', 'fade', 'scale']),
  cornerLighting: z.boolean(),
  // #1 label depth, #2 icon depth, #3 state effects. 'flat' / false = off (D3).
  labelDepth: z.enum(['flat', 'engraved', 'raised']),
  iconDepth: z.enum(['flat', 'engraved', 'raised']),
  toggleGlow: z.boolean(),
  hoverFlash: z.boolean(),
  faceSweep: z.boolean(),
  // Rocker light switch (#44): shading-only tilt in toggle/radio; false = off (D3).
  lightSwitch: z.boolean(),
  // #71 skirt, #43 keycap archetype. false / 'flat' = off (D3).
  keycapSkirt: z.boolean(),
  capStyle: z.enum(['flat', 'keycap']),
  // #70 material overlay, #79 wear band. 'none' / false = off (D3).
  materialOverlay: z.enum(['none', 'brushed', 'grain']),
  wearBand: z.boolean(),

  // Unclipped focus ring (issue #58). false = off (D3).
  focusUnclipped: z.boolean(),

  // True beveled face edge (issue #68). 'none' = off (D3).
  bevelStyle: z.enum(['none', 'beveled']),

  // Face tolerance gap (issue #76). 0 = off (D3).
  faceTolerance: z.number().min(0),
});

/** @typedef {import('zod').infer<typeof ClickyConfigSchema>} ClickyConfigParsed */
