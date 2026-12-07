// Type fixture (issue #103): must FAIL tsc. mode and containerWidth are wrong.
import { buildClickyCss, type ClickyConfig } from '../../lib/clicky-button.js';

const bad: ClickyConfig = { mode: 'hold' as const };
buildClickyCss({ containerWidth: 'wide' });
export { bad };
