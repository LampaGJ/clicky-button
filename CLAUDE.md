# CLAUDE.md: clicky-button

Guidance for agents working in this repo. The README covers use and the geometry reference. This file covers how to change the code safely.

## What lives where

- `lib/clicky-button.js`: the button engine. Dependency-free ES module. The `@typedef {object} ClickyConfig` block at the top is the config contract. `defaultClickyConfig` holds every default.
- `lib/clicky-button-enhancer.js`: optional press-bounce script. Never required.
- `app.js`, `index.html`, `styles.css`, `presets.js`: the generator app. `gallery.html`: the flexbox playground and showcase.
- `test/`: Vitest suite. `test/clicky-config.schema.js` is the Zod reference schema (test-only; Zod must never ship in `lib/`).
- `scripts/`: the artifact-registry generator and its annotations.
- `claudedocs/`: specs and design notes. `claudedocs/past/` holds archived decisions.
- `CHANGELOG.md`: release notes. Breaking changes go under `[Unreleased]` with the replacement named.

## Commands

- `npm test`: full suite (Vitest, Node). It does not render a browser.
- `npm run audit:artifact-registry`: must print 100% coverage.
- `npm run gen:artifact-registry`: regenerates `reports/artifact-registry.json`.
- `npx vitest run -u`: regenerates snapshots. Review the diff before committing.

## Rules that the tests do not all catch

- **Defaults are byte-stable.** A new feature ships off by default and must leave default output unchanged. The snapshots enforce this for the default config.
- **Adding a config key** touches three places: the typedef and `defaultClickyConfig` in `lib/clicky-button.js`, and the matching rules in `test/clicky-config.schema.js`. `test/typedef.test.js` and `test/validation.test.js` check that they agree.
- **Adding a CSS variable, element or keyframe** needs an annotation in `scripts/artifact-annotations.mjs`, then `npm run gen:artifact-registry`. `npm test` fails until it is annotated.
- **Removed config keys** throw an error that names the replacement. Do not silently accept an old key.
- **Geometry is verified in WebKit**, not by reading the math. Use the Simulator or Safari and read computed styles or `getBoundingClientRect`. The README geometry section was last checked against the code, not in a browser, so a browser check is still owed after geometry changes.
- **Colours** are checked best-effort. Accept any valid CSS colour form. The engine passes non-hex colours through `color-mix()`, so they are supported.

## Repository conventions

- This is a public repository. Commits, issues and PR text are public. Keep them to library facts. No personal details and no client names.
- Commit with explicit paths, one logical change per commit.
- Open work is tracked as GitHub issues. Epic #106 (developer quality of life) targets branch `feat/dev-qol-consumers`.
- The package is `"private": true` until the publish issue (#105) is done. Do not run `npm publish` from here.
