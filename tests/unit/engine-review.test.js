// What an independent review refuted in the first solver (7 Dec 2026), kept as tests.
// Part 1: one test per finding, with the input that broke the rule.
// Part 2: random valid contracts. Every result is checked against the rules as restated here, and the status is
//         compared with a second layout written separately from the solver (it shares only the instruments:
//         reading order, overhang, measuring width).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateContract, validateProfile, DEFAULT_PROFILE, LIMITS, EPS, candidates, requests, solve, statesOf, partKey, needKey, leaves,
  splits as allSplits, readingOrder, inversions, overlapArea, outside, measureWidth} from '../../src/core/index.js';

const P = DEFAULT_PROFILE, F0 = {top: 0, right: 0, bottom: 0, left: 0};
const C = (ids, tree, extra = {}) => ({schema: 'cw/contract@1', id: 't', components: ids.map(([id, mandatory]) => ({id, priority: 1, mandatory})),
  readingOrder: ids.map(([id]) => id), arrangements: [{id: 'x', tree}], ...extra});
const env = (w, h, frames = {'-': F0}) => ({box: {w, h}, frames});
const measure = (c, e, heights, extra = {}, profile = P) => Object.fromEntries(requests(c, profile, e).map(r => [r.key, {w: r.width, h: heights[r.component], ...extra[r.component]}]));
const boxes = result => Object.fromEntries(Object.entries(result.geometry.items).filter(([, i]) => i.box.w > 0 && i.box.h > 0).map(([id, i]) => [id, i.box]));
const errorsOf = contract => validateContract(contract).errors.join('; ');

// ---- Part 1: the findings ------------------------------------------------------------------------------------

test('order: a short part beside a stack is not shown where it is read before the second part of the stack', () => {
  const tree = align => ({row: [{stack: ['a', 'b']}, 'c'], splits: ['1:1'], ...(align ? {align} : {})});
  const c = C([['a', false], ['b', false], ['c', false]], tree()), e = env(1000, 2000);
  assert.equal(validateContract(c).ok, true, 'the tree itself agrees with the order: the contract is valid');
  const short = solve(c, P, e, measure(c, e, {a: 100, b: 100, c: 50}));
  assert.equal(short.status, 'unsatisfiable');
  assert.deepEqual(short.violations.filter(v => v.rule === 'order').map(v => [v.component, v.before]), [['c', 'b']]);
  const tall = solve(c, P, e, measure(c, e, {a: 100, b: 100, c: 300}));
  assert.equal(tall.status, 'satisfiable', 'a part as tall as the stack is a column of its own');
  assert.deepEqual(readingOrder(boxes(tall)), ['a', 'b', 'c']);
  const atEnd = C([['a', false], ['b', false], ['c', false]], tree('end'));
  const low = solve(atEnd, P, e, measure(atEnd, e, {a: 100, b: 100, c: 50}));
  assert.equal(low.status, 'satisfiable', 'aligned to the end, the short part sits beside the last part');
  assert.deepEqual(readingOrder(boxes(low)), ['a', 'b', 'c']);
});

test('visible: what must be shown may not stick out on any of the four sides', () => {
  const c = C([['a', true]], {stack: ['a']}), e = env(400, 400);
  const cases = [[{x: -60, y: 0, w: 30, h: 10}, 60], [{x: 0, y: -20, w: 30, h: 10}, 20], [{x: 380, y: 0, w: 30, h: 10}, 10], [{x: 0, y: 395, w: 30, h: 10}, 5]];
  for (const [must, by] of cases) {
    const r = solve(c, P, e, measure(c, e, {a: 50}, {a: {must}}));
    assert.equal(r.status, 'unsatisfiable', JSON.stringify(must));
    assert.deepEqual(r.violations, [{rule: 'visible', component: 'a', by}]);
  }
  assert.equal(solve(c, P, e, measure(c, e, {a: 50}, {a: {must: {x: 4, y: 3, w: 30, h: 10}}})).status, 'satisfiable');
});

test('grid: the tracks a cell spans add up to the cell, also for edges a fraction of a pixel apart', () => {
  const c = C([['a', false], ['b', false]], {row: ['a', 'b'], splits: ['1:1']}), e = env(1000, 2000);
  const r = solve(c, P, e, measure(c, e, {a: 100, b: 100.2}));
  assert.deepEqual(r.geometry.grid.rows, [100, 0.2]);
  assert.deepEqual([r.geometry.grid.place.a.row, r.geometry.grid.place.b.row], [[1, 2], [1, 3]]);
});

test('grid: a cell without height still gets a place whose end lies after its start', () => {
  const c = C([['a', false], ['b', false], ['c', false]], {stack: ['a', 'b', 'c']}, {spacing: {row: 0}}), e = env(400, 400);
  for (const heights of [{a: 0, b: 40, c: 40}, {a: 40, b: 0, c: 40}, {a: 40, b: 40, c: 0}, {a: 0, b: 0, c: 0}]) {
    const r = solve(c, P, e, measure(c, e, heights));
    assert.equal(r.status, 'satisfiable');
    for (const [id, place] of Object.entries(r.geometry.grid.place)) {
      assert.ok(place.row[1] > place.row[0] && place.row[0] >= 1 && place.row[1] <= r.geometry.grid.rows.length + 1, `${id} in ${JSON.stringify(heights)}: ${place.row}`);
    }
    // an empty part at the very end sits at the end of the last track, where its line is
    assert.equal(r.geometry.grid.place.c.align, heights.c === 0 && heights.a + heights.b > 0 ? 'end' : undefined);
  }
});

test('fallback: dimension, option and the arrangement\'s own restriction are checked', () => {
  const variants = [{id: 'd', target: 'section', attribute: 'data-cw-d', options: [{id: 'x'}, {id: 'y'}]}];
  const c = extra => C([['a', true]], {stack: ['a']}, {variants, ...extra});
  assert.match(errorsOf(c({fallback: {arrangement: 'x', options: {d: 'nope'}}})), /fallback: d has no option nope/);
  assert.match(errorsOf(c({fallback: {arrangement: 'x', options: {e: 'x'}}})), /fallback: e is not a variant/);
  const restricted = c({fallback: {arrangement: 'x', options: {d: 'y'}}});
  restricted.arrangements[0].with = {d: ['x']};
  assert.match(errorsOf(restricted), /does not allow d=y/);
  assert.equal(validateContract(c({fallback: {arrangement: 'x', options: {d: 'y'}}})).ok, true);
});

test('unsatisfiable always names a violation; "everything was excluded" is a status of its own', () => {
  for (const extra of [{fallback: {arrangement: 'x'}}, {}]) {
    const c = C([['a', true]], {stack: ['a']}, extra);
    const fits = env(400, 400), all = new Set(candidates(c, P).map(x => x.key));
    const excluded = solve(c, P, fits, measure(c, fits, {a: 50}), null, {exclude: all});
    assert.deepEqual([excluded.status, excluded.candidate, excluded.counts.excluded], ['exhausted', null, 1]);
    const tooLow = env(400, 10), r = solve(c, P, tooLow, measure(c, tooLow, {a: 50}), null, {exclude: all});
    assert.equal(r.status, 'unsatisfiable', 'nothing fits: excluding changes nothing about that');
    assert.ok(r.violations.length > 0);
    assert.equal(r.candidate === null, !extra.fallback);
  }
});

test('a cell narrower than the measuring step is measured at whole pixels', () => {
  const c = C([['a', true]], {stack: ['a']}, {fallback: {arrangement: 'x'}}), e = env(7, 400);
  assert.equal(P.quantum, 8);
  assert.deepEqual(requests(c, P, e).map(r => r.width), [7]);
  const r = solve(c, P, e, measure(c, e, {a: 50}));
  assert.equal(r.status, 'satisfiable');
  assert.equal(r.geometry.items.a.cell.w, 7);
  assert.deepEqual([263, 256, 7.9, 0.4].map(w => measureWidth(w, 8)), [256, 256, 7, 0]);
});

test('a result with a candidate always has a geometry: a section without width shows nothing', () => {
  const c = C([['a', true]], {stack: ['a']}, {fallback: {arrangement: 'x'}});
  for (const e of [env(0, 400), env(60, 400, {'-': {top: 0, right: 40, bottom: 0, left: 40}})]) {
    assert.deepEqual(requests(c, P, e), []);
    const r = solve(c, P, e, {});
    assert.deepEqual([r.status, r.candidate, r.geometry], ['unsatisfiable', null, null]);
    assert.equal(r.violations[0].rule, 'inline');
  }
});

test('numbers in a contract have to be finite numbers inside the limits', () => {
  const variant = option => [{id: 'd', target: 'a', attribute: 'data-cw-d', options: [{id: 'x', ...option}]}];
  const cases = [
    [C([['a', true]], {stack: ['a']}, {variants: variant({minInline: '300px'})}), /minInline/],
    [C([['a', true]], {stack: ['a']}, {variants: variant({minInline: NaN})}), /minInline/],
    [C([['a', true]], {stack: ['a']}, {variants: variant({scale: 1e-9})}), /scale/],
    [C([['a', true]], {stack: ['a']}, {spacing: {row: 1e308}}), /spacing: row/],
    [C([['a', true]], {stack: ['a']}, {spacing: {column: Infinity}}), /spacing: column/],
    [Object.assign(C([['a', true]], {stack: ['a']}), {components: [{id: 'a', priority: 1e-320, mandatory: true}]}), /priority/],
    [Object.assign(C([['a', true]], {stack: ['a']}), {components: [{id: 'a', priority: Infinity, mandatory: true}]}), /priority/],
    [Object.assign(C([['a', true]], {stack: ['a']}), {components: [{id: 'a', priority: 1, mandatory: true, gapBefore: '12'}]}), /gapBefore/],
    [Object.assign(C([['a', true]], {stack: ['a']}), {components: [{id: 'a', priority: 1, mandatory: true, measure: {min: '10', ideal: ['20', '30'], max: '40'}}]}), /measure/],
  ];
  for (const [contract, pattern] of cases) assert.match(errorsOf(contract), pattern);
  for (const change of [{quantum: 1.1}, {quantum: 0}, {quantum: 4096}, {switchPenalty: NaN}, {weights: {...P.weights, fit: Infinity}}]) {
    assert.equal(validateProfile({...P, ...change}).ok, false, JSON.stringify(change));
  }
});

test('ids cannot contain the characters that separate the parts of a key', () => {
  const twoParts = id => C([[id, false], ['b', false]], {stack: [id, 'b']});
  for (const id of ['a|b', 'a;b', 'a=b', 'a b', '']) assert.match(errorsOf(twoParts(id)), /id of letters/, JSON.stringify(id));
  const option = C([['a', false]], {stack: ['a']}, {variants: [{id: 'd', target: 'section', attribute: 'data-cw-d', options: [{id: 'x|y'}]}]});
  assert.match(errorsOf(option), /option without an id/);
  const twice = C([['a', false], ['b', false]], {row: ['a', 'b'], splits: ['1:1', '1:1']});
  assert.match(errorsOf(twice), /names a split twice/);
});

test('a contract too deep or too large is rejected, not run', () => {
  for (const depth of [2500, 20000]) {
    let tree = 'a'; for (let i = 0; i < depth; i++) tree = {stack: [tree]};
    assert.match(errorsOf(C([['a', false]], tree)), /nested deeper/);
  }
  const loop = {stack: []}; loop.stack.push(loop);
  assert.match(errorsOf(C([['a', false]], loop)), /nested deeper/);
  assert.match(errorsOf(C([['a', false]], {stack: Array(50000).fill('a')})), /more than \d+ nodes/);
  const options = n => Array.from({length: n}, (_, i) => ({id: `o${i}`}));
  const variants = Array.from({length: 5}, (_, i) => ({id: `d${i}`, target: 'section', attribute: `data-cw-d${i}`, options: options(6)}));
  const many = C([['a', false], ['b', false]], {row: ['a', 'b'], splits: ['1:1']}, {variants});
  assert.match(errorsOf(many), new RegExp(`7776 candidates.*at most ${LIMITS.candidates}`));
  const tooMany = Array.from({length: LIMITS.components + 1}, (_, i) => [`c${i}`, false]);
  assert.match(errorsOf(C(tooMany, {stack: tooMany.map(([id]) => id)})), /at most 32 components/);
});

test('a need wider than its cell breaks the inline rule', () => {
  const c = C([['a', false]], {stack: ['a']}), e = env(200, 400);
  const r = solve(c, P, e, {[requests(c, P, e)[0].key]: {w: 260, h: 40}});
  assert.equal(r.status, 'unsatisfiable');
  assert.deepEqual(r.violations, [{rule: 'inline', component: 'a', by: 60}]);
});

test('a need that is not a number counts as not measured', () => {
  const c = C([['a', false]], {stack: ['a']}), e = env(200, 400), key = requests(c, P, e)[0].key;
  for (const need of [{w: 200, h: NaN}, {w: 200, h: Infinity}, {w: '200', h: 40}, {w: 200, h: -1}]) {
    assert.deepEqual(solve(c, P, e, {[key]: need}).violations, [{rule: 'unmeasured', by: 0}]);
  }
});

// ---- Part 2: random contracts --------------------------------------------------------------------------------

function rng(seed) {
  let a = seed >>> 0;
  const next = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  return {next, int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)), pick: list => list[Math.floor(next() * list.length)], chance: p => next() < p};
}
const SPLITS = allSplits();
const SPLIT = new Map(SPLITS.map(s => [s.id, s]));
const freeze = value => { if (value && typeof value === 'object' && !Object.isFrozen(value)) { Object.values(value).forEach(freeze); Object.freeze(value); } return value; };

function randomTree(R, ids, rows) {
  if (ids.length === 1) return R.chance(0.1) ? {stack: [ids[0]]} : ids[0];
  const cut = R.int(1, ids.length - 1);
  if (R.chance(0.5)) {
    const node = {row: [randomTree(R, ids.slice(0, cut), rows), randomTree(R, ids.slice(cut), rows)]};
    if (R.chance(0.4)) node.align = R.pick(['start', 'center', 'end']);
    rows.push(node);
    return node;
  }
  const parts = [ids.slice(0, cut), ids.slice(cut)];
  if (parts[1].length > 1 && R.chance(0.5)) { const again = R.int(1, parts[1].length - 1); parts.push(parts[1].slice(again)); parts[1] = parts[1].slice(0, again); }
  return {stack: parts.map(p => randomTree(R, p, rows))};
}

function randomCase(seed) {
  const R = rng(seed), n = R.int(1, 6), components = [];
  for (let i = 0; i < n; i++) {
    const c = {id: `c${i}`, priority: R.pick([1, 2, 3, 0.5]), mandatory: R.chance(0.5)};
    if (R.chance(0.15)) c.orderFree = true;
    if (R.chance(0.2)) c.gapBefore = R.pick([0, 4, 30, 0.2]);
    if (R.chance(0.2)) c.minInline = R.pick([0, 50, 150, 400]);
    if (R.chance(0.2)) c.measure = {min: 20, ideal: [45, 75], max: 95};
    components.push(c);
  }
  const ordered = components.filter(c => !c.orderFree).map(c => c.id), variants = [];
  for (let d = 0, count = R.int(0, 2); d < count; d++) {
    const target = R.chance(0.6) ? 'section' : R.pick(components).id, options = [];
    for (let o = 0, k = R.int(1, 3); o < k; o++) {
      const option = {id: `o${o}`};
      if (R.chance(0.6)) option.cost = R.pick([0, 0.3, 1]);
      if (R.chance(0.5)) option.scale = R.pick([1, 0.5, 0.01]);
      if (target !== 'section' && R.chance(0.3)) option.minInline = R.pick([0, 100, 300]);
      options.push(option);
    }
    variants.push({id: `d${d}`, target, attribute: `data-cw-d${d}`, options});
  }
  const arrangements = [];
  for (let a = 0, count = R.int(1, 3); a < count; a++) {
    const ids = [...ordered];
    for (const c of components) if (c.orderFree) ids.splice(R.int(0, ids.length), 0, c.id);
    const rows = [], tree = randomTree(R, ids, rows);
    for (const row of rows) { const chosen = new Set(); for (let k = R.int(1, rows.length > 1 ? 2 : 3); chosen.size < k;) chosen.add(R.pick(SPLITS).id); row.splits = [...chosen]; }
    const arrangement = {id: `a${a}`, tree};
    if (R.chance(0.3)) arrangement.cost = R.pick([0, 0.5, 1]);
    if (variants.length && R.chance(0.3)) { const dim = R.pick(variants); arrangement.with = {[dim.id]: [R.pick(dim.options).id]}; }
    arrangements.push(arrangement);
  }
  const contract = {schema: 'cw/contract@1', id: `random-${seed}`, components, readingOrder: ordered, variants, arrangements};
  if (R.chance(0.7)) contract.spacing = {row: R.pick([0, 0.2, 16, 40]), column: R.pick([0, 0.2, 24, 80])};
  const mandatory = components.filter(c => c.mandatory).map(c => c.id);
  if (mandatory.length && R.chance(0.6)) contract.relaxations = Array.from({length: R.int(1, 2)}, (_, i) => ({id: `r${i}`, release: [R.pick(mandatory)]}));
  if (R.chance(0.7)) {
    const a = R.pick(arrangements), allowed = Object.fromEntries(variants.map(dim => [dim.id, a.with?.[dim.id] ?? dim.options.map(o => o.id)]));
    contract.fallback = {arrangement: a.id};
    if (variants.length && R.chance(0.5)) { const dim = R.pick(variants); contract.fallback.options = {[dim.id]: R.pick(allowed[dim.id])}; }
  }
  const profile = {...P, quantum: R.pick([1, 4, 8, 16])};

  const frames = {}, mins = {}, ch = {};
  for (const a of arrangements) for (const state of statesOf(contract, a)) {
    if (!frames[state.section]) { const f = R.pick([0, 10, 40]); frames[state.section] = {top: f, right: R.pick([0, f, 20]), bottom: f, left: R.pick([0, f, 20])}; }
    for (const c of components) { const key = partKey(state, c.id); if (!(key in mins)) { mins[key] = R.pick([0, 40, 120, 250]); ch[key] = R.pick([7, 9, 30]); } }
  }
  const environment = {box: {w: R.pick([R.int(0, 1800), R.int(200, 1400), 320, 768, 1280]), h: R.pick([R.int(0, 1400), 300, 600, 900])}, frames, mins, ch};
  // a text model per component: taller when narrower; some parts have no height, a width of their own, or a marked region
  const text = Object.fromEntries(components.map(c => [c.id, {chars: R.chance(0.1) ? 0 : R.int(1, 300), cw: R.pick([7, 9, 14]), line: R.pick([20, 24, 0.2, 31]),
    maxW: R.chance(0.3) ? R.int(80, 600) : Infinity, overflowBelow: R.chance(0.15) ? R.int(50, 300) : 0,
    must: R.chance(0.2) ? {x: R.pick([0, 4, -6]), y: R.pick([0, 3, -2]), w: 30, h: 10} : null}]));
  const needs = {};
  for (const r of requests(contract, profile, environment)) {
    const t = text[r.component], need = {w: Math.min(r.width, t.maxW), h: Math.round(Math.ceil(t.chars * t.cw / r.width) * t.line * (r.section === '-' ? 1 : 0.9) * 100) / 100};
    if (r.width < t.overflowBelow) { need.overflow = true; need.overflowBy = 5; }
    if (t.must) need.must = {...t.must};
    needs[r.key] = need;
  }
  return {R, contract, profile, environment, needs};
}

/** The rules applied to one candidate by a layout written separately from the solver. @returns {{rule: string, component?: string}[]|null} null: no layout */
function referenceViolations(contract, profile, environment, needs, candidate) {
  const byId = new Map(contract.components.map(c => [c.id, c])), state = candidate.state, frame = environment.frames[state.section];
  const minOf = id => Math.max(1, environment.mins?.[partKey(state, id)] ?? 0, byId.get(id).minInline ?? 0,
    ...(contract.variants ?? []).filter(d => d.target === id).map(d => d.options.find(o => o.id === state.options[d.id])?.minInline ?? 0));
  const placed = {}, found = []; let row = 0, layout = true;
  const place = (node, x, y, w) => {
    if (typeof node === 'string') {
      if (w < 1) { layout = false; found.push({rule: 'inline', component: node}); return 0; }
      if (w < minOf(node) - EPS) found.push({rule: 'inline', component: node});
      const measured = measureWidth(w, profile.quantum), need = needs[needKey(state, node, measured)];
      if (!need) { found.push({rule: 'unmeasured'}); layout = false; return 0; }
      if (need.overflow || need.w > w + EPS) found.push({rule: 'inline', component: node});
      const used = need.w < measured - EPS ? need.w : w;
      placed[node] = {cell: {x, y, w, h: need.h}, box: {x, y, w: used, h: need.h}, must: need.must ? {x: x + need.must.x, y: y + need.must.y, w: need.must.w, h: need.must.h} : {x, y, w: used, h: need.h}};
      return need.h;
    }
    if (node.stack) {
      let at = y;
      node.stack.forEach((child, i) => {
        if (i) { const own = byId.get(leaves(child)[0]).gapBefore; at += own != null ? own * state.scale : state.gap.row; }
        at += place(child, x, at, w);
      });
      return at - y;
    }
    const split = SPLIT.get(candidate.splits[row++]), free = Math.max(0, w - state.gap.column), first = free * split.first / (split.first + split.second);
    const heights = [place(node.row[0], x, y, first), place(node.row[1], x + first + state.gap.column, y, free - first)], h = Math.max(...heights);
    node.row.forEach((child, i) => {
      const down = node.align === 'end' ? h - heights[i] : node.align === 'center' ? (h - heights[i]) / 2 : 0;
      for (const id of leaves(child)) if (placed[id]) for (const rect of Object.values(placed[id])) rect.y += down;
    });
    return h;
  };
  place(candidate.tree, frame.left, frame.top, Math.max(0, environment.box.w - frame.left - frame.right));
  if (!layout) return null;
  for (const [id, p] of Object.entries(placed)) if (byId.get(id).mandatory && outside(p.must, environment.box) > EPS) found.push({rule: 'visible', component: id});
  const shown = Object.fromEntries(Object.entries(placed).filter(([, p]) => p.box.w > 0 && p.box.h > 0).map(([id, p]) => [id, p.box]));
  if (inversions(contract.readingOrder, readingOrder(shown)).length) found.push({rule: 'order'});
  return found;
}

function expected(contract, profile, environment, needs) {
  const laid = candidates(contract, profile).map(c => ({key: c.key, violations: referenceViolations(contract, profile, environment, needs, c)})).filter(c => c.violations);
  let released = new Set(), relaxed = [];
  const steps = [{released, relaxed}];
  for (const r of contract.relaxations ?? []) { released = new Set([...released, ...r.release]); relaxed = [...relaxed, r.id]; steps.push({released, relaxed}); }
  for (const [i, step] of steps.entries()) {
    const feasible = laid.filter(c => c.violations.every(v => v.rule === 'visible' && step.released.has(v.component))).map(c => c.key);
    if (feasible.length) return {status: i ? 'satisfiable-under-alternative-contract' : 'satisfiable', relaxed: step.relaxed, feasible};
  }
  return {status: 'unsatisfiable', relaxed: [], feasible: []};
}

function checkResult(result, {contract, environment}, label) {
  const byId = new Map(contract.components.map(c => [c.id, c])), box = environment.box, near = 0.02;
  assert.equal(result.candidate === null, result.geometry === null, `${label}: a candidate has a geometry and the other way round`);
  if (result.status === 'unsatisfiable') assert.ok(result.violations.length > 0, `${label}: unsatisfiable without a named violation`);
  if (result.status === 'satisfiable') assert.deepEqual(result.violations, [], `${label}: satisfiable with violations`);
  if (!result.candidate) return;
  const g = result.geometry, frame = g.frame, released = new Set((contract.relaxations ?? []).filter(r => result.relaxed.includes(r.id)).flatMap(r => r.release));
  const walk = value => { if (typeof value === 'number') assert.ok(Number.isFinite(value), `${label}: a number that is not finite`); else if (value && typeof value === 'object') Object.values(value).forEach(walk); };
  walk(g); walk(result.goals); walk(result.score);
  assert.deepEqual(Object.keys(g.items).sort(), contract.components.map(c => c.id).sort(), `${label}: every component is placed`);
  const items = Object.entries(g.items), feasible = result.status !== 'unsatisfiable';
  const sum = (tracks, [a, b]) => tracks.slice(a - 1, b - 1).reduce((s, v) => s + v, 0);
  for (const [id, item] of items) {
    assert.ok(item.cell.x >= frame.left - near && item.cell.y >= frame.top - near && item.cell.x + item.cell.w <= box.w - frame.right + near, `${label}: ${id} outside the content box`);
    for (const [axis, length, tracks] of [['column', item.cell.w, g.grid.columns], ['row', item.cell.h, g.grid.rows]]) {
      const [a, b] = g.grid.place[id][axis];
      assert.ok(Number.isInteger(a) && Number.isInteger(b) && a >= 1 && b > a && b <= tracks.length + 1, `${label}: ${id} ${axis} ${a}/${b} of ${tracks.length} tracks`);
      if (length > 0) assert.ok(Math.abs(sum(tracks, [a, b]) - length) <= near + 0.011 * (b - a), `${label}: ${id} ${axis} tracks ${sum(tracks, [a, b])} for a cell of ${length}`);
    }
    if (!feasible) continue;
    if (byId.get(id).mandatory && !released.has(id)) assert.ok(outside(item.must, box) <= EPS + near, `${label}: ${id} must be visible, sticks out by ${outside(item.must, box)}`);
    assert.ok(item.cell.w >= 1 - near, `${label}: ${id} has a cell without width`);
  }
  const shrunk = r => ({x: r.x + near, y: r.y + near, w: r.w - 2 * near, h: r.h - 2 * near});
  for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
    assert.equal(overlapArea(shrunk(items[i][1].cell), shrunk(items[j][1].cell)), 0, `${label}: ${items[i][0]} and ${items[j][0]} overlap`);
  }
  if (feasible) {
    const shown = Object.fromEntries(items.filter(([, i]) => i.box.w > 0 && i.box.h > 0).map(([id, i]) => [id, i.box]));
    assert.deepEqual(inversions(contract.readingOrder, readingOrder(shown)), [], `${label}: read against the declared order`);
    for (const v of result.violations) assert.ok(v.rule === 'visible' && released.has(v.component), `${label}: a violation no relaxation released`);
  }
}

test('random contracts: every result keeps the rules, and the status is the one a second layout finds', () => {
  const seen = {};
  for (let seed = 1; seed <= 3000; seed++) {
    const kase = randomCase(seed), {contract, profile, environment} = kase, label = `seed ${seed}`;
    assert.deepEqual(validateContract(contract), {ok: true, errors: []}, label);
    freeze(contract); freeze(profile); freeze(environment); freeze(kase.needs);
    const missed = [], needs = new Proxy(kase.needs, {get: (target, key) => { if (typeof key === 'string' && !(key in target)) missed.push(key); return target[key]; }});
    const result = solve(contract, profile, environment, needs);
    assert.deepEqual(missed, [], `${label}: the solver looked up a need that was never requested`);
    assert.deepEqual(solve(contract, profile, environment, kase.needs), result, `${label}: the same input gives the same result`);
    checkResult(result, kase, label);
    const want = expected(contract, profile, environment, kase.needs);
    assert.equal(result.status, want.status, `${label}: status`);
    assert.deepEqual(result.relaxed, want.relaxed, `${label}: relaxations`);
    if (want.feasible.length) {
      assert.ok(want.feasible.includes(result.candidate.key), `${label}: the chosen candidate breaks a rule in the second layout`);
      assert.equal(result.counts.feasible, want.feasible.length, `${label}: number of feasible candidates`);
    }
    // what is shown now, and candidates the page rejected
    const all = candidates(contract, profile), previous = result.candidate ? {key: result.candidate.key, arrangement: result.candidate.arrangement, state: result.candidate.state} : null;
    if (previous && result.status !== 'unsatisfiable') assert.equal(solve(contract, profile, environment, kase.needs, previous).candidate.key, previous.key, `${label}: what is shown stays`);
    const none = solve(contract, profile, environment, kase.needs, null, {exclude: new Set(all.map(c => c.key))});
    assert.equal(none.status, want.status === 'unsatisfiable' ? 'unsatisfiable' : 'exhausted', `${label}: all excluded`);
    checkResult(none, kase, `${label}, all excluded`);
    if (want.feasible.length > 1) {
      const next = solve(contract, profile, environment, kase.needs, null, {exclude: new Set([result.candidate.key])});
      assert.notEqual(next.candidate?.key, result.candidate.key, `${label}: an excluded candidate came back`);
      checkResult(next, kase, `${label}, one excluded`);
    }
    seen[result.status] = (seen[result.status] ?? 0) + 1;
  }
  // the generator has to reach every path, or the test above says little
  for (const status of ['satisfiable', 'satisfiable-under-alternative-contract', 'unsatisfiable']) assert.ok(seen[status] >= 50, `only ${seen[status] ?? 0} cases ended ${status}`);
});
