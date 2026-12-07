// The design profile (cw/profile@1): how the soft goals are weighed against each other.
// A profile never touches the hard rules. It only decides among candidates that already satisfy them.
import {CONSONANCES} from './harmony.js';

export const PROFILE_SCHEMA = 'cw/profile@1';

/** The soft goals, each a value in 0..1 where 1 is best. */
export const GOALS = Object.freeze(['visible', 'fit', 'measure', 'wrap', 'balance', 'fill', 'comfort']);

/** Weights set by hand as a starting point. They are a design choice under test, not a measured preference. */
export const DEFAULT_PROFILE = Object.freeze({
  schema: PROFILE_SCHEMA,
  id: 'default',
  weights: Object.freeze({visible: 4, fit: 2, measure: 2, wrap: 2, balance: 1, fill: 1, comfort: 2}),
  switchPenalty: 0.03,   // added to the score of the arrangement that is already shown: no flicker at a boundary
  ratios: null,          // null: all consonances
  lastLine: 0.5,         // a last line at least this long, relative to the longest line, is not an orphan
  quantum: 8,            // widths are measured at multiples of this many CSS pixels, rounded down
});

/** @returns {{ok: boolean, errors: string[]}} */
export function validateProfile(profile) {
  const errors = [];
  if (!profile || typeof profile !== 'object') return {ok: false, errors: ['the profile is not an object']};
  if (profile.schema !== PROFILE_SCHEMA) errors.push(`schema must be ${PROFILE_SCHEMA}`);
  const weights = profile.weights ?? {};
  const num = (v, lo, hi) => typeof v === 'number' && Number.isFinite(v) && v >= lo && v <= hi;
  for (const goal of GOALS) if (!num(weights[goal], 0, 1000)) errors.push(`weights: ${goal} must be a number from 0 to 1000`);
  for (const key of Object.keys(weights)) if (!GOALS.includes(key)) errors.push(`weights: ${key} is not a goal`);
  if (GOALS.every(goal => !(weights[goal] > 0))) errors.push('weights: at least one goal needs a weight above 0');
  if (!num(profile.switchPenalty, 0, 0.5)) errors.push('switchPenalty must lie in 0..0.5');
  if (!(Number.isInteger(profile.quantum) && profile.quantum >= 1 && profile.quantum <= 64)) errors.push('quantum must be a whole number from 1 to 64');
  if (!(num(profile.lastLine, 0, 1) && profile.lastLine > 0)) errors.push('lastLine must lie in 0..1 and be above 0');
  if (profile.ratios != null) {
    const known = new Set(CONSONANCES.map(r => r.id));
    if (!Array.isArray(profile.ratios) || !profile.ratios.length || profile.ratios.some(r => !known.has(r))) errors.push('ratios must be a list of consonance ids');
  }
  return {ok: errors.length === 0, errors};
}
