// Evaluation of protocol P-VIS-1, exactly as fixed in data/protocols.json. Pure functions over the raw records.
import {random} from './geometry.js';

export const FULLY_VISIBLE = 0.98;         // a state counts as fully visible from this share of its worst mandatory component
export const METHOD_TOLERANCE = 0.02;      // two methods agree on a component-state within this difference
export const PRACTICAL_DIFFERENCE = 0.10;  // 10 percentage points in the share of fully visible states
const FLOAT = 1e-9;                        // guard for binary fractions: 0.52 - 0.5 must count as 0.02, 19600 / 20000 as 0.98
const isFull = share => share >= FULLY_VISIBLE - FLOAT;

const key = s => `${s.arch}|${s.w}x${s.h}`;
const median = values => { const v = [...values].sort((a, b) => a - b), n = v.length; return n ? (n % 2 ? v[(n - 1) / 2] : (v[n / 2 - 1] + v[n / 2]) / 2) : null; };
const round = (x, d = 4) => x == null ? null : Math.round(x * 10 ** d) / 10 ** d;

/** Smallest visible share among the mandatory components of one state. */
export function worstMandatory(state, mandatory) {
  return Math.min(...mandatory.map(id => state.components[id]?.share ?? 0));
}

/**
 * @param {{states: any[]}} run raw record of a comparison run (one method)
 * @param {string[]} mandatory component ids
 */
export function perArchitecture(run, mandatory) {
  const out = {};
  for (const arch of [...new Set(run.states.map(s => s.arch))]) {
    const states = run.states.filter(s => s.arch === arch), worst = states.map(s => worstMandatory(s, mandatory));
    out[arch] = {states: worst.length, fullyVisible: worst.filter(isFull).length, fullyVisibleShare: round(worst.filter(isFull).length / worst.length), medianWorstShare: round(median(worst)), minWorstShare: round(Math.min(...worst))};
    // supplementary measures of the protocol; only the box method records them
    if (states.every(s => s.overflowX != null)) Object.assign(out[arch], {statesWithSidewaysOverflow: states.filter(s => s.overflowX > 0).length, medianPageHeightPerViewport: round(median(states.map(s => s.scrollHeight / s.h)), 2)});
  }
  return out;
}

/** Difference b minus a in the share of fully visible states, paired by window size, with a bootstrap interval over states. */
export function difference(run, mandatory, a, b, {resamples = 2000, seed = 1619} = {}) {
  const sizes = [...new Set(run.states.map(s => `${s.w}x${s.h}`))];
  const full = new Map(run.states.map(s => [key(s), isFull(worstMandatory(s, mandatory)) ? 1 : 0]));
  const pairs = sizes.map(size => [full.get(`${a}|${size}`), full.get(`${b}|${size}`)]).filter(([x, y]) => x != null && y != null);
  const diff = list => list.reduce((sum, [x, y]) => sum + (y - x), 0) / list.length;
  const next = random(seed), samples = [];
  for (let i = 0; i < resamples; i++) samples.push(diff(Array.from({length: pairs.length}, () => pairs[Math.floor(next() * pairs.length)])));
  samples.sort((p, q) => p - q);
  const low = samples[Math.floor(0.025 * resamples)], high = samples[Math.ceil(0.975 * resamples) - 1], point = diff(pairs);
  return {a, b, pairs: pairs.length, difference: round(point), interval95: [round(low), round(high)], includesZero: low <= 0 && high >= 0,
    bOnlyFull: pairs.filter(([x, y]) => y > x).length, aOnlyFull: pairs.filter(([x, y]) => x > y).length,
    verdict: low <= 0 && high >= 0 ? 'not sufficiently supported' : Math.abs(point) >= PRACTICAL_DIFFERENCE ? (point > 0 ? `${b} better by at least the practical difference` : `${a} better by at least the practical difference`) : 'difference below the practical threshold'};
}

/**
 * Agreement of two methods over every component-state they both report. A component that one method cannot
 * measure (share null: nothing of it exists on the page) while the other reports a number is a disagreement;
 * if both report null they agree.
 */
export function agreement(runA, runB) {
  const other = new Map(runB.states.map(s => [key(s), s]));
  let compared = 0, agreeing = 0, maxDiff = 0, missingStates = 0; const disagreements = [];
  for (const s of runA.states) {
    const t = other.get(key(s)); if (!t) { missingStates++; continue; }
    for (const [id, c] of Object.entries(s.components)) {
      const d = t.components[id]; compared++;
      if (!d || c.share == null || d.share == null) {
        if (d && c.share == null && d.share == null) agreeing++;
        else disagreements.push({arch: s.arch, w: s.w, h: s.h, component: id, a: round(c.share), b: round(d?.share), difference: null});
        continue;
      }
      const diff = Math.abs(c.share - d.share); maxDiff = Math.max(maxDiff, diff);
      if (diff <= METHOD_TOLERANCE + FLOAT) agreeing++; else disagreements.push({arch: s.arch, w: s.w, h: s.h, component: id, a: round(c.share), b: round(d.share), difference: round(diff)});
    }
  }
  return {compared, agreeing, rate: compared ? round(agreeing / compared) : null, maxDifference: round(maxDiff), missingStates, disagreements};
}

/** Largest difference between two passes of the same method: scatter of the measurement. */
export function scatter(pass1, pass2) {
  const r = agreement(pass1, pass2);
  return {compared: r.compared, maxDifference: r.maxDifference, identical: r.maxDifference === 0 && r.agreeing === r.compared && r.missingStates === 0};
}

/** Result of a control run against the constructed expectations. */
export function controlResult(measured, expected, resolution = 0.005) {
  const cases = Object.entries(expected).map(([id, want]) => ({id, expected: want, measured: round(measured[id]?.share), ok: measured[id]?.share != null && Math.abs(measured[id].share - want) <= resolution + FLOAT}));
  const separates = measured['clip-2']?.share != null && measured['clip-3']?.share != null && measured['clip-2'].share - measured['clip-3'].share > 0.005;
  return {cases, separatesNearTolerance: separates, passed: cases.every(c => c.ok) && separates};
}
