// The engine core: pure functions, usable without a browser.
export {CONSONANCES, splits, MAX_SPREAD, typeRatio, scaleStep} from './harmony.js';
export {EPS, RENDER_TOLERANCE, outside, measureWidth, overlapArea, bounds, quantiseDown, readingOrder, inversions, nearestOrder} from './geometry.js';
export {CONTRACT_SCHEMA, LIMITS, MAX_PROPORTIONS, leaves, rowNodes, allowedSplits, statesOf, ordersOf, validateContract} from './contract.js';
export {PROFILE_SCHEMA, GOALS, DEFAULT_PROFILE, validateProfile} from './profile.js';
export {candidates, cellWidths, requests, solve, partKey, needKey} from './solve.js';
