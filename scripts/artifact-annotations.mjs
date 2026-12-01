'use strict';

/**
 * Sidecar annotation map — the schema-registry-architect pattern's "small
 * sidecar map keyed by a stable id" for producers that have no standalone
 * declaration to hang a TSDoc block on: an emitted DOM element/CSS selector
 * (many share one builder function), a CSS custom-property GROUP (grouping
 * related `--*` vars is preferred over 71+ separate TSDoc blocks — see
 * agent-schema-registry-architect's brief), and a keyframe GROUP (several
 * keyframes are emitted inline inside one template literal, not as their own
 * declarations).
 *
 * Every entry below carries the three required tags:
 *   - displayName        — human-legible role name
 *   - strategicPurpose    — WHY it exists (sourced from the load-bearing
 *                            comments already in lib/clicky-button.js, never
 *                            invented — see the schema-registry-architect
 *                            invariant against fabricated purposes)
 *   - tacticalObjective   — WHAT it does at its boundary
 *
 * plus `producedBy` — a free-text pointer (function + file) to where the
 * artifact is actually emitted, for a human tracing the annotation back to
 * source. It is NOT machine-verified; scripts/gen-artifact-registry.mjs
 * verifies EXISTENCE/coverage of the artifact itself (via HTML/CSS/keyframe
 * discovery), not the accuracy of this pointer string.
 *
 * THIS FILE IS HAND-MAINTAINED. It is the source of truth the generator
 * reads FROM — never the reverse. If a var/element/keyframe discovered by
 * the generator has no entry here, that is a real gap: add the entry (from
 * ground truth), don't patch the generated manifest.
 */

// ── DOM / CSS-selector elements ──────────────────────────────────────────
// id → { selector, producedBy, displayName, strategicPurpose, tacticalObjective }
// `selector` is the literal class name (or `<class>::before` for a
// pseudo-element) the generator's HTML/CSS discovery pass looks for.
export const ELEMENT_ANNOTATIONS = {
  'btn-grid': {
    selector: 'btn-grid',
    producedBy: 'buildGridCss (lib/clicky-button.js)',
    displayName: 'Button Grid Wrapper',
    strategicPurpose:
      'The flex container that arranges N button housings per the Grid ' +
      'Layout controls (direction/wrap/gap/justify/align) — the top-level ' +
      'layout knob a consumer tunes independent of any single button’s ' +
      'own geometry.',
    tacticalObjective:
      'Flex row/column wrapper (`.btn-grid`) reading the `--grid-*` vars; ' +
      'wraps every housing buildGridHtml/buildClickyGroupHtml emits.',
  },
  'btn-scale': {
    selector: 'btn-scale',
    producedBy: 'buildGridCss (lib/clicky-button.js)',
    displayName: 'Responsive Sizing Boundary',
    strategicPurpose:
      'The unconditional container-query boundary (issue #96) that makes ' +
      'a single generated button reflow to any container size and aspect ' +
      'ratio — a consumer sizes it (flex stretch, width/height, ' +
      'aspect-ratio) and every box measurement below resolves against it ' +
      'via cq units, so the exported button "takes up the available ' +
      'space" instead of being frozen at its authored px size.',
    tacticalObjective:
      'A `container-type: size` wrapper defaulting to the authored ' +
      '`--housing-width-base`/`--housing-height-base` footprint; carries ' +
      'no paint (no overflow/isolation) so it never clips the glow halo. ' +
      'Wraps the slot/housing in every HTML builder.',
  },
  'btn-housing': {
    selector: 'btn-housing',
    producedBy: 'buildGridCss (lib/clicky-button.js)',
    displayName: 'Chrome Housing',
    strategicPurpose:
      'The chrome-framed slot a keycap sits in — carries the frame ' +
      'gradient/bevel and the ambient/contact drop-shadow that reads as ' +
      'the whole button "sitting" above the page, independent of the key ' +
      'inside it.',
    tacticalObjective:
      'Positions/sizes via `--housing-width`/`--housing-height`, paints ' +
      'the 3-stop chrome gradient (or transparent when frameless), ' +
      'applies the bevel box-shadow or drop-shadow filter (issue #54 ' +
      'frameless fix), and — when skew is active — carries the ' +
      'parallelogram shear as the shared clip boundary (issue #40). ' +
      'With config key `reflection` (boolean, default false, #59) it ' +
      'also carries `-webkit-box-reflect`, a fading mirror below, with ' +
      'no extra DOM; Firefox shows no reflection.',
  },
  'btn-housing--segmented': {
    selector: 'btn-housing--segmented',
    producedBy: 'buildGridCss (lib/clicky-button.js)',
    displayName: 'Segmented Housing Variant',
    strategicPurpose:
      'Issue #36’s shared-housing primitive — lets N buttons (e.g. a ' +
      'tri-state radio group, issue #37) read as one continuous physical ' +
      'strip instead of N separate housings, without duplicating the ' +
      'chrome/shadow rules `.btn-housing` already owns.',
    tacticalObjective:
      'Modifier class switching `.btn-cell` from absolute positioning to ' +
      'flex-row children with no gap; only emitted when `housingLayout: ' +
      "'segmented'`.",
  },
  'btn-cell': {
    selector: 'btn-cell',
    producedBy: 'buildGridCss (lib/clicky-button.js)',
    displayName: 'Button Cell (Cap Clip + Containing Block)',
    strategicPurpose:
      'The clip boundary that gives the cap its rounded silhouette and ' +
      'the containing block every absolutely-positioned descendant ' +
      '(`.clicky-btn`/`.clicky-toggle`, `.btn-face`) relies on — without ' +
      'it those descendants would escape to the shared housing and every ' +
      'segment’s face would stack on the last one painted (issue #36, ' +
      'browser-verified regression).',
    tacticalObjective:
      'Absolutely-positioned, `container-type: size` box per button; the ' +
      'position/inset formula depends on skew (housing-relative ' +
      'centering) vs. the legacy fixed frame-width inset (byte-identical ' +
      'default path, D3).',
  },
  'btn-cell::before': {
    selector: 'btn-cell::before',
    producedBy: 'buildGridCss (lib/clicky-button.js)',
    displayName: 'Cavity (`.btn-cell::before`)',
    strategicPurpose:
      'The revealed housing slot behind a descending key — the visual ' +
      'payoff of "depth". Its top-edge and square-top corrections ' +
      '(issues #54/#55) exist because a naive implementation either ' +
      'leaked the recess in too early or drew a third, cusp-producing ' +
      'arc at the top corners.',
    tacticalObjective:
      'Pseudo-element whose `top` sits exactly at `--wall-h` (the flush ' +
      'point) and whose square top + `.btn-cell`’s own clip arc together ' +
      'supply the correct rounded silhouette; painted with the ' +
      'cavity-wall color/gradient vars.',
  },
  'btn-face::before': {
    selector: 'btn-face::before',
    producedBy: 'buildFaceEdgeCss (lib/clicky-button.js)',
    displayName: 'Face-Edge Bevel + Independent Rim (Issues #68/#74)',
    strategicPurpose:
      'Epic #56\'s "face-edge" role, the owner-named v1 example of a ' +
      'boundary-ring overlay — a real, physically-motivated additive ' +
      'layer distinct from `.btn-face`\'s own flush-gated recess shadow ' +
      '(#56 §4: "the existing recess inset-shadow stack must stay ' +
      'owned by .btn-face itself; edge/top are additive overlays ' +
      'only"). Also hosts issue #74\'s root fix: the rim highlight is ' +
      'reflected light and must not dim when `.btn-face`\'s own ' +
      'background-color press-darkens, which is exactly what happened ' +
      'while the rim lived as L3 of the shared `--face-shadow-*` stack.',
    tacticalObjective:
      'Gated on `bevelStyle: \'beveled\'` and/or `rimIndependent` (D3, ' +
      'either or both may be active); merges whichever gate(s) are on ' +
      'into ONE box-shadow layer list (a single element has only one ' +
      'box-shadow property) — the bevel\'s highlight-top-left/' +
      'shadow-bottom-right insets reusing the EXISTING ' +
      '`--frame-bevel-alpha`/`--frame-bevel-alpha-shadow` vars, and/or ' +
      'the rim reading `--rim-shadow` (buildVarMap, from buildRimLayer — ' +
      'the SAME geometry the legacy shared-stack rim used, computed ' +
      'once). Carries no transform of its own (inherits KEYCAP_Y/skew ' +
      'for free as a descendant of the already-transformed `.btn-face`, ' +
      'per #56 §3).',
  },
  'btn-face-top': {
    selector: 'btn-face-top',
    producedBy: 'buildFaceInner + buildFaceTopCss (lib/clicky-button.js)',
    displayName: 'Face Top (Epic #56; Independent Specular, Issue #73)',
    strategicPurpose:
      'Epic #56\'s "face-top" role — the independent-specular root fix: ' +
      'the specular hotspot is reflected light and must not dim because ' +
      'the key moved, but the default path blends the SAME gradient ' +
      'against `.btn-face`\'s own animating `--face-pressed`/' +
      '`--face-toggled` background-color via `background-blend-mode`, ' +
      'so press-darken darkens the highlight too — physically wrong.',
    tacticalObjective:
      'Gated on `specularIndependent` (and `specularAlpha > 0`, matching ' +
      'sharedFaceCssProps\' own gate) so default output stays ' +
      'byte-identical (D3); paints the SAME radial-gradient hotspot ' +
      '(`--light-x`/`--light-y`/`--specular-alpha`/`--specular-size`) but ' +
      'via plain alpha compositing — no blend mode — so its value never ' +
      're-derives from whatever is painted underneath. Carries no ' +
      'transform of its own (inherits KEYCAP_Y/skew for free as a ' +
      'descendant of the already-transformed `.btn-face`, per #56 §3). ' +
      'Wave B (epic #56) also emits it for four face-top keys, each ' +
      'boolean/enum and default off (D3): `dishedTop` (#69, the `dish` ' +
      'bowl gradients move here from `.btn-face`), `faceTone` (#72, ' +
      '\'two-tone\' lower half or \'inset-panel\', coloured by ' +
      '`faceToneColor`, \'\' = darker face mix), `frostedCap` (#77, ' +
      '@supports-gated `-webkit-backdrop-filter`/`backdrop-filter` blur ' +
      'over the wall and cavity paint, face fill transparent, face keeps ' +
      '`isolation: isolate`), and `squashOnImpact` (#78, scale while ' +
      'pressed, only under prefers-reduced-motion: no-preference). ' +
      'Config key `lightSwitch` (#44, boolean, default false, D3; toggle ' +
      'and radio mode only) also emits it as the rocker plate: mirrored ' +
      'linear gradients with a hinge line at 50% paint the tilt (checked ' +
      '= UP, unchecked = DOWN) while the face and wall stop translating; ' +
      'shading only, no rotateX/perspective. ' +
      '`keycapSkirt` (#71, default false) insets it on all four sides as ' +
      'the keycap top surface, background-color inherited from the face, ' +
      'and shades the exposed `.btn-face` band as four sloped sides; ' +
      '`capStyle` \'keycap\' (#43, default \'flat\') turns on the skirt ' +
      'and `dishedTop` and floors `dish` at 35 and `wallHRatio` at 24. ' +
      '`cornerLighting` (#75, boolean, default false, D3) adds four ' +
      'radial corner overlays sized from `--radius-tl/tr/br/bl` (falling ' +
      'back to `--radius`): top-left lit, bottom-right shaded; inset and ' +
      'radius unchanged. State effects (#3), each boolean, default false ' +
      '(D3): `toggleGlow` adds an inset box-shadow glow while a toggle is ' +
      'checked; `hoverFlash` runs `clicky-hover-flash` on pointer hover; ' +
      '`faceSweep` adds a `.btn-face-sweep` child. Animations only under ' +
      '(hover: hover) and prefers-reduced-motion: no-preference.',
  },
  'btn-face-top::before': {
    selector: 'btn-face-top::before',
    producedBy: 'buildFaceTopCss (lib/clicky-button.js)',
    displayName: 'Face-Top Material Overlay (Issue #70)',
    strategicPurpose:
      'Separates material from colour: a texture on its own blended ' +
      'layer instead of hand-tuned knobs in the face gradient and ' +
      'specular stack (#70, design §1).',
    tacticalObjective:
      'Emitted only when config key `materialOverlay` (enum ' +
      '\'none\' | \'brushed\' | \'grain\', default \'none\', D3) is not ' +
      '\'none\'. Fills `.btn-face-top` with a CSS-gradient texture ' +
      '(repeating linear for brushed, repeating radial/conic for grain; no ' +
      'SVG filter, no feTurbulence) blended with `mix-blend-mode: soft-light`.',
  },
  'btn-face-top::after': {
    selector: 'btn-face-top::after',
    producedBy: 'buildFaceTopCss (lib/clicky-button.js)',
    displayName: 'Face-Top Wear Band (Issue #79)',
    strategicPurpose:
      'A subtle lighter band where a thumb has worn the finish, on its ' +
      'own layer so it does not move with press-darken (#79, design §1).',
    tacticalObjective:
      'Emitted only when config key `wearBand` (boolean, default false, ' +
      'D3) is on. A soft white radial-gradient patch just below centre of ' +
      '`.btn-face-top`, plain alpha compositing, pointer-events none.',
  },
  'btn-wall': {
    selector: 'btn-wall',
    producedBy: 'buildButtonWallCss (lib/clicky-button.js)',
    displayName: 'Button Wall (Moving Keycap Side)',
    strategicPurpose:
      'A real element, not a drop-shadow, so the moving side of the ' +
      'keycap can carry its own independent left-right gradient while ' +
      'still hugging the cap’s rounded silhouette at any corner radius ' +
      '— and so it can mirror the cap’s transform through parallel ' +
      'hover/press/toggle rules (issue #12’s single source of truth, ' +
      'KEYCAP_Y).',
    tacticalObjective:
      'True-extrusion geometry (starts below the cap’s corner arcs, ' +
      'square-topped, rounded only at the bottom) painted behind ' +
      '`.btn-face`, background gradient from the button-wall vars, ' +
      'mirrors `.btn-face`’s transform via KEYCAP_Y.',
  },
  'btn-press': {
    selector: 'btn-press',
    producedBy: 'buildFaceInner / buildClickFaceCss (lib/clicky-button.js)',
    displayName: 'Click-Mode Press Crossfade Layer (Issue #50)',
    strategicPurpose:
      'Keeps the JS-driven click press off the main thread: the pressed ' +
      'color and recess shadow are pre-painted on this layer and faded in ' +
      'by opacity (a compositor property) instead of animating ' +
      '`.btn-face` box-shadow/background-color on every keyframe tick.',
    tacticalObjective:
      'Empty aria-hidden first child of a click-mode `.btn-face`, z-index ' +
      '-1 inside the isolated face; `::before` paints `--face-pressed` ' +
      'over the face background images and resting shadow stack, ' +
      '`::after` paints `--face-shadow-recess`; both opacity 0 at rest, ' +
      'will-change scoped to `.clicky-press`.',
  },
  'clicky-btn': {
    selector: 'clicky-btn',
    producedBy: 'buildClickFaceCss (lib/clicky-button.js)',
    displayName: 'Click-Mode Button Element',
    strategicPurpose:
      'Click mode’s interactive element — a spring that always ' +
      'completes its press-and-release cycle once triggered (JS-driven ' +
      '`.clicky-press`) while also supporting a plain, JS-free `:active` ' +
      'hold (keyboard Space, static tap) with no dependency on the ' +
      'enhancer script.',
    tacticalObjective:
      '`<button>` carrying `:hover`/`:active`/`:focus-visible` state ' +
      'rules and the clicky-transform-cycle/clicky-shadow-cycle/' +
      'clicky-color-cycle/clicky-icon-color-cycle keyframe bindings.',
  },
  'clicky-toggle': {
    selector: 'clicky-toggle',
    producedBy: 'buildToggleFaceCss (lib/clicky-button.js)',
    displayName: 'Toggle/Radio-Mode Button Element',
    strategicPurpose:
      'Toggle mode’s persistent on/off (or, for radio — issue #37 — ' +
      'tri-state) element, built on a visually-hidden native `<input>` ' +
      'so the checked state is real form state, not a JS-tracked class — ' +
      '`:has(input:checked)` reads it without any script.',
    tacticalObjective:
      '`<label>` wrapping a visually-hidden checkbox/radio input plus ' +
      '`.btn-wall`/`.btn-face`; carries the toggle-press-on/off, ' +
      'toggle-xform-on/off, toggle-icon-color-on/off keyframe bindings ' +
      'for the `.toggle-did-interact` JS-driven bounce.',
  },
  'btn-face': {
    selector: 'btn-face',
    producedBy: 'sharedFaceCssProps (lib/clicky-button.js)',
    displayName: 'Button Face (Cap Top Surface)',
    strategicPurpose:
      'The visible top surface of the keycap — the element that actually ' +
      'reads as "pressed" via its inset box-shadow and background-color ' +
      'darken, shared byte-for-byte between click and toggle mode ' +
      '(sharedFaceCssProps) so the two modes can never drift apart on ' +
      'the properties they share.',
    tacticalObjective:
      'Flex container centering the label/icon, painted with ' +
      '`--face-color`/`--face-pressed`/`--face-toggled`, clipped to the ' +
      'same border-radius as `.btn-cell`, carrying the multi-layer inset ' +
      'box-shadow buildFaceShadow computes.',
  },
  'btn-legend': {
    selector: 'btn-legend',
    producedBy: 'buildFaceInner + buildButtonWallCss (lib/clicky-button.js)',
    displayName: 'Button Legend (Epic #56)',
    strategicPurpose:
      'The v2 element tree\'s one always-emitted new node: a single home ' +
      'for the icon and label, so legend features (#80 engraved, #81 ' +
      'counter-transforms, #83 backlit) get their own box without ' +
      'touching the face (claudedocs/v2-element-tree-design.md §1).',
    tacticalObjective:
      '`<span class="btn-legend">` wraps `.btn-icon` and `.btn-label` ' +
      'inside `.btn-face`, after `.btn-press`. Base rule is ' +
      '`display: contents`, so the face flex centering, gap and the ' +
      'edge icon\'s containing block are unchanged. Under skew (#81) it ' +
      'becomes a flex box carrying the one counter-skew transform for ' +
      'icon + label (the edge-icon variant stays `display: contents` and ' +
      'counter-skews the label). Config keys `legendRelief` (#80, ' +
      '\'engraved\'/\'embossed\' dual text-shadow) and `legendBacklit` ' +
      '(#83, currentColor glow) add one inherited `text-shadow` list; ' +
      'both default off (D3). Legend wave keys, each default off (D3): ' +
      '`legendPlacement` (#85, \'inline\'|\'corner\': label pinned ' +
      'top-left, icon centred), `legendMasked` (#86, face specular ' +
      'clipped into the text via background-clip: text, @supports-gated), ' +
      '`labelOverflow` (#87, \'none\'|\'clip\'|\'fade\'|\'scale\'; ' +
      'scale sets `--label-chars` on `.btn-label` and makes the face an ' +
      'inline-size container).' +
      ' `labelDepth` (#1, \'flat\'|\'engraved\'|\'raised\', default ' +
      '\'flat\', D3) sets a dual text-shadow on `.btn-label` only; ' +
      '`iconDepth` (#2, same enum, independent) sets two chained ' +
      '`filter: drop-shadow()` on `.btn-icon` only.',
  },
  'btn-face-sweep': {
    selector: 'btn-face-sweep',
    producedBy: 'buildFaceInner + buildStateEffectsCss (lib/clicky-button.js)',
    displayName: 'Face Shine Sweep (Issue #3)',
    strategicPurpose:
      'A specular shine that crosses the cap on hover so the button feels ' +
      'alive, kept on the face-top layer so the face box-shadow stack and ' +
      'press-darken are untouched.',
    tacticalObjective:
      'Emitted inside `.btn-face-top` only when config key `faceSweep` ' +
      '(boolean, default false, D3) is true. Absolute, inset 0, radius ' +
      'inherited, overflow hidden (clipped to the cap); its ::before ' +
      'gradient runs `clicky-face-sweep` on pointer hover, only under ' +
      'prefers-reduced-motion: no-preference.',
  },
  'btn-sublabel': {
    selector: 'btn-sublabel',
    producedBy: 'buildFaceInner + buildLegendLayoutCss (lib/clicky-button.js)',
    displayName: 'Button Sub-label (Issue #84)',
    strategicPurpose:
      'A caption line under the main legend (a shortcut hint such as ' +
      '⌘K or \'shift\') with its own scale and spacing, which the single ' +
      'icon + label flex row could not express.',
    tacticalObjective:
      'Emitted inside `.btn-legend`, after `.btn-label`, only when config ' +
      'key `subLabel` (string, default \'\', D3) is non-empty; text is ' +
      'HTML-escaped. The legend becomes a wrapping flex box and the ' +
      'sub-label takes a full row at 0.62em. Under `legendPlacement` ' +
      '\'corner\' it pins bottom-left.',
  },
  'btn-slot': {
    selector: 'btn-slot',
    producedBy: 'buildSingleButtonHtml / buildClickyHtml / segmented group HTML + buildGridCss (lib/clicky-button.js)',
    displayName: 'Button Slot (Issue #67)',
    strategicPurpose:
      'The unclipped paint box around `.btn-housing` that hosts halo ' +
      'paint (glow #53; later group ring #66 and attention pulse #63) ' +
      'outside the housing\'s clip.',
    tacticalObjective:
      'Emitted only when a slot feature is active (`slotActive`: ' +
      '`glowColor` set), so default output is byte-identical (D3). ' +
      'No overflow or isolation, so the glow halo is never clipped. ' +
      'Also emitted for `seat`, `ambientOcclusion`, segmented ' +
      '`castShadow`, `attentionPulse` (#63), `backlightBleed` (#65) and ' +
      'segmented `groupRing` (#66), which outlines the slot as a ' +
      'selection ring around the segment bank.',
  },
  'btn-glow': {
    selector: 'btn-glow',
    producedBy: 'buildSingleButtonHtml / buildClickyHtml / segmented group HTML + buildGridCss (lib/clicky-button.js)',
    displayName: 'Button Glow (Issue #53)',
    strategicPurpose:
      'The face glow halo, painted as a sibling of `.btn-housing` inside ' +
      '`.btn-slot` so the housing clip cannot cut it off.',
    tacticalObjective:
      'Empty decorative `<div class="btn-glow">`, one per segment, ' +
      'gated on `glowColor` with `.btn-slot`; lights on press or ' +
      'checked via `.btn-slot:has(...)`, positioned per segment by ' +
      'nth-child.',
  },
  'btn-seat': {
    selector: 'btn-seat',
    producedBy: 'SEAT_HTML via buildSingleButtonHtml / buildClickyHtml / segmented group HTML + buildGridCss (lib/clicky-button.js)',
    displayName: 'Button Seat (Epic #56; Issues #60, #62)',
    strategicPurpose:
      'The layer painted behind the housing: mounting plate, bezel, ' +
      'screws (#60) and the ambient-occlusion crease (#62).',
    tacticalObjective:
      'Gated on config keys `seat` or `ambientOcclusion` (both boolean, ' +
      'default false, D3). First child of `.btn-slot`, before ' +
      '`.btn-housing`, absolutely positioned with no z-index so the ' +
      'housing paints above it by DOM order. Inset by ' +
      '`--slot-breathing-room` when the slot is padded, so it covers the ' +
      'housing box only. With `seat` on it paints the recessed plate. ' +
      'Its presence shifts every later slot child one nth-child position.',
  },
  'btn-seat::after': {
    selector: 'btn-seat::after',
    producedBy: 'buildGridCss (lib/clicky-button.js)',
    displayName: 'Seat Ambient-Occlusion Crease (Issue #62)',
    strategicPurpose:
      'Hosts the dark crease where the key meets its seat (#62).',
    tacticalObjective:
      'Emitted only when config key `ambientOcclusion` (boolean, default ' +
      'false) is on. Overlay filling the seat box, painting a tight dark ' +
      'outer box-shadow that follows the inherited radius.',
  },
  'btn-cast': {
    selector: 'btn-cast',
    producedBy: 'segmented group HTML + buildGridCss (lib/clicky-button.js)',
    displayName: 'Neighbour Cast Shadow (Epic #56; Issue #61)',
    strategicPurpose:
      'The shadow a key casts onto its neighbour inside a shared ' +
      'segmented housing (#61).',
    tacticalObjective:
      'Gated on config key `castShadow` (boolean, default false, D3) and ' +
      'the segmented housing. One empty `<div class="btn-cast">` per ' +
      'segment inside `.btn-slot`, after the glows so their nth-child ' +
      'positions are unchanged; each is placed over its segment by ' +
      'nth-child and paints an outer shadow right and down. On a ' +
      'separate (non-segmented) housing `castShadow` instead adds a ' +
      'frame-level `drop-shadow` filter on `.btn-housing` (no DOM).',
  },
  'btn-slot::before': {
    selector: 'btn-slot::before',
    producedBy: 'buildGridCss (lib/clicky-button.js)',
    displayName: 'Backlight Bleed (Epic #56; Issue #65)',
    strategicPurpose:
      'Light escaping around the key from behind (backlit keyboard): the ' +
      'housing glows, not the face, so it lives on the slot layer.',
    tacticalObjective:
      'Emitted only when config key `backlightBleed` (boolean, default ' +
      'false, D3) is on. Absolute overlay over the housing box (inset by ' +
      'the slot padding), painted before the housing by DOM order, with a ' +
      'warm outer box-shadow.',
  },
  'btn-slot::after': {
    selector: 'btn-slot::after',
    producedBy: 'buildGridCss (lib/clicky-button.js)',
    displayName: 'Attention Pulse (Epic #56; Issue #63)',
    strategicPurpose:
      'A "press me" breathing glow for demos, onboarding and empty states.',
    tacticalObjective:
      'Emitted only when config key `attentionPulse` (boolean, default ' +
      'false, D3) is on. Outer box-shadow halo whose opacity runs ' +
      '`clicky-attention-pulse` only under prefers-reduced-motion: ' +
      'no-preference; reduced motion sets `animation: none` (opacity 0).',
  },
  'btn-label': {
    selector: 'btn-label',
    producedBy: 'buildButtonWallCss (lib/clicky-button.js)',
    displayName: 'Button Label',
    strategicPurpose:
      'Wraps the visible text so it can be clipped/truncated ' +
      'independently of the icon and the face’s own padding/flex ' +
      'layout.',
    tacticalObjective:
      '`<span class="btn-label">` — block, min-width 0, overflow ' +
      'hidden, inherits the face’s white-space setting.',
  },
  'btn-icon': {
    selector: 'btn-icon',
    producedBy: 'buildButtonWallCss (lib/clicky-button.js)',
    displayName: 'Button Icon',
    strategicPurpose:
      'A decorative, `aria-hidden` glyph beside the label — either a ' +
      'Material Symbols ligature (self-contained font declaration, so ' +
      'exported buttons need only the webfont `<link>`) or inline SVG ' +
      '(issue #31), sized off `--icon-size` with the em-trap explicitly ' +
      'documented (buildIconSvgCss) so a future edit doesn’t ' +
      'reintroduce double-scaling.',
    tacticalObjective:
      '`<span class="btn-icon">` sized/colored from the icon vars, FILL ' +
      'driven by `--icon-fill`, optionally repositioned to the face edge ' +
      '(buildIconPlacementCss, issue #30) or sized as inline SVG ' +
      '(buildIconSvgCss, issue #31).',
  },
  'btn-divider': {
    selector: 'btn-divider',
    producedBy: 'buildGridCss / segmentedCss branch (lib/clicky-button.js)',
    displayName: 'Segment Divider',
    strategicPurpose:
      'A thin metal-bead ridge BETWEEN adjacent segments in a segmented ' +
      'housing, deliberately NOT a shared trough — each segment keeps ' +
      'its own cavity so the revealed-darkness still visually correlates ' +
      'with which segment is actually pressed (issue #36’s pinned ' +
      'reasoning).',
    tacticalObjective:
      'Fixed-width flex child (`--segment-divider-width`) with a ' +
      'diagonal highlight/shadow gradient; only emitted between segments ' +
      "when `housingLayout: 'segmented'`.",
  },
  'seg-first': {
    selector: 'seg-first',
    producedBy:
      'buildGridCss / segmentedCss branch (lib/clicky-button.js); class ' +
      'assigned in buildSegmentedHousingHtml',
    displayName: 'First-Segment Corner Class',
    strategicPurpose:
      'Only the outer edge of the first/last segment in a shared housing ' +
      'should keep the real corner radius — the inner edges square off ' +
      'so adjoining segments read as one continuous strip, not N rounded ' +
      'buttons touching.',
    tacticalObjective:
      'Modifier class applied to `.btn-cell`/`::before`/`.btn-face` on ' +
      'the first segment, setting `border-radius: <tl> 0 0 <bl>`.',
  },
  'seg-last': {
    selector: 'seg-last',
    producedBy:
      'buildGridCss / segmentedCss branch (lib/clicky-button.js); class ' +
      'assigned in buildSegmentedHousingHtml',
    displayName: 'Last-Segment Corner Class',
    strategicPurpose:
      'Same reasoning as seg-first, mirrored for the trailing edge of a ' +
      'segmented strip.',
    tacticalObjective:
      'Modifier class applied to `.btn-cell`/`::before`/`.btn-face` on ' +
      'the last segment, setting `border-radius: 0 <tr> <br> 0`.',
  },
};

// Modifier/state/per-instance classes the discovery pass will see in
// generated HTML that are NOT independent structural producers (they are
// behavior hooks or per-instance dynamic slugs derived FROM a label/icon
// name, not a fixed emitted element) — excluded from element gap-tracking
// so they never falsely show up as "missing" annotations. `label-<slug>`
// is a regex since the slug itself is caller-controlled data, not a fixed
// id.
export const ELEMENT_EXCLUDE_EXACT = new Set([
  'icon-only',
  'material-symbols-rounded',
  'btn-icon-svg',
  'icon-edge',
  'icon-left',
  'icon-right',
  'clicky-press',
  'toggle-did-interact',
]);
export const ELEMENT_EXCLUDE_PATTERNS = [/^label-/];

// ── CSS custom-property groups ────────────────────────────────────────────
// id → { vars: [...], displayName, strategicPurpose, tacticalObjective }
// Every `--*` var buildVarMap can ever emit (across every feature branch)
// must appear in EXACTLY ONE group's `vars` array — enforced by
// scripts/gen-artifact-registry.mjs via a live diff against buildClickyVars
// output across a representative config matrix (never hand-counted).
export const CSS_VAR_GROUPS = {
  'grid-layout': {
    vars: ['--grid-direction', '--grid-wrap', '--grid-gap', '--grid-justify', '--grid-align'],
    displayName: 'Grid Layout Vars',
    strategicPurpose:
      'Backs the Grid Layout control card (flex direction/wrap/gap/' +
      'justify/align) — the only var group that governs `.btn-grid` ' +
      'rather than any individual button.',
    tacticalObjective:
      "Feeds `.btn-grid`'s flex-direction/flex-wrap/gap/justify-content/" +
      'align-items directly, one-to-one with the matching config keys.',
  },
  'housing-geometry': {
    vars: ['--housing-width', '--housing-height', '--container-width', '--container-height', '--housing-width-base', '--housing-height-base'],
    displayName: 'Housing & Container Dimensions',
    strategicPurpose:
      'The base pixel geometry every other measurement (radius clamps, ' +
      'wall height, press depth, shadow layering) is computed relative ' +
      'to — segment-aware (W0 grows with segmentCount) and skew-aware ' +
      '(widened to reserve space for the sheared parallelogram, issue ' +
      '#40).',
    tacticalObjective:
      '`--housing-width`/`--housing-height` (post skew-widen), ' +
      '`--container-width`/`--container-height` (the caller’s raw ' +
      'config values, unwidened); `--housing-width-base`/' +
      '`--housing-height-base` are the always-px authored footprint that ' +
      'sizes the `.btn-scale` responsive wrapper and serves as the no-cq ' +
      'fallback (issue #96).',
  },
  radius: {
    vars: ['--radius', '--radius-bot', '--radius-tl', '--radius-tr', '--radius-br', '--radius-bl'],
    displayName: 'Corner Radius Vars',
    strategicPurpose:
      'Two independent radius families — the face/cap radius (uniform ' +
      '`--radius` or, when `radiusCorners` is set, four independent ' +
      'per-corner scalars, issue #35) and the chrome housing’s own ' +
      'separate, always-uniform `--radius-bot` — must never be ' +
      'conflated, since the housing’s chrome frame and the cap’s face ' +
      'are allowed to look different.',
    tacticalObjective:
      '`--radius`/`--radius-tl/tr/br/bl` clamp to the smaller of the ' +
      'ratio-derived value and the housing’s own half-width/' +
      'half-height (maxRadiusPx), then (per-corner only) the CSS spec’s ' +
      'own adjacent-corner-overlap algorithm (clampRadiusCorners); ' +
      '`--radius-bot` is the chrome housing’s independent ' +
      'derived (concentric) housing radius.',
  },
  skew: {
    vars: ['--skew-x-angle', '--skew-y-angle', '--skew-widen-y'],
    displayName: 'Parallelogram Skew Vars',
    strategicPurpose:
      'Issue #40’s single shared clamp authority (resolveSkew) feeds ' +
      'these — every consumer site (housing transform, wall ' +
      'counter-skew, icon edge transform) must read the SAME resolved ' +
      'angles or a mismatch would desync the reserved space from the ' +
      'transform actually painted.',
    tacticalObjective:
      'Only emitted when either axis is non-zero (byte-identical ' +
      'default output otherwise, D3); `--skew-widen-y` backs ' +
      '`.btn-cell`’s housing-relative vertical centering.',
  },
  segmented: {
    vars: ['--segment-divider-width'],
    displayName: 'Segmented-Housing Vars',
    strategicPurpose:
      'The one var the segmented-housing layout (issue #36) needs ' +
      'beyond the shared radius/geometry vars above — the divider ridge ' +
      'width between adjacent segments.',
    tacticalObjective:
      "Only emitted when `housingLayout: 'segmented'`; feeds " +
      '`.btn-divider`’s flex-basis.',
  },
  'face-color-family': {
    vars: ['--face-color', '--face-pressed', '--face-toggled', '--text-color', '--border'],
    displayName: 'Face Color Family',
    strategicPurpose:
      'The single derivation point (deriveFaceColorFamily, issue #29’s ' +
      'flagged riskiest part) that computes the pressed/toggled face ' +
      'colors from faceColor + the use-flags + pressDarken — both the ' +
      'base var map and buildVariantsCss call the SAME function so a ' +
      'per-button variant can never recompute only some of these and ' +
      'silently desync the press/toggle animation from the base color.',
    tacticalObjective:
      '`--face-color` (base), `--face-pressed`/`--face-toggled` ' +
      '(darkened per pressDarken, optionally substituting pressColor/' +
      'toggleColor), `--text-color`, `--border` (shorthand or "none").',
  },
  typography: {
    vars: ['--font-size', '--font-weight', '--letter-spacing'],
    displayName: 'Typography Vars',
    strategicPurpose:
      'Label sizing/weight/spacing — `--font-size` in particular ' +
      'carries a generation-time px fallback here (this group) ' +
      'alongside a live `cqi`-unit override in the `@supports` block ' +
      '(D5), so pre-container-query browsers still get a valid, frozen ' +
      'layout.',
    tacticalObjective:
      '`--font-size` (px, from fontSizeRatio or a min() default), ' +
      '`--font-weight`, `--letter-spacing` (em).',
  },
  'focus-ring': {
    vars: ['--focus-color', '--focus-size'],
    displayName: 'Focus Ring Vars',
    strategicPurpose:
      'Backs the four selectable focus-visible treatments (tint/glow/' +
      'outline/none, buildFocusVisibleCss) with one shared color/size ' +
      'pair so switching treatments never requires re-tuning the color ' +
      'separately per style.',
    tacticalObjective: '`--focus-color`, `--focus-size` (px).',
  },
  'interaction-affordance': {
    vars: ['--hover-lift', '--text-wrap'],
    displayName: 'Hover Lift & Text Wrap',
    strategicPurpose:
      'Two independent, unrelated-but-small interaction affordances (a ' +
      'hover-only pointer-device rise, and whether the label may wrap) ' +
      'grouped together because neither warrants its own family.',
    tacticalObjective:
      '`--hover-lift` (px, 0 disables the hover transform), ' +
      "`--text-wrap` ('normal' | 'nowrap').",
  },
  icon: {
    vars: [
      '--icon-size', '--icon-gap', '--icon-color', '--icon-fill',
      '--icon-color-pressed', '--icon-inset', '--icon-clearance',
    ],
    displayName: 'Icon Vars',
    strategicPurpose:
      'Covers both icon sources (Material Symbols ligature and inline ' +
      'SVG, issue #31) and both placements (inline beside the label, or ' +
      'edge-pinned via issue #30) from one var family, so a consumer ' +
      'switching source/placement never has to touch a second, parallel ' +
      'set of properties.',
    tacticalObjective:
      '`--icon-size`/`--icon-gap`/`--icon-color`/`--icon-fill`/' +
      '`--icon-color-pressed` always emitted; `--icon-inset`/' +
      "`--icon-clearance` only when iconPlacement is 'edge' (D3). " +
      '`--icon-gap` is em (iconGapEm) and `--icon-inset` is iconInsetRatio ' +
      '% of the face width, live in the cq block (#97).',
  },
  'specular-hotspot': {
    vars: ['--light-x', '--light-y', '--specular-alpha', '--specular-size'],
    displayName: 'Specular Hotspot Vars (Realism Pack #7a)',
    strategicPurpose:
      'An optional glint gradient that reads as a light source hitting ' +
      'the cap — off by default (specularAlpha: 0) so pre-existing ' +
      'exports/snapshots stay byte-identical (D3); the vars are emitted ' +
      'unconditionally (harmless) while the gradient itself is gated on ' +
      'specularAlpha > 0 in sharedFaceCssProps.',
    tacticalObjective:
      '`--light-x`/`--light-y` (%, light-source position), ' +
      '`--specular-alpha`, `--specular-size` (falloff radius).',
  },
  'keycap-sculpt': {
    vars: ['--taper', '--dish'],
    displayName: 'Mechanical-Keycap Sculpt Vars (2.1.0)',
    strategicPurpose:
      'Turns the flat-top button into a sculpted keyboard keycap: `--taper` ' +
      'narrows the cap top so the wall/skirt flares to a trapezoid, `--dish` ' +
      'concaves the face top. Both default 0 → straight-walled flat button, ' +
      'byte-identical (D3); the geometry/gradient is gated on taper/dish > 0.',
    tacticalObjective:
      '`--taper` (px, per-side cap-top inset consumed by the face left/right ' +
      'and the wall clip-path trapezoid), `--dish` (0..1 concavity depth for ' +
      'the face bowl radial-gradients).',
  },
  'button-wall-finish': {
    vars: [
      '--button-wall-color', '--button-wall-shadow-alpha',
      '--button-wall-shadow-edge-ratio', '--button-wall-gradient-lo',
      '--button-wall-gradient-hi',
    ],
    displayName: 'Button-Wall Finish Vars',
    strategicPurpose:
      'The moving side of the keycap’s own independent color/alpha/' +
      'edge-darken/gradient-spread family — deliberately separate from ' +
      'the cavity-wall family below so the two surfaces (moving key vs. ' +
      'static housing slot) can be tuned to read as different ' +
      'materials.',
    tacticalObjective:
      '`--button-wall-color` (from deriveFaceColorFamily), plus the L-R ' +
      'multiply-blend gradient stops consumed by `.btn-wall`’s ' +
      'background-image.',
  },
  'cavity-wall-finish': {
    vars: [
      '--cavity-wall-color', '--cavity-wall-shadow-alpha',
      '--cavity-wall-shadow-edge-ratio', '--cavity-wall-gradient-lo',
      '--cavity-wall-gradient-hi',
    ],
    displayName: 'Cavity-Wall Finish Vars',
    strategicPurpose:
      'The static housing slot’s own independent finish family, ' +
      'defaulting to the chrome frame color (or a darkened button-wall ' +
      'color when frameless) so the revealed channel always reads as ' +
      'occluded relative to the wall, never brighter.',
    tacticalObjective:
      '`--cavity-wall-color`, plus the L-R multiply-blend gradient ' +
      'stops consumed by `.btn-cell::before`’s background-image.',
  },
  'ambient-shadow': {
    vars: ['--ambient-color', '--ambient-blur', '--ambient-y', '--ambient-spread'],
    displayName: 'Ambient (Housing) Shadow Vars',
    strategicPurpose:
      'The diffuse drop-shadow that reads as the whole button sitting ' +
      'above the page — shares its geometry source (housingShadowLayers) ' +
      'with the contact-shadow layer below, so the two can never ' +
      'independently drift.',
    tacticalObjective:
      '`--ambient-color`/`--ambient-blur`/`--ambient-y` feed the ' +
      'resting-state box-shadow/filter baseline; `--ambient-spread` is a ' +
      'fixed 0px (no spread on the ambient layer).',
  },
  'housing-shadow': {
    vars: [
      '--housing-shadow', '--housing-shadow-pressed',
      '--housing-drop-shadow', '--housing-drop-shadow-pressed',
    ],
    displayName: 'Housing Shadow (Resting/Pressed) Vars',
    strategicPurpose:
      'Framed housings use the cheaper, compositor-friendlier ' +
      'box-shadow; frameless housings must use drop-shadow instead, ' +
      'since an outer box-shadow is clipped out of its own caster’s ' +
      'transparent border box and leaves a hard-edged unshadowed ' +
      'rectangle as the key presses down (issue #54) — this is why BOTH ' +
      'forms exist, gated on frameEnabled.',
    tacticalObjective:
      '`--housing-shadow`/`--housing-shadow-pressed` (box-shadow ' +
      'strings, always emitted); `--housing-drop-shadow`/' +
      '`--housing-drop-shadow-pressed` (filter strings, only emitted ' +
      'when frameless).',
  },
  'face-shadow': {
    vars: ['--face-shadow-resting', '--face-shadow-pressed', '--face-shadow-recess'],
    displayName: 'Face Inset Shadow Vars',
    strategicPurpose:
      'The multi-layer inset shadow (buildFaceShadow) that makes the ' +
      'cap read as recessed once pressed — carries the pre-computed px ' +
      'fallback for browsers that can’t parse cq units (D5); the live ' +
      'cqb-unit version is a separate `@supports` override, not this ' +
      'var.',
    tacticalObjective:
      '`--face-shadow-resting` (always the un-pressed layer stack; with ' +
      '`restingShade` on, the default, its two recess slots carry a faint ' +
      'edge vignette and bottom falloff scaled from the pressed recess ' +
      'alphas so the resting cap is not flat, issue #49); ' +
      '`--face-shadow-pressed` (the pressed stack, UNLESS the key never ' +
      'travels past flush — resolveShadowTiming’s `animates` gate — in ' +
      'which case it equals resting, since nothing can shadow a key ' +
      'that never enters the channel); `--face-shadow-recess` (only the ' +
      'press-grown recess layers, same gate, faded in on `.btn-press::after` ' +
      'by the click-mode opacity crossfade, issue #50).',
  },
  'rim-highlight': {
    vars: ['--rim-shadow'],
    displayName: 'Independent Rim Light Var (Issue #74)',
    strategicPurpose:
      'The root fix for the rim highlight dimming under press-darken: ' +
      'as L3 of the shared `--face-shadow-*` stack it co-animated with ' +
      '`.btn-face`\'s own recess layers and background-color; as this ' +
      'standalone var (consumed by the face-edge overlay, ' +
      'buildFaceEdgeCss) it holds its exact resting value through the ' +
      'press.',
    tacticalObjective:
      '`--rim-shadow` — a single inset box-shadow value from ' +
      'buildRimLayer, the SAME geometry (rimHeightRatio/highlightColor/' +
      'highlightOpacity/topHighlight) the legacy shared-stack rim (L3 of ' +
      '`--face-shadow-resting`/`-pressed`) already used; emitted only ' +
      'when `rimIndependent` is on (D3), with a live cqb-unit override in ' +
      'the same `@supports (width: 1cqi)` block as `--face-shadow-*`.',
  },
  'wall-travel': {
    vars: ['--wall-h', '--press-translate', '--toggle-height'],
    displayName: 'Wall Height & Press-Travel Vars',
    strategicPurpose:
      'The core depth-illusion measurements — how tall the visible wall ' +
      'band is, how far the key travels on press, and how far it rests ' +
      'when toggled on — that resolveShadowTiming’s flush-point math ' +
      '(and nearly every geometry consumer in buildVarMap) is ' +
      'ultimately computed relative to.',
    tacticalObjective:
      '`--wall-h` (px, from wallHRatio), `--press-translate` (px, from ' +
      'pressDepthRatio), `--toggle-height` (px, a ratio of ' +
      'press-translate).',
  },
  'frame-chrome': {
    vars: [
      '--frame-width', '--frame-color', '--frame-color-hi', '--frame-color-lo',
      '--frame-bevel-alpha', '--frame-bevel-alpha-shadow', '--frame-bevel-width',
    ],
    displayName: 'Chrome Frame Vars',
    strategicPurpose:
      'The Chrome Frame control card’s straight-edge bevel treatment — ' +
      'the default (frameBevelConic: false) path that stays ' +
      'byte-identical to pre-#18 output; the conic-gradient alternative ' +
      'is a separate var group below.',
    tacticalObjective:
      '`--frame-width` (frameWidthRatio % of containerWidth, #97; clamped to the smaller of 25% of containerWidth ' +
      '/ 40% of containerHeight), the 3-stop gradient colors, and the ' +
      'bevel alpha/width feeding the four straight-edge box-shadow ' +
      'insets.',
  },
  'frame-bevel-conic': {
    vars: [
      '--frame-bevel-conic-tr-start', '--frame-bevel-conic-tr-end',
      '--frame-bevel-conic-bl-start', '--frame-bevel-conic-bl-end',
    ],
    displayName: 'Conic Bevel Transition-Zone Vars (Issue #18)',
    strategicPurpose:
      'The straight-edge bevel reads correctly only at the top-left/' +
      'bottom-right corners where both adjoining edges agree on color; ' +
      'at top-right/bottom-left it produces a hard jump on the rounded ' +
      'corner arc. These four stop angles are computed per-instance ' +
      'against THIS housing’s real aspect ratio and chrome radius ' +
      '(computeFrameBevelConicStops) — never hardcoded degrees, since a ' +
      'fixed angle desyncs from a non-square housing or a changed ' +
      'the concentric-derived housing radius.',
    tacticalObjective:
      "Only emitted when `frameBevelConic: true`; feed the " +
      '`.btn-housing::after` conic-gradient ring’s transition-zone stop ' +
      'positions. The ring’s `from` angle follows Light X/Y (issue #48, ' +
      'frameBevelConicRotationDeg): 0deg at the default light, so default ' +
      'output is unchanged, and turned by the light azimuth’s offset from ' +
      'the default light otherwise.',
  },
  'animation-duration': {
    vars: ['--duration', '--press-duration'],
    displayName: 'Press/Release Duration Vars',
    strategicPurpose:
      'The two headline timing numbers a consumer tunes (Timing & ' +
      'Easing card) — both scaled by speedFactor (log10 multiplier) and ' +
      'distScale (a travel-distance-derived scale so a deeper key ' +
      'doesn’t feel rushed at the same duration as a shallow one).',
    tacticalObjective:
      '`--duration` (release), `--press-duration` (press) — both ms, ' +
      'both feeding the transition/animation-duration declarations ' +
      'throughout the click/toggle CSS.',
  },
  'shadow-timing': {
    vars: [
      '--shadow-flush-frac', '--shadow-press-delay', '--shadow-press-dur',
      '--shadow-release-dur', '--color-anim-delay-frac', '--color-anim-frac',
    ],
    displayName: 'Per-Property Animation-Delay Vars',
    strategicPurpose:
      'The recess shadow can only appear once the face is physically ' +
      'inside the channel (past flush) — resolveShadowTiming derives ' +
      'that geometrically (flushFrac = wallH / pressDepth) rather than ' +
      'guessing, and these vars carry that derived timing into the ' +
      ':active/checked pure-CSS transitions so the JS-free hold path and ' +
      'the JS-driven full-cycle keyframes agree.',
    tacticalObjective:
      '`--shadow-flush-frac` and its derived `--shadow-press-delay`/' +
      '`--shadow-press-dur`/`--shadow-release-dur` window the ' +
      'recess-shadow transition; `--color-anim-delay-frac`/' +
      '`--color-anim-frac` do the same for the independently-' +
      'configurable color-transition delay.',
  },
  easing: {
    vars: ['--transform-easing', '--shadow-ease-press', '--shadow-ease-release'],
    displayName: 'Easing Curve Vars',
    strategicPurpose:
      'The transform easing is fully configurable (11 presets or a ' +
      'custom cubic-bezier, with an overshoot toggle); the shadow-layer ' +
      'easing is deliberately fixed to linear (SHADOW_EASING_PRESS/' +
      'RELEASE constants) so the recess shadow’s ramp never fights the ' +
      'geometric flush-point timing above with its own curve.',
    tacticalObjective:
      '`--transform-easing` (computed per getTransformEasing); ' +
      "`--shadow-ease-press`/`--shadow-ease-release` (always 'linear').",
  },
  'face-tolerance': {
    vars: ['--face-tolerance'],
    displayName: 'Face Tolerance Gap Var (Issue #76)',
    strategicPurpose:
      'Retires the corner-cusp bug class (issues #54/#55) at its root: ' +
      'H0/W0 (buildVarMap) have zero width terms tying face/wall width ' +
      'to anything but frame-width/skew-widen, so a true parallel ' +
      'horizontal offset — not a position-specific patch — makes ' +
      'wall-arc/cell-arc crossing geometrically impossible at any ' +
      'travel position or radius, by construction.',
    tacticalObjective:
      'Emitted only when faceTolerance > 0 (D3); insets ' +
      '`.btn-face`/`.btn-wall` left/right (faceInsetDecl) and reduces ' +
      'their own per-corner radius by the same amount ' +
      '(faceRadiusBorderDecl) — horizontal-only, the cavity/`.btn-cell`/' +
      'all vertical math are untouched.',
  },
};

// ── Keyframe groups ────────────────────────────────────────────────────
// id → { names: [...], producedBy, displayName, strategicPurpose, tacticalObjective }
export const KEYFRAME_GROUPS = {
  'hover-flash': {
    names: ['clicky-hover-flash'],
    producedBy: 'buildStateEffectsCss (lib/clicky-button.js)',
    displayName: 'Hover Flash (Issue #3)',
    strategicPurpose:
      'Drives the `hoverFlash` brief brightening of `.btn-face-top`.',
    tacticalObjective:
      'Background-color white 0 to 0.22 to 0 over 0.35s, once; bound only ' +
      'inside `@media (hover: hover) and (prefers-reduced-motion: no-preference)`.',
  },
  'face-sweep': {
    names: ['clicky-face-sweep'],
    producedBy: 'buildStateEffectsCss (lib/clicky-button.js)',
    displayName: 'Face Shine Sweep (Issue #3)',
    strategicPurpose:
      'Drives the `faceSweep` shine across `.btn-face-sweep::before`.',
    tacticalObjective:
      'translateX -120% to 220% over 0.7s, once; bound only inside ' +
      '`@media (hover: hover) and (prefers-reduced-motion: no-preference)`.',
  },
  'attention-pulse': {
    names: ['clicky-attention-pulse'],
    producedBy: 'buildGridCss (lib/clicky-button.js)',
    displayName: 'Attention Pulse Breathing (Issue #63)',
    strategicPurpose:
      'Drives the `attentionPulse` breathing glow on `.btn-slot::after`.',
    tacticalObjective:
      'Opacity 0 to 1 to 0 over 2.4s, infinite; bound only inside ' +
      '`@media (prefers-reduced-motion: no-preference)`.',
  },
  'glow-channel-cycle': {
    names: ['clicky-glow-channel-cycle'],
    producedBy: 'buildClickFaceCss (lib/clicky-button.js)',
    displayName: 'Lit-Channel Glow Cycle',
    strategicPurpose:
      'The inside half of the owner-ruled glow (#53b, epic #56): an ' +
      'emissive key sinking into its channel must LIGHT the channel walls ' +
      'it is descending into. Emitted only when a glow is configured ' +
      '(slotActive), and gated by construction rather than by new logic — ' +
      'the channel only exists once the visible wall reaches zero, so a key ' +
      'whose travel stops at flush never lights a channel because it never ' +
      'enters one.',
    tacticalObjective:
      'Animates the cavity ::before background-image between its resting and ' +
      'pressed glow gradients across the SAME flush-point offsets ' +
      'clicky-shadow-cycle uses (resolveShadowTiming flushDown/bottom/' +
      'flushUp) — never a parallel timing source. Both stops carry an ' +
      'identical gradient type/stop-count so the colour channel interpolates ' +
      'smoothly instead of flipping at the midpoint.',
  },
  'click-mode-full-cycle': {
    names: ['clicky-transform-cycle', 'clicky-shadow-cycle', 'clicky-color-cycle'],
    producedBy: 'buildClickFaceCss (lib/clicky-button.js)',
    displayName: 'Click-Mode Full Press-Release Cycle',
    strategicPurpose:
      'The JS-driven `.clicky-press` bounce that always completes ' +
      'regardless of click duration — split into three ' +
      'independently-timed keyframes (issue #12/#16) rather than one ' +
      'combined keyframe, since transform/shadow/color each need their ' +
      'own offset math (the recess-shadow timing in particular is ' +
      'geometry-derived and asymmetric between press/release).',
    tacticalObjective:
      'clicky-transform-cycle animates `.btn-face`/`.btn-wall` transform; ' +
      'clicky-shadow-cycle and clicky-color-cycle animate only the opacity ' +
      'of the pre-painted `.btn-press::after`/`::before` layers (issue #50 ' +
      'crossfade), each with its own duration/delay.',
  },
  'click-mode-icon-cycle': {
    names: ['clicky-icon-color-cycle'],
    producedBy: 'buildClickFaceCss (lib/clicky-button.js)',
    displayName: 'Click-Mode Icon Color Cycle',
    strategicPurpose:
      'A parent’s animated background-color does not cascade into a ' +
      'child element’s color — the icon needs its own animation-name ' +
      'list (realism pack #7d) to participate in the same press-darken ' +
      'effect as the face.',
    tacticalObjective:
      'Bound to `.clicky-btn.clicky-press .btn-icon`, timed off the ' +
      'same color-anim-frac/delay-frac vars as the face’s color cycle.',
  },
  'toggle-mode-full-cycle': {
    names: ['toggle-press-on', 'toggle-press-off', 'toggle-xform-on', 'toggle-xform-off'],
    producedBy: 'buildToggleFaceCss (lib/clicky-button.js)',
    displayName: 'Toggle-Mode Full Press-Release Cycle',
    strategicPurpose:
      'Toggle mode’s `.toggle-did-interact` bounce, played once per ' +
      'direction (on/off) rather than split per-property like click ' +
      'mode — the face keyframes (press-on/off) combine transform+' +
      'shadow+color in one pass, with transform-only counterparts ' +
      '(xform-on/off) for the wall so it tracks the cap’s position ' +
      'without touching the cap’s own box-shadow/background-color.',
    tacticalObjective:
      'Bound to `.clicky-toggle.toggle-did-interact` face/wall ' +
      'elements, keyed off whether `input:checked` is entering or ' +
      'leaving.',
  },
  'toggle-mode-icon-cycle': {
    names: ['toggle-icon-color-on', 'toggle-icon-color-off'],
    producedBy: 'buildToggleFaceCss (lib/clicky-button.js)',
    displayName: 'Toggle-Mode Icon Color Cycle',
    strategicPurpose:
      'Same cascade limitation as the click-mode icon cycle above (a ' +
      'parent’s animated background-color doesn’t reach a child’s ' +
      'color) — mirrors toggle-press-on/off for the icon specifically.',
    tacticalObjective:
      'Bound to `.clicky-toggle.toggle-did-interact .btn-icon`, keyed ' +
      'off checked/unchecked direction.',
  },
};

// ── Export bundle ──────────────────────────────────────────────────────
export const EXPORT_BUNDLE_ANNOTATIONS = {
  'export-bundle-zip': {
    producedBy: 'downloadZip (app.js)',
    displayName: 'Export ZIP Bundle',
    strategicPurpose:
      'The generator’s drop-in deliverable (README "Generate a button ' +
      'in 30 seconds" step 5) — a consumer who doesn’t want the ' +
      'runtime ES module still gets a rendering byte-identical to the ' +
      'live preview, with zero build step and zero framework.',
    tacticalObjective:
      'makeZip bundles exactly 3 files — `<slug>.html` (standalone ' +
      'document, buildGroupPreviewHtml markup, conditional Material ' +
      "Symbols font link), `<slug>.css` (buildCss(state, ':root') " +
      'output with a header comment), and `<slug>.enhancer.js` ' +
      '(clickyEnhancerJs, commented out by default in the HTML) — into ' +
      'one downloadable .zip via the dependency-free makeZip writer for ' +
      'browser download.',
  },
};
