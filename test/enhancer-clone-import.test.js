import { describe, it, expect } from 'vitest';
import { enhanceClickyButtons } from '../lib/clicky-button-enhancer.js';

// Issue #104: the README's clone-path example imports the enhancer by
// relative path and passes an explicit root. This test runs that wiring
// against a stub root, so it proves the selectors are queried, not only
// that nothing threw.
describe('enhancer clone-path import (issue #104)', () => {
  it('queries .clicky-toggle and .clicky-btn on the given root', () => {
    const queried = [];
    const root = {
      querySelectorAll(selector) {
        queried.push(selector);
        return [];
      },
    };
    expect(() => enhanceClickyButtons(root)).not.toThrow();
    expect(queried).toContain('.clicky-toggle');
    expect(queried).toContain('.clicky-btn');
  });

  it('throws with no root under Node (no document), so the README passes one', () => {
    expect(() => enhanceClickyButtons()).toThrow(ReferenceError);
  });
});
