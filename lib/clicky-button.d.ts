/**
 * Default config for a click-mode clicky button. Consumers spread this
 * and override the keys they care about.
 */
export type ClickyConfig = {
    /**
     * — px, 80–400 typical
     */
    containerWidth: number;
    /**
     * — px, 40–200 typical
     */
    containerHeight: number;
    btnCount: number;
    /**
     * — comma-separated
     */
    btnLabels: string;
    gridDirection: "row" | "column";
    gridWrap: "wrap" | "nowrap" | "wrap-reverse";
    /**
     * — px
     */
    gridGap: number;
    gridJustify: "center" | "flex-start" | "flex-end" | "space-between" | "space-around";
    gridAlign: "center" | "flex-start" | "flex-end" | "stretch";
    /**
     * — issue #36. 'separate'
     * (default, byte-identical to pre-#36 output — see D3): N independent
     * housings, today's buildGridHtml/buildClickyGroupHtml behavior. 'segmented':
     * N .btn-cell segments share ONE .btn-housing (flex row, no gap) — build
     * via buildClickyGroupHtml, never buildClickyHtml (throws — a single button
     * cannot express a shared housing). Runtime validateClickyConfig is
     * typeof-only for this key; the enum + the cross-field rejects (gridWrap
     * 'wrap', btnCount > label count, duplicate segment slugs, missing
     * groupLabel, mode 'radio' without 'segmented') are enforced explicitly in
     * validateClickyConfig and mirrored in the Zod schema (test-side).
     */
    housingLayout: "separate" | "segmented";
    /**
     * — px; segmented-only divider ridge
     * between adjacent segments (issue #36). Vars only emitted when
     * housingLayout is 'segmented' (D3).
     */
    segmentDividerWidth: number;
    /**
     * — aria-label for the segment
     * group's role="group"/"radiogroup" (issue #36/#37). Required (non-empty)
     * whenever housingLayout is 'segmented'. A buildClickyGroupHtml opts.groupLabel
     * call-arg overrides this per-call (appearance in config, identity in call
     * args — issue #37).
     */
    groupLabel: string;
    /**
     * — % of containerWidth
     */
    radiusRatio: number;
    /**
     * — per-corner override
     * (keys tl/tr/br/bl, ratio units matching radiusRatio); null = uniform
     * radiusRatio path (default, byte-identical to pre-#35 output — see D3).
     * Face/cap only — the chrome housing radius is derived (concentric).
     */
    radiusCorners: {
        [x: string]: number;
    } | null;
    /**
     * — px added to the concentric
     * housing radius (cap radius + frame width); 0 = pure concentric ring
     */
    chromeRadiusOffset: number;
    /**
     * — deg, parallelogram skew via
     * skewX on `.btn-housing` (clamped to ±18 — issue #34, moved from
     * `.btn-cell` to the housing by issue #40 so the chrome frame/cavity/wall/
     * cap all shear as one rigid unit). 0 = no skew.
     */
    skewXAngle: number;
    /**
     * — deg, vertical parallelogram skew
     * via skewY on `.btn-housing`, composed with skewXAngle in one `transform`
     * (issue #40). Clamped tighter than X, to ±8 — its housing-height widen
     * term scales with housing WIDTH, which grows with segmentCount (see
     * buildVarMap's W0/H0 space-reservation math). Both skewXAngle/skewYAngle
     * at 0 = no skew (default, byte-identical to pre-#34 output — see D3).
     */
    skewYAngle: number;
    /**
     * — hex
     */
    faceColor: string;
    /**
     * — hex
     */
    textColor: string;
    /**
     * — % of cqi
     */
    fontSizeRatio: number;
    fontWeight: string;
    /**
     * — em
     */
    letterSpacing: number;
    /**
     * — % of cqb (height)
     */
    wallHRatio: number;
    /**
     * — % of cqb
     */
    pressDepthRatio: number;
    /**
     * — false: button-wall base = faceColor
     */
    useButtonWallColor: boolean;
    /**
     * — hex; used only when useButtonWallColor
     */
    buttonWallColor: string;
    /**
     * — %
     */
    buttonWallShadowAlpha: number;
    /**
     * — %
     */
    buttonWallShadowEdgeRatio: number;
    /**
     * — 0–100
     */
    buttonWallGradientSpread: number;
    /**
     * — false: cavity-wall base = frameColor
     */
    useCavityWallColor: boolean;
    /**
     * — hex; used only when useCavityWallColor
     */
    cavityWallColor: string;
    /**
     * — %
     */
    cavityWallShadowAlpha: number;
    /**
     * — %
     */
    cavityWallShadowEdgeRatio: number;
    /**
     * — 0–100
     */
    cavityWallGradientSpread: number;
    /**
     * — %
     */
    insetDepthRatio: number;
    /**
     * — %
     */
    insetBlurRatio: number;
    /**
     * — %
     */
    insetAlphaTop: number;
    /**
     * — %
     */
    insetAlphaBot: number;
    topHighlight: boolean;
    /**
     * — hex
     */
    highlightColor: string;
    /**
     * — %
     */
    highlightOpacity: number;
    /**
     * — %
     */
    rimHeightRatio: number;
    /**
     * — %
     */
    faceEdgeAlpha: number;
    /**
     * — issue #49; true (default) puts a
     * faint edge vignette (insetBlurRatio, insetAlphaTop) and bottom falloff
     * (insetAlphaBot) in the resting `--face-shadow-resting` stack so the cap
     * is not flat before it is pressed; false keeps those slots transparent.
     */
    restingShade: boolean;
    /**
     * — issue #74; false (default, D3)
     * keeps the rim highlight as L3 of `.btn-face`'s own shared
     * `--face-shadow-resting`/`--face-shadow-pressed` box-shadow stack
     * (buildFaceShadow) — physically wrong, since that stack co-animates
     * with press-darken and the recess layers spatially overlay it. true
     * moves the rim onto the face-edge overlay (`.btn-face::before`,
     * shared with issue #68's bevel — see buildFaceEdgeCss), reading
     * `--rim-shadow`, a value that never changes with press state.
     */
    rimIndependent: boolean;
    usePressColor: boolean;
    /**
     * — hex
     */
    pressColor: string;
    /**
     * — false: toggled face base = faceColor
     */
    useToggleColor: boolean;
    /**
     * — hex; used only when useToggleColor
     */
    toggleColor: string;
    /**
     * — % — darken amount for pressed/toggled face + icon
     */
    pressDarken: number;
    /**
     * — %
     */
    ambientIntensity: number;
    /**
     * — multiplier on wall_h_px
     */
    ambientBlurMult: number;
    /**
     * — multiplier on wall_h_px
     */
    ambientYMult: number;
    /**
     * — %
     */
    ambientPressReduction: number;
    frameEnabled: boolean;
    /**
     * — % of containerWidth (issue #97; was px `frameWidth`)
     * Floors `restingChromeAbove` (the chrome visible above the RESTING
     * face, `.btn-cell`'s `top`) so it can never reach exactly 0 or exactly
     * `frameWidth`. Both endpoints are a geometric singularity: the cap's
     * circular top corner (radius R, centre `(frameWidth+R, cellTop+R)`) and
     * the housing's circular corner (radius `frameWidth+R`, centre
     * `(frameWidth+R, frameWidth+R)`) sit `frameWidth+R` apart center-to-
     * center whenever `cellTop` is exactly `0` (rest, when `wallH >=
     * frameWidth`) or exactly `2*frameWidth` (press overshoot past flush by
     * a full frameWidth) — internally TANGENT, so the chrome ring pinches to
     * a single point at the corner and reads as a hard wedge/seam instead of
     * a smooth taper (issues #89/#90). A strictly-positive floor keeps rest
     * off the lower singularity; the same floor is honored on the resting
     * side only; press travel is a separate transform the floor doesn't
     * reach into (see buildGridCss's restingChromeAbove). 25 (default)
     * ≈ quarter of the frame width, visually verified in real WebKit to
     * clear both the rest and pressed-max wedge for the library's default
     * geometry (see WORK-STATE notes referencing #90) without the floor
     * itself becoming a visible extra ring.
     */
    frameWidthRatio: number;
    /**
     * — hex
     */
    frameColorHi: string;
    /**
     * — hex
     */
    frameColor: string;
    /**
     * — hex
     */
    frameColorLo: string;
    /**
     * — CSS colour, or '' (default): the
     * frame family (Hi/Mid/Lo) derives from it via deriveFrameColorFamily
     * instead of the face. '' keeps the face-derived frame, byte-identical. The
     * explicit frameColorHi/frameColor/frameColorLo keys still win over it.
     */
    surroundColor: string;
    /**
     * — %
     */
    frameBevelAlpha: number;
    /**
     * — px
     */
    frameBevelWidth: number;
    /**
     * — issue #18: false (default,
     * straight-edge, byte-identical to pre-#18 output — see D3) keeps the four
     * discrete straight-edge box-shadow bevel insets. The conic mode is opt-in:
     * true replaces them with a single
     * `.btn-housing::after` conic-gradient ring (mask-composite gradient-
     * border technique) so the highlight/shadow sweep follows the rounded
     * chrome corner continuously instead of jumping at the corner vertex. The
     * ring's transition-zone stop angles are computed per-instance in
     * buildVarMap from the housing's actual aspect ratio and chrome radius
     * (see computeFrameBevelConicStops) — never hardcoded degrees, since a
     * fixed angle desyncs from non-square housings or a changed chromeRadiusOffset.
     */
    frameBevelConic: boolean;
    /**
     * — 'radio' (issue #37, tri-state)
     * is built on top of housingLayout 'segmented' ONLY — validateClickyConfig
     * rejects 'radio' without 'segmented'. Reuses the toggle CSS wholesale
     * (`.clicky-toggle:has(input:checked)` is input-type-agnostic); only the
     * emitted `<input>` type/name/value/checked attributes differ, built by
     * buildClickyGroupHtml.
     */
    mode: "click" | "toggle" | "radio";
    /**
     * — log10, -2..0
     */
    speedFactor: number;
    /**
     * — ms (release)
     */
    duration: number;
    /**
     * — ms
     */
    pressDuration: number;
    easingPreset: keyof typeof EASING_PRESETS;
    overshoot: boolean;
    bzX1: number;
    bzY1: number;
    bzX2: number;
    bzY2: number;
    /**
     * — %
     */
    toggleHeightRatio: number;
    /**
     * — px
     */
    borderWidth: number;
    /**
     * — hex
     */
    borderColor: string;
    borderStyle: string;
    /**
     * — hex
     */
    focusColor: string;
    /**
     * — px
     */
    focusSize: number;
    focusStyle: "tint" | "glow" | "outline" | "none";
    /**
     * — px (0 disables)
     */
    hoverLift: number;
    /**
     * — false: nowrap
     */
    textWrap: boolean;
    /**
     * — % of press cycle (0 = full, 25 = middle 50%)
     */
    shadowAnimDelay: number;
    /**
     * — % of press cycle (0 = full, 25 = middle 50%)
     */
    colorAnimDelay: number;
    /**
     * — Material Symbols ligature name, '' = no icon
     */
    iconName: string;
    /**
     * — side of the label the icon sits on
     */
    iconPosition: "left" | "right";
    /**
     * — × label font-size (em)
     */
    iconScale: number;
    /**
     * — em of the label font-size — space between icon and label (issue #97; was px `iconGap`)
     */
    iconGapEm: number;
    /**
     * — false: icon inherits text color via currentColor
     */
    iconUseColor: boolean;
    /**
     * — hex; used only when iconUseColor
     */
    iconColor: string;
    /**
     * — false: outline glyph; true: filled glyph
     */
    iconFill: boolean;
    /**
     * — 'inline' (default, beside label) | 'edge'
     * (absolutely pinned to the face edge, label stays centered — issue #30)
     */
    iconPlacement: "inline" | "edge";
    /**
     * — % of containerWidth (issue #97; was px `iconInset`) — distance from the face edge when
     * iconPlacement is 'edge'
     */
    iconInsetRatio: number;
    /**
     * — raw inline &lt;svg&gt; markup, embedded
     * verbatim; '' = none. Takes precedence over iconName when non-empty (issue #31).
     * This library does ZERO sanitization — sanitize before storing it in config.
     */
    iconSvg: string;
    /**
     * — % — 0 = no specular-hotspot gradient emitted
     */
    specularAlpha: number;
    /**
     * — % — horizontal light-source position
     */
    lightAngleX: number;
    /**
     * — % — vertical light-source position
     */
    lightAngleY: number;
    /**
     * — % — specular gradient falloff radius
     */
    specularSize: number;
    /**
     * — issue #73; false (default, D3)
     * keeps the specular gradient as a `background-image`/
     * `background-blend-mode: soft-light` layer directly on `.btn-face`,
     * sharing that element's own animating `background-color` — physically
     * wrong, since a highlight is reflected light and must not dim because
     * the key moved. true moves the gradient onto the face-top overlay
     * (`.btn-face::after` — see buildFaceTopCss), a layer that never reads
     * `--face-pressed`/`--face-toggled` and so never dims on press.
     */
    specularIndependent: boolean;
    /**
     * — % — 0 = no second contact-shadow layer emitted
     */
    contactIntensity: number;
    /**
     * — % of container width — per-side inward inset of the cap top (mechanical-keycap trapezoid); 0 = straight walls
     */
    taper: number;
    /**
     * — % — concavity depth of the face top surface; 0 = flat
     */
    dish: number;
    /**
     *   — slug-keyed per-button overrides; each value may set faceColor/textColor/
     *   iconName/iconColor/toggleColor (whitelist — see issue #29; toggleColor
     *   added by issue #37 for per-segment tri-state latch accents, routed
     *   through the same deriveFaceColorFamily `over` mechanism as faceColor so
     *   the derived family can never partially reflect a variant's overrides)
     */
    variants: {
        [x: string]: any;
    };
    /**
     * — CSS color; '' = no slot
     * feature active (issue #53/#56 v2 element tree) — `.btn-slot`/
     * `.btn-glow` stay unemitted (issue #67, D3). Drives both the
     * travelling halo (outside the clip) and the lit channel (cavity,
     * inside) from one source.
     */
    glowColor: string;
    /**
     * — %, blur/spread + gradient-
     * alpha scale for both glow expressions; meaningful only when
     * glowColor is set.
     */
    glowIntensity: number;
    /**
     * — issue #60; false (default,
     * D3). true emits `.btn-seat` inside `.btn-slot`, before `.btn-housing`.
     */
    seat: boolean;
    /**
     * — issue #61; false (default,
     * D3). true emits one `.btn-cast` per segment (segmented housing only).
     * On a separate (non-segmented) housing it adds a frame-level
     * `drop-shadow` filter on `.btn-housing` instead (no extra DOM).
     */
    castShadow: boolean;
    /**
     * — issue #63; false (default,
     * D3). true emits `.btn-slot` and a breathing `.btn-slot::after` glow
     * (opacity animation, only under prefers-reduced-motion: no-preference).
     */
    attentionPulse: boolean;
    /**
     * — issue #65; false (default,
     * D3). true emits `.btn-slot` and a `.btn-slot::before` glow behind the
     * housing (light escaping around the key from behind).
     */
    backlightBleed: boolean;
    /**
     * — issue #66; false (default,
     * D3). true outlines `.btn-slot` around a segment bank (segmented only).
     */
    groupRing: boolean;
    /**
     * — issue #62; false (default,
     * D3). true emits `.btn-seat` and its `::after` crease layer.
     */
    ambientOcclusion: boolean;
    /**
     * — issue #59; false (default,
     * D3). true adds `-webkit-box-reflect` (a fading mirror below) to
     * `.btn-housing`; no extra DOM. Firefox has no box-reflect, so it shows
     * no reflection.
     */
    reflection: boolean;
    /**
     * — issue #69; false (default, D3).
     * true moves the `dish` shading off `.btn-face` onto `.btn-face-top`, so
     * the top surface curves while the silhouette stays crisp.
     */
    dishedTop: boolean;
    /**
     * — issue #72; 'none'
     * (default, D3). Paints a lower-half tone or a centred inset panel on
     * `.btn-face-top`.
     */
    faceTone: "none" | "two-tone" | "inset-panel";
    /**
     * — issue #72; CSS color for
     * faceTone; '' = a darker mix of the face color. No effect when faceTone
     * is 'none'.
     */
    faceToneColor: string;
    /**
     * — issue #77; false (default, D3).
     * true puts a `backdrop-filter` blur on `.btn-face-top` over the wall and
     * cavity paint (frosted cap, design §6 Q3 (b)); `@supports`-gated. The
     * face keeps `isolation: isolate`.
     */
    frostedCap: boolean;
    /**
     * — issue #78; false (default, D3).
     * true scales `.btn-face-top` while pressed; the silhouette holds. Off
     * under prefers-reduced-motion.
     */
    squashOnImpact: boolean;
    /**
     * — issue #80; 'none'
     * (default, D3). A dual text-shadow on `.btn-legend`.
     */
    legendRelief: "none" | "engraved" | "embossed";
    /**
     * — issue #83; false (default, D3).
     * true makes the legend glow in its own colour via text-shadow on
     * `.btn-legend`.
     */
    legendBacklit: boolean;
    /**
     * — issue #84; '' (default, D3).
     * Non-empty renders a `.btn-sublabel` caption line under the main legend,
     * inside `.btn-legend`.
     */
    subLabel: string;
    /**
     * — issue #85; 'inline'
     * (default, D3). 'corner' pins the label top-left (sub-label bottom-left);
     * the icon stays centred.
     */
    legendPlacement: "inline" | "corner";
    /**
     * — issue #86; false (default, D3).
     * true clips the face specular into the label text so it reads as under
     * the finish. Press behaviour unchanged.
     */
    legendMasked: boolean;
    /**
     * — issue #87; 'none'
     * (default, D3). Long-label handling on `.btn-label`.
     */
    labelOverflow: "none" | "clip" | "fade" | "scale";
    /**
     * — issue #1; 'flat'
     * (default, D3). Dual text-shadow on `.btn-label` only: engraved = dark
     * above + light below, raised = the inverse.
     */
    labelDepth: "flat" | "engraved" | "raised";
    /**
     * — issue #2; 'flat'
     * (default, D3). Two chained `filter: drop-shadow()` on `.btn-icon` only,
     * independent of labelDepth.
     */
    iconDepth: "flat" | "engraved" | "raised";
    /**
     * — issue #3; false (default, D3).
     * true glows `.btn-face-top` (inset box-shadow) while a toggle is checked.
     */
    toggleGlow: boolean;
    /**
     * — issue #3; false (default, D3).
     * true flashes `.btn-face-top` brighter once on pointer hover; no
     * animation under prefers-reduced-motion.
     */
    hoverFlash: boolean;
    /**
     * — issue #3; false (default, D3).
     * true adds a `.btn-face-sweep` child to `.btn-face-top` whose shine
     * sweeps across the cap on pointer hover, clipped to the cap radius; no
     * animation under prefers-reduced-motion.
     */
    faceSweep: boolean;
    /**
     * — issue #75; false (default, D3).
     * true adds four radial corner overlays on `.btn-face-top` sized from the
     * radius vars (top-left lit, bottom-right shaded); no geometry change.
     */
    cornerLighting: boolean;
    /**
     * — issue #44; false (default, D3).
     * true turns a toggle/radio button into a rocker light switch: the plate
     * tilts by shading only (UP = on/checked, DOWN = off), no translate and no
     * 3D transform. Inert in click mode.
     */
    lightSwitch: boolean;
    /**
     * — issue #71; false (default, D3).
     * true insets `.btn-face-top` on all four sides (the top surface) and
     * shades the exposed `.btn-face` band as four sloped sides (the skirt).
     */
    keycapSkirt: boolean;
    /**
     * — issue #70; 'none'
     * (default, D3). A CSS-gradient texture (no SVG filter) on
     * `.btn-face-top::before`, blended with mix-blend-mode soft-light.
     */
    materialOverlay: "none" | "brushed" | "grain";
    /**
     * — issue #79; false (default, D3).
     * true paints a subtle lighter band where a thumb wears the finish, on
     * `.btn-face-top::after` (its own layer, not under press-darken).
     */
    wearBand: boolean;
    /**
     * — issue #43; 'flat' (default,
     * D3). 'keycap' is the keyboard-keycap archetype: it turns on
     * keycapSkirt and dishedTop, gives `dish` a floor of 35 and `wallHRatio`
     * a floor of 24 (a proud wall).
     */
    capStyle: "flat" | "keycap";
    /**
     * — issue #58; false (default,
     * D3) keeps the focus ring on `.btn-face` (clipped for the glow/
     * outline focusStyle variants); true moves it to
     * `.btn-housing:has(:focus-visible)`, unclipped per the clip map
     * (#56 §1).
     */
    focusUnclipped: boolean;
    /**
     * — issue #68; 'none' (default,
     * D3) emits no `.btn-face::before`; 'beveled' adds an additive
     * highlight/shadow bevel ring.
     */
    bevelStyle: "none" | "beveled";
    /**
     * — px, issue #76; 0 (default,
     * D3). Horizontal-only socket-clearance gap between the face/wall and
     * the cavity; reduces the face/wall's own per-corner radius by the
     * same amount.
     */
    faceTolerance: number;
};
export namespace defaultClickyConfig {
    let containerWidth: number;
    let containerHeight: number;
    let btnCount: number;
    let btnLabels: string;
    let gridDirection: string;
    let gridWrap: string;
    let gridGap: number;
    let gridJustify: string;
    let gridAlign: string;
    let housingLayout: string;
    let segmentDividerWidth: number;
    let groupLabel: string;
    let radiusRatio: number;
    let radiusCorners: any;
    let chromeRadiusOffset: number;
    let skewXAngle: number;
    let skewYAngle: number;
    let faceColor: string;
    let textColor: string;
    let fontSizeRatio: number;
    let fontWeight: string;
    let letterSpacing: number;
    let wallHRatio: number;
    let pressDepthRatio: number;
    let useButtonWallColor: boolean;
    let buttonWallColor: string;
    let buttonWallShadowAlpha: number;
    let buttonWallShadowEdgeRatio: number;
    let buttonWallGradientSpread: number;
    let useCavityWallColor: boolean;
    let cavityWallColor: string;
    let cavityWallShadowAlpha: number;
    let cavityWallShadowEdgeRatio: number;
    let cavityWallGradientSpread: number;
    let insetDepthRatio: number;
    let insetBlurRatio: number;
    let insetAlphaTop: number;
    let insetAlphaBot: number;
    let topHighlight: boolean;
    let highlightColor: string;
    let highlightOpacity: number;
    let rimHeightRatio: number;
    let faceEdgeAlpha: number;
    let rimIndependent: boolean;
    let restingShade: boolean;
    let usePressColor: boolean;
    let pressColor: string;
    let useToggleColor: boolean;
    let toggleColor: string;
    let pressDarken: number;
    let ambientIntensity: number;
    let ambientBlurMult: number;
    let ambientYMult: number;
    let ambientPressReduction: number;
    let frameEnabled: boolean;
    let frameWidthRatio: number;
    let frameColorHi: string;
    let frameColor: string;
    let frameColorLo: string;
    let surroundColor: string;
    let frameBevelAlpha: number;
    let frameBevelWidth: number;
    let frameBevelConic: boolean;
    let mode: string;
    let speedFactor: number;
    let duration: number;
    let pressDuration: number;
    let easingPreset: string;
    let overshoot: boolean;
    let bzX1: number;
    let bzY1: number;
    let bzX2: number;
    let bzY2: number;
    let toggleHeightRatio: number;
    let borderWidth: number;
    let borderColor: string;
    let borderStyle: string;
    let focusColor: string;
    let focusSize: number;
    let focusStyle: string;
    let hoverLift: number;
    let textWrap: boolean;
    let shadowAnimDelay: number;
    let colorAnimDelay: number;
    let iconName: string;
    let iconPosition: string;
    let iconScale: number;
    let iconGapEm: number;
    let iconUseColor: boolean;
    let iconColor: string;
    let iconFill: boolean;
    let iconPlacement: string;
    let iconInsetRatio: number;
    let iconSvg: string;
    let specularAlpha: number;
    let lightAngleX: number;
    let lightAngleY: number;
    let specularSize: number;
    let specularIndependent: boolean;
    let taper: number;
    let dish: number;
    let contactIntensity: number;
    let variants: {};
    let glowColor: string;
    let glowIntensity: number;
    let seat: boolean;
    let castShadow: boolean;
    let ambientOcclusion: boolean;
    let attentionPulse: boolean;
    let backlightBleed: boolean;
    let groupRing: boolean;
    let reflection: boolean;
    let dishedTop: boolean;
    let faceTone: string;
    let faceToneColor: string;
    let frostedCap: boolean;
    let squashOnImpact: boolean;
    let legendRelief: string;
    let legendBacklit: boolean;
    let subLabel: string;
    let legendPlacement: string;
    let legendMasked: boolean;
    let labelOverflow: string;
    let cornerLighting: boolean;
    let labelDepth: string;
    let iconDepth: string;
    let toggleGlow: boolean;
    let hoverFlash: boolean;
    let faceSweep: boolean;
    let keycapSkirt: boolean;
    let materialOverlay: string;
    let wearBand: boolean;
    let capStyle: string;
    let lightSwitch: boolean;
    let focusUnclipped: boolean;
    let bevelStyle: string;
    let faceTolerance: number;
}
/**
 * Build the full CSS string for a clicky button.
 * @displayName CSS Bundle Builder (Public API)
 * @strategicPurpose The single entry point that turns a ClickyConfig into
 *   the complete, self-contained stylesheet a page needs to render and
 *   animate a clicky button — the "Option B" runtime-generation path the
 *   README documents alongside the static export.
 * @tacticalObjective Validates config, merges it over defaultClickyConfig,
 *   and returns the full CSS string (var block + `@supports` cq-unit
 *   override + every scoped rule) for the given scope selector.
 * @param {Partial<ClickyConfig>} [config={}] — overrides on defaults
 * @param {object} [opts]
 * @param {string} [opts.scope=":root"] — selector to scope custom
 *   properties under.
 * @returns {string} CSS string ready to inject into a <style> tag.
 */
export function buildClickyCss(config?: Partial<ClickyConfig>, opts?: {
    scope?: string;
}): string;
/**
 * Build the HTML structure for one clicky button (housing -> cell -> face).
 * @displayName Single-Button HTML Builder (Public API)
 * @strategicPurpose The markup half of the "Option B" runtime-generation
 *   path — stamps one button's housing→cell→face DOM tree so a consumer
 *   never hand-writes the class list buildClickyCss's selectors expect.
 * @tacticalObjective Validates config, resolves the label slug and icon
 *   markup, and returns one `.btn-housing` tree in click or toggle mode;
 *   throws for `housingLayout: 'segmented'` (use buildClickyGroupHtml) and
 *   for an empty label with no aria-label.
 * @param {object} args
 * @param {string} args.label — visible text on the face; '' for an icon-only
 *   button (requires attrs['aria-label'] — see issue #32)
 * @param {string} [args.tag="button"] — element tag for click mode
 * @param {Record<string,string>} [args.attrs] — extra attributes
 * @param {string} [args.extraClass]
 * @param {Partial<ClickyConfig>} [args.config] — overrides on defaults
 * @returns {string} HTML string
 * @throws {Error} if label is empty and attrs['aria-label'] is not provided
 *   (issue #32) — this is a build-time library call, not runtime user input;
 *   validateClickyConfig already throws fail-fast for bad config, so this
 *   matches existing style.
 */
export function buildClickyHtml({ label, tag, attrs, extraClass, config: userConfig }: {
    label: string;
    tag?: string;
    attrs?: Record<string, string>;
    extraClass?: string;
    config?: Partial<ClickyConfig>;
}): string;
/**
 * Build markup for a GROUP of buttons: N independent housings
 * (housingLayout: 'separate', the default — today's buildGridHtml behavior,
 * byte-identical to pre-#36 output, see D3) OR N segments sharing one housing
 * (housingLayout: 'segmented', issue #36). Promotes to a public call the
 * assembly gallery.html previously did by hand (internals.getLabels +
 * per-label buildClickyHtml + hand-wrapped .btn-grid) — see issue #36's
 * critic comment.
 *
 * API split — "appearance in config, identity in call args" (issue #37): the
 * LOOK of a group (colors, geometry, housingLayout, mode, variants) lives in
 * config and can be built into ONE shared stylesheet via buildClickyCss;
 * per-instance IDENTITY (a radio group's shared `name`, its machine
 * `values`, which one starts `checked`, and a per-call groupLabel override)
 * are call-time opts so rendering N filter rows never mints N stylesheets.
 *
 * @displayName Button-Group HTML Builder (Public API)
 * @strategicPurpose Issue #36/#37's promoted public entry point for
 *   rendering MULTIPLE buttons that must agree on layout — either N
 *   independent housings (default) or N segments sharing one housing — so
 *   gallery.html and any consumer no longer hand-assembles the grid the
 *   way gallery.html used to before this existed.
 * @tacticalObjective Delegates to buildGridHtml for the 'separate' layout
 *   or buildSegmentedHousingHtml for 'segmented' (click/toggle/radio),
 *   enforcing the identity args (`name`/`values`/`checked`) a radio group
 *   needs at call time rather than in config.
 *
 * @param {Partial<ClickyConfig>} [config={}]
 * @param {object} [opts]
 * @param {string} [opts.name] — shared radio `name` attribute; required when
 *   config.mode === 'radio'.
 * @param {string[]} [opts.values] — machine values, one per segment, aligned
 *   1:1 with the resolved label list; required when config.mode === 'radio'.
 * @param {string} [opts.checked] — which value starts checked (radio only).
 *   MUST be a checked radio, never an unchecked group — issue #37's FormData
 *   contract requires the group to always read a defined value.
 * @param {string} [opts.groupLabel] — overrides config.groupLabel for THIS
 *   call (segmented layouts only).
 * @param {string} [opts.extraClass] — 'separate' layout only, forwarded to
 *   buildGridHtml.
 * @returns {string} HTML string
 * @throws {Error} mode 'radio' without opts.name/opts.values, a
 *   values/label-count mismatch, or housingLayout 'segmented' without a
 *   resolvable groupLabel (config.groupLabel or opts.groupLabel).
 */
export function buildClickyGroupHtml(config?: Partial<ClickyConfig>, opts?: {
    name?: string;
    values?: string[];
    checked?: string;
    groupLabel?: string;
    extraClass?: string;
}): string;
/**
 * Lower-level access to the CSS custom property map.
 * @displayName CSS Custom-Property Map Accessor (Public API)
 * @strategicPurpose The lower-level escape hatch onto buildVarMap's output
 *   for a consumer that wants the raw `--*` values without a full
 *   stylesheet — e.g. to drive an external animation library off the same
 *   numbers the CSS itself uses.
 * @tacticalObjective Validates config, merges it over defaultClickyConfig,
 *   and returns the flat `Record<string,string>` buildVarMap produces.
 * @param {Partial<ClickyConfig>} [config={}]
 * @returns {Record<string,string>}
 */
export function buildClickyVars(config?: Partial<ClickyConfig>): Record<string, string>;
/**
 * @displayName Internals Escape Hatch (Public API)
 * @strategicPurpose The generator UI (app.js) and advanced consumers need
 *   direct access to individual builder functions (e.g. to preview one CSS
 *   fragment, or drive per-state shadow computation in the 3D view)
 *   without re-implementing them — exporting them under one namespace
 *   keeps that access explicit and auditable instead of consumers reaching
 *   into unexported closures.
 * @tacticalObjective Re-exports every internal builder/helper function
 *   (buildVarMap, buildGridCss, buildButtonWallCss, resolveSkew,
 *   deriveFaceColorFamily, scopeCssBlock, validateClickyConfig, etc.)
 *   under one object, for advanced consumers and the generator UI — not
 *   part of the stable versioned contract the way the top-level exports
 *   are.
 * @type {unknown}
 */
export const internals: unknown;
/**
 * @displayName Legacy px-key Migration Shim (issue #97)
 * @strategicPurpose Lets a config saved before #97 (frameWidth / iconInset /
 *   iconGap in px) keep its look, by converting explicitly instead of letting
 *   a px number be read as a ratio.
 * @tacticalObjective Returns a copy with each legacy key replaced by its
 *   ratio/em twin, computed from that config's own containerWidth,
 *   containerHeight and fontSizeRatio (defaults where absent). Throws a
 *   TypeError when a payload carries both an old key and its replacement.
 */
export function migrateLegacyClickyConfig(config: any): any;
export namespace EASING_PRESETS {
    let bouncy: number[];
    let snappy: number[];
    let soft: number[];
    let linear: number[];
    let red: number[];
    let brown: number[];
    let blue: number[];
    let black: number[];
    let clear: number[];
    let topre: number[];
    let buckling: number[];
    let custom: any;
}
/**
 * @displayName Shadow-Layer Easing Constants
 * @strategicPurpose The recess shadow's ramp is deliberately fixed to
 *   linear regardless of the transform's chosen easing preset — see the
 *   shadow-timing var group's note: a curved shadow ramp would fight the
 *   geometry-derived flush-point timing (resolveShadowTiming) with its own
 *   acceleration curve. Documents SHADOW_EASING_PRESS and, on the line
 *   below, SHADOW_EASING_RELEASE together, since they are one conceptual
 *   pair.
 * @tacticalObjective Feed `--shadow-ease-press`/`--shadow-ease-release`
 *   directly; never derived from state, unlike --transform-easing.
 */
export const SHADOW_EASING_PRESS: "linear";
export const SHADOW_EASING_RELEASE: "linear";
/**
 * @displayName Hex/Color-to-RGBA Converter (Public Utility)
 * @strategicPurpose A generation-time color utility exposed publicly so a
 *   consumer building custom UI around the library (e.g. a color picker
 *   preview) doesn't need to re-implement hex parsing or reach for an
 *   external color library — keeps the engine dependency-free.
 * @tacticalObjective Parses a 3/6-digit hex color and returns
 *   `rgba(r,g,b,a)`; for a non-hex CSS color value (e.g. a CSS variable or
 *   named color) falls back to `color-mix()`.
 */
export function hexToRgba(color: any, alpha: any): string;
/**
 * @displayName HTML Escaper (Public Utility)
 * @strategicPurpose Every label/attribute value the engine writes into
 *   markup goes through this — the one place that prevents a consumer's
 *   config value (label text, aria attributes) from breaking out of its
 *   HTML context.
 * @tacticalObjective Replaces &, <, >, " with their HTML entities; used by
 *   every HTML-emitting builder for label text and attribute values.
 */
export function escapeHtml(str: any): string;
