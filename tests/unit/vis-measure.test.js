// The measuring chain of protocol P-VIS-1, tested without a browser: the geometry sets, the PNG decoder that the
// pixel census relies on, and the evaluation.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {deflateSync, crc32} from 'node:zlib';
import {DEVELOPMENT, EXTREME, HOLDOUT, holdout, halton, shuffled, SETS} from '../../experiments/geometry.js';
import {decodePng, countColours} from '../../experiments/png.js';
import {censusColours, censusStyles} from '../../experiments/visibility.js';
import {worstMandatory, perArchitecture, difference, agreement, scatter, controlResult} from '../../experiments/vis-evaluate.js';

// --- geometry sets ---------------------------------------------------------------------------------------------

test('the sets have the sizes the protocol names and are generated, not hand-picked', () => {
  assert.equal(DEVELOPMENT.length, 12); assert.equal(HOLDOUT.length, 40); assert.equal(EXTREME.length, 8);
  assert.deepEqual(HOLDOUT, holdout(40, 20), 'the holdout set is reproducible from its two constants');
  assert.equal(halton(1, 2), 0.5); assert.equal(halton(2, 2), 0.25); assert.ok(Math.abs(halton(1, 3) - 1 / 3) < 1e-12);
  for (const {w, h} of HOLDOUT) { assert.ok(w >= 320 && w <= 2560, `width ${w}`); assert.ok(h >= 360 && h <= 1440, `height ${h}`); }
  assert.equal(new Set(HOLDOUT.map(s => `${s.w}x${s.h}`)).size, 40, 'no holdout state twice');
});

test('no holdout or extreme state is also a development state', () => {
  const dev = new Set(DEVELOPMENT.map(s => `${s.w}x${s.h}`));
  for (const s of [...HOLDOUT, ...EXTREME]) assert.ok(!dev.has(`${s.w}x${s.h}`), `${s.w}x${s.h} is in the development set`);
});

test('the shuffle is repeatable for a seed, differs between seeds and loses nothing', () => {
  const list = SETS.H.map((s, i) => i);
  assert.deepEqual(shuffled(list, 1619), shuffled(list, 1619));
  assert.notDeepEqual(shuffled(list, 1619), shuffled(list, 1620));
  assert.deepEqual([...shuffled(list, 1619)].sort((a, b) => a - b), list);
  assert.notDeepEqual(shuffled(list, 1619), list);
});

// --- PNG decoder ------------------------------------------------------------------------------------------------

/** Encodes rows of [r, g, b] pixels as a PNG with the given filter type per row (applied properly). */
function encodePng(rows, filterOf = () => 0, alpha = false) {
  const channels = alpha ? 4 : 3, width = rows[0].length, height = rows.length, stride = width * channels;
  const plain = rows.map(row => Buffer.from(row.flatMap(p => alpha ? [...p, 255] : p)));
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    const filter = filterOf(y); raw[y * (stride + 1)] = filter;
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? plain[y][x - channels] : 0, b = y > 0 ? plain[y - 1][x] : 0, c = x >= channels && y > 0 ? plain[y - 1][x - channels] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      const predicted = [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][filter];
      raw[y * (stride + 1) + 1 + x] = (plain[y][x] - predicted) & 255;
    }
  }
  const chunk = (type, body) => { const head = Buffer.alloc(8); head.writeUInt32BE(body.length, 0); head.write(type, 4, 'latin1'); const tail = Buffer.alloc(4); tail.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), body])) >>> 0, 0); return Buffer.concat([head, body, tail]); };
  const header = Buffer.alloc(13); header.writeUInt32BE(width, 0); header.writeUInt32BE(height, 4); header[8] = 8; header[9] = alpha ? 6 : 2;
  const data = deflateSync(raw), half = Math.ceil(data.length / 2);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', header), chunk('IDAT', data.subarray(0, half)), chunk('IDAT', data.subarray(half)), chunk('IEND', Buffer.alloc(0))]);
}

const RED = [250, 5, 250], BLUE = [250, 25, 230], WHITE = [255, 255, 255], NEAR = [250, 6, 250];
const picture = () => Array.from({length: 9}, (_, y) => Array.from({length: 11}, (_, x) => (x < 4 && y < 3 ? RED : x > 6 && y > 4 ? BLUE : x === 5 && y === 4 ? NEAR : WHITE)));

test('the decoder returns the pixels that were encoded, for every PNG row filter and with or without alpha', () => {
  for (const alpha of [false, true]) for (const filter of [0, 1, 2, 3, 4]) {
    const rows = picture(), image = decodePng(encodePng(rows, () => filter, alpha));
    assert.equal(image.width, 11); assert.equal(image.height, 9); assert.equal(image.channels, alpha ? 4 : 3);
    for (let y = 0; y < 9; y++) for (let x = 0; x < 11; x++) assert.deepEqual([...image.data.subarray((y * 11 + x) * image.channels, (y * 11 + x) * image.channels + 3)], rows[y][x], `filter ${filter}, pixel ${x},${y}`);
  }
  const mixed = decodePng(encodePng(picture(), y => y % 5));
  assert.deepEqual(countColours(mixed, {red: RED, blue: BLUE}), {red: 12, blue: 16});
});

test('the census counts exact colours only: a neighbouring colour is not counted', () => {
  const counts = countColours(decodePng(encodePng(picture())), {red: RED, blue: BLUE, absent: [1, 2, 3]});
  assert.deepEqual(counts, {red: 12, blue: 16, absent: 0});
});

test('the decoder refuses what it cannot read instead of guessing', () => {
  assert.throws(() => decodePng(Buffer.from('not a picture')), /not a PNG/);
  const interlaced = encodePng(picture()); interlaced[8 + 8 + 12] = 1;
  assert.throws(() => decodePng(interlaced), /unsupported PNG/);
});

test('census colours are distinct and the stylesheet touches paint only', () => {
  const colours = censusColours(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l']);
  assert.equal(new Set(Object.values(colours).map(c => c.join())).size, 12);
  for (const c of Object.values(colours)) for (const v of c) assert.ok(Number.isInteger(v) && v >= 0 && v <= 255);
  const css = censusStyles({a: [250, 5, 250]}, 'data-cw');
  for (const property of css.match(/[a-z-]+(?=:)/g)) assert.ok(/^(background|border-color|color|border-radius|box-shadow|outline|text-shadow|opacity|transition|animation|visibility)$/.test(property) || ['before', 'after', 'marker', ''].includes(property), `unexpected property ${property}`);
  assert.ok(!/(width|height|margin|padding|display|position|font|border-width|inset)\s*:/.test(css), 'no property that could move the layout');
});

// --- evaluation -------------------------------------------------------------------------------------------------

const state = (arch, w, h, shares, extra = {}) => ({arch, w, h, set: 'H', components: Object.fromEntries(Object.entries(shares).map(([id, share]) => [id, {share}])), ...extra});
const MANDATORY = ['claim', 'action'];

test('a state is judged by its worst mandatory component; a mandatory component that is absent counts as invisible', () => {
  assert.equal(worstMandatory(state('a1', 1, 1, {claim: 1, action: 0.4, extra: 0}), MANDATORY), 0.4);
  assert.equal(worstMandatory(state('a1', 1, 1, {claim: 1, action: null}), MANDATORY), 0);
  assert.equal(worstMandatory(state('a1', 1, 1, {claim: 1}), MANDATORY), 0);
});

test('the threshold for fully visible is 0.98, inclusive', () => {
  const run = {states: [state('a1', 100, 100, {claim: 1, action: 0.98}), state('a1', 200, 100, {claim: 1, action: 0.9799}), state('a1', 300, 100, {claim: 1, action: 1})]};
  const per = perArchitecture(run, MANDATORY);
  assert.equal(per.a1.fullyVisible, 2); assert.equal(per.a1.states, 3); assert.equal(per.a1.medianWorstShare, 0.98); assert.equal(per.a1.minWorstShare, 0.9799);
});

test('the supplementary measures are reported only where the method recorded them', () => {
  const withBoxes = {states: [state('a1', 100, 100, {claim: 1, action: 1}, {overflowX: 0, scrollHeight: 250}), state('a1', 200, 100, {claim: 1, action: 1}, {overflowX: 12, scrollHeight: 150})]};
  assert.equal(perArchitecture(withBoxes, MANDATORY).a1.statesWithSidewaysOverflow, 1);
  assert.equal(perArchitecture(withBoxes, MANDATORY).a1.medianPageHeightPerViewport, 2);
  assert.equal(perArchitecture({states: [state('a1', 100, 100, {claim: 1, action: 1})]}, MANDATORY).a1.statesWithSidewaysOverflow, undefined);
});

function comparison(fullA, fullB, n = 40) {
  const states = [];
  for (let i = 0; i < n; i++) { states.push(state('a1', 300 + i, 500, {claim: 1, action: i < fullA ? 1 : 0.5})); states.push(state('a2', 300 + i, 500, {claim: 1, action: i < fullB ? 1 : 0.5})); }
  return {states};
}

test('a clear difference is reported with an interval that excludes zero', () => {
  const d = difference(comparison(10, 30), MANDATORY, 'a1', 'a2');
  assert.equal(d.pairs, 40); assert.equal(d.difference, 0.5); assert.equal(d.bOnlyFull, 20); assert.equal(d.aOnlyFull, 0);
  assert.ok(d.interval95[0] > 0 && d.interval95[1] < 1 && d.interval95[0] < 0.5 && d.interval95[1] > 0.5);
  assert.equal(d.includesZero, false); assert.match(d.verdict, /a2 better/);
});

test('no difference is reported as not sufficiently supported, never as equivalence', () => {
  const d = difference(comparison(20, 20), MANDATORY, 'a1', 'a2');
  assert.equal(d.difference, 0); assert.equal(d.includesZero, true); assert.equal(d.verdict, 'not sufficiently supported');
});

test('a difference that is real but small is called below the practical threshold', () => {
  const d = difference(comparison(0, 3, 60), MANDATORY, 'a1', 'a2');
  assert.equal(d.difference, 0.05);
  if (!d.includesZero) assert.equal(d.verdict, 'difference below the practical threshold');
});

test('the bootstrap is repeatable for a seed and the direction follows the data', () => {
  assert.deepEqual(difference(comparison(10, 30), MANDATORY, 'a1', 'a2', {seed: 7}), difference(comparison(10, 30), MANDATORY, 'a1', 'a2', {seed: 7}));
  assert.match(difference(comparison(30, 10), MANDATORY, 'a1', 'a2').verdict, /a1 better/);
});

test('two methods agree within 0.02; beyond that the component-state is listed', () => {
  const a = {states: [state('a1', 100, 100, {claim: 1, action: 0.5}), state('a2', 100, 100, {claim: 0.9, action: 0.7})]};
  const b = {states: [state('a1', 100, 100, {claim: 0.985, action: 0.52}), state('a2', 100, 100, {claim: 0.9, action: 0.75})]};
  const r = agreement(a, b);
  assert.equal(r.compared, 4); assert.equal(r.agreeing, 3); assert.equal(r.rate, 0.75); assert.equal(r.maxDifference, 0.05);
  assert.deepEqual(r.disagreements, [{arch: 'a2', w: 100, h: 100, component: 'action', a: 0.7, b: 0.75, difference: 0.05}]);
});

test('a value that only one method can give is a disagreement, not a gap that is skipped', () => {
  const a = {states: [state('a1', 100, 100, {claim: 1, action: null, gone: null})]}, b = {states: [state('a1', 100, 100, {claim: 1, action: 0.4, gone: null})]};
  const r = agreement(a, b);
  assert.equal(r.compared, 3); assert.equal(r.agreeing, 2); assert.equal(r.disagreements.length, 1); assert.equal(r.disagreements[0].component, 'action');
  assert.equal(agreement(a, {states: []}).missingStates, 1);
});

test('scatter is zero only if every value of both passes is identical', () => {
  const a = {states: [state('a1', 100, 100, {claim: 1, action: 0.5})]};
  assert.deepEqual(scatter(a, a), {compared: 2, maxDifference: 0, identical: true});
  assert.equal(scatter(a, {states: [state('a1', 100, 100, {claim: 1, action: 0.501})]}).identical, false);
  assert.equal(scatter(a, {states: []}).identical, false, 'a pass that is missing is not an identical pass');
});

test('control cases pass only within the resolution and only if 0.98 and 0.97 are told apart', () => {
  const expected = {valid: 1, 'clip-2': 0.98, 'clip-3': 0.97};
  const shares = values => Object.fromEntries(Object.entries(values).map(([id, share]) => [id, {share}]));
  assert.equal(controlResult(shares({valid: 1, 'clip-2': 0.98, 'clip-3': 0.97}), expected).passed, true);
  assert.equal(controlResult(shares({valid: 0.99, 'clip-2': 0.98, 'clip-3': 0.97}), expected).passed, false, 'off by more than the resolution');
  assert.equal(controlResult(shares({valid: 1, 'clip-2': 0.976, 'clip-3': 0.974}), expected).passed, false, 'does not separate the near-tolerance cases');
  assert.equal(controlResult(shares({valid: 1, 'clip-2': 0.98}), expected).passed, false, 'a case that was not measured fails');
});
