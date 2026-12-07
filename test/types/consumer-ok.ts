// Type fixture (issue #103): must type-check against lib/*.d.ts.
import {
  buildClickyCss,
  buildClickyHtml,
  buildClickyGroupHtml,
  buildClickyVars,
  defaultClickyConfig,
  internals,
  type ClickyConfig,
} from '../../lib/clicky-button.js';
import { enhanceClickyButtons, clickyEnhancerJs } from '../../lib/clicky-button-enhancer.js';

const cfg: Partial<ClickyConfig> = { faceColor: '#c8c0b4', mode: 'click', containerWidth: 120 };
const css: string = buildClickyCss(cfg, { scope: ':root' });
const html: string = buildClickyHtml({ label: 'PLAY' });
const grp: string = buildClickyGroupHtml({ housingLayout: 'segmented', groupLabel: 'g' });
const vars: Record<string, string> = buildClickyVars(cfg);
const n: number = defaultClickyConfig.containerWidth;
const anything: unknown = internals;
enhanceClickyButtons(document.body);
const js: string = clickyEnhancerJs;
export { css, html, grp, vars, n, anything, js };
