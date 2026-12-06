---
type: spec
status: active
title: Developer quality-of-life for library consumers
goal: Make clicky-button safe and easy to consume from code, in a clone or a published package.
items:
  - id: validate-config-values
    title: Range- and type-check config values in the library
    tier: feature
    needs: []
  - id: typescript-declarations
    title: Ship TypeScript declarations for the library and enhancer
    tier: feature
    needs: []
  - id: enhancer-clone-import
    title: Make the enhancer import path work from a clone
    tier: polish
    needs: []
  - id: publish-package
    title: Make the package publishable (no publish in this spec)
    tier: polish
    needs: [validate-config-values, typescript-declarations]
constraints:
  - This is a public GitHub repository. Issue bodies and commits are public; state library facts only, with no personal details.
  - The library has no runtime dependencies. Zod stays test-only (see the D1 note at the top of test/clicky-config.schema.js).
  - Existing snapshots for valid configs must not change.
tracker: github
---

# Developer quality-of-life for library consumers

## Non-goals

- No change to visual output for any valid config, and no new config keys.
- No change to the generator app UI.
- No `npm publish`. Publishing is the owner's decision and stays out of this spec.

## validate-config-values — Range- and type-check config values in the library

**Goal.** Bad values pass silently today. `buildClickyCss({ mode: 'hold' })` is accepted, and so are a malformed colour and a negative `containerWidth`. Each emits odd CSS with no error. Reject them at the library boundary, in the same message style as the existing unknown-key error.

**Acceptance.**
- `buildClickyCss({ mode: 'hold' })` throws `Invalid clicky config:` and names `mode` and its allowed values.
- A malformed colour and a negative `containerWidth` throw with the key name in the message.
- The rejected values are the ones `test/clicky-config.schema.js` already rejects. The check reuses those rules, written by hand, because Zod must not ship in `lib/`.
- The existing test suite passes, and no snapshot changes for valid configs.

**Touches.** `lib/clicky-button.js` (`validateClickyConfig`, about line 4615), `test/validation.test.js`, `test/clicky-config.schema.js`.

**Open gaps.** Whether the engine checks every rule in the test schema, or only enums and ranges. Settle this by reading the schema and deciding the smallest set that closes the silent-failure cases above.

## typescript-declarations — Ship TypeScript declarations for the library and enhancer

**Goal.** TypeScript consumers get no types, because the library documents its contract only in JSDoc. Generate `.d.ts` files from the JSDoc, so the `ClickyConfig` typedef is the single source of truth.

**Acceptance.**
- A consumer file that assigns a wrong type to a `ClickyConfig` key fails `tsc --noEmit`.
- The generated declarations export every name in the export list of `lib/clicky-button.js`, and the enhancer's `enhanceClickyButtons` and `clickyEnhancerJs`.
- A `package.json` script builds the declarations, and the choice of committed or generated output is stated in the issue.
- No runtime change. The test suite passes.

**Touches.** `package.json`, `lib/clicky-button.js` and `lib/clicky-button-enhancer.js` (JSDoc), and the new declaration output.

**Open gaps.** Whether to commit the `.d.ts` files or generate them in a prepublish step. Whether `internals` is typed or left as `unknown`.

## enhancer-clone-import — Make the enhancer import path work from a clone

**Goal.** The README's "Use as a package" section shows `import ... from 'clicky-button/enhancer'`. That path resolves only after the package is published. Someone who clones the repo has no working example. Add a clone-path example and check that both import forms resolve.

**Acceptance.**
- The README has an example that imports `lib/clicky-button-enhancer.js` by relative path and calls `enhanceClickyButtons` without error.
- A script or test imports that file from a directory inside the repo and runs without throwing.
- The README states which path to use before and after publishing.

**Touches.** `README.md`, and possibly a small test.

**Open gaps.** none

## publish-package — Make the package publishable (no publish in this spec)

**Goal.** `package.json` has `"private": true`, so `npm install clicky-button` does not work. Make the package publishable and verify what it ships. Stop before `npm publish`.

**Acceptance.**
- `npm pack --dry-run` lists only the files in the `files` field, plus the declarations from `typescript-declarations`.
- Both exports, `.` and `./enhancer`, resolve from a temporary consumer directory.
- `private` is removed or set to false, and a release checklist is written into the issue.
- The `npm publish` step is not run.

**Touches.** `package.json`, and a release checklist.

**Open gaps.** Whether the npm name `clicky-button` is free. This is unverified and must be checked before publishing. The owner decides when to publish.
