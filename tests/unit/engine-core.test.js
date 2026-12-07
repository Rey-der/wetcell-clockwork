// The engine core: contract check, candidates, hard rules before score, conflict paths, determinism.
// The content needs here come from a simple text model (characters per line), not from a browser.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validateContract, validateProfile, DEFAULT_PROFILE, candidates, cellWidths, requests, solve, partKey, statesOf,
  leaves, readingOrder, inversions, MAX_PROPORTIONS} from '../../src/core/index.js';

const clone = value => JSON.parse(JSON.stringify(value));
const freeze = value => { if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); } return value; };

const CONTRACT = freeze({
  schema: 'cw/contract@1', id: 'test-section',
  components: [
    {id: 'title', priority: 1, mandatory: true},
    {id: 'lead', priority: 2, mandatory: false, measure: {min: 20, ideal: [45, 75], max: 95}},
    {id: 'action', priority: 1, mandatory: true, gapBefore: 30},
    {id: 'facts', priority: 3, mandatory: false},
  ],
  readingOrder: ['title', 'lead', 'action', 'facts'],
  spacing: {row: 20, column: 40},
  variants: [{id: 'density', target: 'section', attribute: 'data-cw-density', options: [{id: 'full', cost: 0}, {id: 'tight', cost: 1, scale: 0.5}]}],
  arrangements: [
    {id: 'column', tree: {stack: ['title', 'lead', 'action', 'facts']}},
    {id: 'aside', tree: {row: [{stack: ['title', 'lead', 'action']}, 'facts'], splits: ['2:1', '3:2', '1:1']}},
    {id: 'beside', tree: {row: ['title', {stack: ['lead', 'action', 'facts']}], splits: ['1:1', '2:3', '1:2']}},
  ],
  fallback: {arrangement: 'column', options: {density: 'tight'}},
});

// characters, pixels per character, pixels per line, narrowest sensible width
const TEXT = {title: {chars: 18, ch: 30, line: 60, min: 200}, lead: {chars: 220, ch: 9, line: 27, min: 120},
  action: {chars: 20, ch: 9, line: 46, min: 190}, facts: {chars: 90, ch: 9, line: 24, min: 150}};
const FRAMES = {'density=full': {top: 60, right: 40, bottom: 40, left: 40}, 'density=tight': {top: 20, right: 20, bottom: 20, left: 20}};

function environment(w, h, contract = CONTRACT) {
  const mins = {}, ch = {};
  for (const section of Object.keys(FRAMES)) for (const c of contract.components) {
    const key = partKey({section, form: {}}, c.id);
    mins[key] = TEXT[c.id].min; ch[key] = TEXT[c.id].ch;
  }
  return {box: {w, h}, frames: FRAMES, mins, ch};
}
function measure(contract, profile, env) {
  const needs = {};
  for (const r of requests(contract, profile, env)) {
    const t = TEXT[r.component], scale = r.section === 'density=tight' ? 0.8 : 1;
    needs[r.key] = {w: r.width, h: Math.ceil(t.chars * t.ch / r.width) * t.line * scale};
  }
  return needs;
}
function run(w, h, {contract = CONTRACT, profile = DEFAULT_PROFILE, previous = null, options} = {}) {
  const env = environment(w, h, contract);
  return solve(contract, profile, env, measure(contract, profile, env), previous, options);
}

test('the test contract and the default profile are valid', () => {
  assert.deepEqual(validateContract(CONTRACT), {ok: true, errors: []});
  assert.deepEqual(validateProfile(DEFAULT_PROFILE), {ok: true, errors: []});
});

test('a contract is rejected for each kind of mistake, with the mistake named', () => {
  const cases = [
    [c => { c.schema = 'cw/contract@2'; }, /schema/],
    [c => { c.components[1].id = 'title'; }, /used twice/],
    [c => { delete c.components[0].mandatory; }, /mandatory/],
    [c => { c.readingOrder = ['title', 'lead', 'action']; }, /facts is missing/],
    [c => { c.arrangements[0].tree = {stack: ['title', 'action', 'lead', 'facts']}; }, /shows lead before action|shows action before lead/],
    [c => { c.arrangements[0].tree = {stack: ['title', 'lead', 'action']}; }, /places facts 0 times/],
    [c => { c.arrangements[0].tree = {stack: ['title', 'title', 'lead', 'action', 'facts']}; }, /places title 2 times/],
    [c => { c.arrangements[1].tree = {row: ['title', 'lead', {stack: ['action', 'facts']}]}; }, /row of 3/],
    [c => { c.arrangements[1].tree.splits = ['7:4']; }, /not a consonant ratio/],
    [c => { c.arrangements[1].tree = {row: ['title', {row: ['lead', {row: ['action', 'facts']}]}]}; }, new RegExp(`at most ${MAX_PROPORTIONS}`)],
    [c => { c.variants[0].attribute = 'class'; }, /data-cw-/],
    [c => { c.variants[0].options[1].cost = 2; }, /cost/],
    [c => { c.arrangements[0].with = {density: ['huge']}; }, /options it does not have/],
    [c => { c.relaxations = [{id: 'r', release: ['lead']}]; }, /not a mandatory component/],
    [c => { c.fallback = {arrangement: 'none'}; }, /not an arrangement/],
    [c => { c.components[1].measure = {min: 50, ideal: [45, 75], max: 95}; }, /measure/],
    [c => { c.arrangements[2].cost = 1.5; }, /cost must lie/],
  ];
  for (const [damage, expected] of cases) {
    const c = clone(CONTRACT); damage(c);
    const r = validateContract(c);
    assert.equal(r.ok, false, String(expected));
    assert.ok(r.errors.some(e => expected.test(e)), `${expected}: ${r.errors.join(' | ')}`);
  }
});

test('the reading order of every arrangement is the declared one, decided from the tree alone', () => {
  for (const a of CONTRACT.arrangements) assert.deepEqual(leaves(a.tree), CONTRACT.readingOrder, a.id);
});

test('candidates come in a fixed order and every one has its own key', () => {
  const list = candidates(CONTRACT, DEFAULT_PROFILE);
  assert.equal(list.length, 2 * (1 + 3 + 3));
  assert.deepEqual(list.map(c => c.index), list.map((_, i) => i));
  assert.equal(new Set(list.map(c => c.key)).size, list.length);
  assert.equal(list[0].key, 'column|density=full|-');
  assert.deepEqual(candidates(CONTRACT, DEFAULT_PROFILE).map(c => c.key), list.map(c => c.key));
  assert.deepEqual(statesOf(CONTRACT, CONTRACT.arrangements[0]).map(s => [s.key, s.gap.row, s.gap.column, s.cost]), [['density=full', 20, 40, 0], ['density=tight', 10, 20, 1]]);
});

test('a row divides its width in the chosen consonant ratio, after the gap', () => {
  const c = candidates(CONTRACT, DEFAULT_PROFILE).find(c => c.key === 'aside|density=full|2:1');
  const widths = cellWidths(c, 940);
  assert.equal(widths.get('title'), 600); assert.equal(widths.get('facts'), 300);
  assert.equal(widths.get('lead'), 600); assert.equal(widths.get('action'), 600);
});

test('measurements are asked at widths rounded down to the quantum, once each, and never for a cell that is too narrow', () => {
  const env = environment(700, 600), list = requests(CONTRACT, DEFAULT_PROFILE, env);
  assert.equal(new Set(list.map(r => r.key)).size, list.length);
  assert.ok(list.every(r => r.width % DEFAULT_PROFILE.quantum === 0 && r.width > 0));
  const narrow = requests(CONTRACT, DEFAULT_PROFILE, environment(360, 600));
  assert.deepEqual([...new Set(narrow.map(r => r.width))].sort((a, b) => a - b), [280, 320], 'only the two single columns: every row would squeeze a part below its minimum');
  const tiny = requests(CONTRACT, DEFAULT_PROFILE, environment(180, 600));
  assert.deepEqual([...new Set(tiny.map(r => `${r.section}:${r.width}`))], ['density=tight:136'], 'the fallback is measured even where it breaks a rule');
});

test('the same input gives the same result, and the input is not changed', () => {
  const env = freeze(environment(1280, 420)), needs = freeze(measure(CONTRACT, DEFAULT_PROFILE, env));
  const a = solve(CONTRACT, DEFAULT_PROFILE, env, needs), b = solve(CONTRACT, DEFAULT_PROFILE, env, needs);
  assert.deepEqual(a, b);
  assert.equal(a.status, 'satisfiable');
});

test('a tall and narrow box gets the single column, a wide and flat box gets parts side by side', () => {
  const narrow = run(380, 1400), flat = run(1280, 420);
  assert.equal(narrow.candidate.arrangement, 'column');
  assert.notEqual(flat.candidate.arrangement, 'column');
  for (const r of [narrow, flat]) {
    assert.equal(r.status, 'satisfiable'); assert.deepEqual(r.violations, []);
    const rects = Object.fromEntries(Object.entries(r.geometry.items).map(([id, item]) => [id, item.cell]));
    assert.deepEqual(inversions(CONTRACT.readingOrder, readingOrder(rects)), [], 'the geometry reads in the declared order');
  }
});

test('feasibility comes before score: a candidate that hides a mandatory part loses to one that scores lower', () => {
  const profile = {...DEFAULT_PROFILE, weights: {visible: 0, fit: 0, measure: 0, wrap: 0, balance: 0, fill: 0, comfort: 10}};
  const roomy = run(700, 2000, {profile}), flat = run(700, 250, {profile});
  assert.equal(roomy.candidate.options.density, 'full', 'with room, the profile takes the full form');
  assert.equal(flat.status, 'satisfiable');
  assert.equal(flat.candidate.options.density, 'tight', 'without room only the tight form shows the action');
  assert.ok(flat.score < roomy.score);
  for (const id of ['title', 'action']) {
    const must = flat.geometry.items[id].must;
    assert.ok(must.y + must.h <= 250 + 0.5, `${id} ends at ${must.y + must.h}`);
  }
});

test('a cell below the minimum of its part is never chosen, and a part that overflows its cell is rejected', () => {
  const r = run(520, 2000);
  for (const [id, item] of Object.entries(r.geometry.items)) assert.ok(item.cell.w >= TEXT[id].min, `${id}: ${item.cell.w}`);
  const env = environment(1280, 2000), needs = measure(CONTRACT, DEFAULT_PROFILE, env);
  const first = solve(CONTRACT, DEFAULT_PROFILE, env, needs);
  const spoiled = Object.fromEntries(Object.entries(needs).map(([key, need]) => [key, key.includes('|facts|') && need.w === first.geometry.items.facts.cell.w - first.geometry.items.facts.cell.w % 8 ? {...need, overflow: true, overflowBy: 12} : need]));
  const second = solve(CONTRACT, DEFAULT_PROFILE, env, spoiled);
  assert.notEqual(second.candidate.key, first.candidate.key);
});

test('when nothing is feasible, the permitted relaxations are tried in order and the result says which were used', () => {
  const contract = {...clone(CONTRACT), relaxations: [{id: 'action-may-scroll', release: ['action']}, {id: 'title-may-scroll', release: ['title']}]};
  assert.ok(validateContract(contract).ok);
  const strict = run(360, 250), relaxed = run(360, 250, {contract}), far = run(360, 60, {contract});
  assert.equal(strict.status, 'unsatisfiable');
  assert.equal(relaxed.status, 'satisfiable-under-alternative-contract');
  assert.deepEqual(relaxed.relaxed, ['action-may-scroll']);
  assert.deepEqual(relaxed.violations.map(v => [v.rule, v.component]), [['visible', 'action']]);
  assert.deepEqual(far.relaxed, ['action-may-scroll', 'title-may-scroll']);
});

test('unsatisfiable: the declared fallback is returned and its violations are named; without a fallback there is no candidate', () => {
  const r = run(360, 250);
  assert.equal(r.status, 'unsatisfiable');
  assert.equal(r.candidate.arrangement, 'column'); assert.equal(r.candidate.options.density, 'tight');
  assert.ok(r.violations.some(v => v.rule === 'visible' && v.component === 'action' && v.by > 0));
  assert.equal(r.counts.feasible, 0);
  const squeezed = run(180, 5000);
  assert.equal(squeezed.status, 'unsatisfiable');
  assert.ok(squeezed.violations.some(v => v.rule === 'inline'), 'too narrow for any arrangement: the inline rule is named');
  const bare = clone(CONTRACT); delete bare.fallback;
  const none = run(360, 250, {contract: bare});
  assert.equal(none.status, 'unsatisfiable'); assert.equal(none.candidate, null);
  assert.ok(none.violations.length > 0);
});

test('the arrangement that is shown keeps a small advantage, and a candidate that failed on the page is left out', () => {
  const free = run(1280, 420);
  const other = candidates(CONTRACT, DEFAULT_PROFILE).find(c => c.arrangement === free.candidate.arrangement && c.state.key === free.candidate.state && c.key !== free.candidate.key);
  const sticky = {...DEFAULT_PROFILE, switchPenalty: 0.5};
  const kept = run(1280, 420, {profile: sticky, previous: {key: other.key, arrangement: other.arrangement, state: other.state.key}});
  assert.equal(kept.candidate.key, other.key, 'a large enough advantage keeps the previous candidate');
  const without = run(1280, 420, {options: {exclude: new Set([free.candidate.key])}});
  assert.notEqual(without.candidate.key, free.candidate.key);
  assert.equal(without.status, 'satisfiable');
});

test('a held candidate stays while it is feasible, whatever its score, and the result says so', () => {
  const free = run(1280, 420);
  assert.ok(!('held' in free), 'nobody asked to hold: the result is as before');
  const lower = free.ranking.find(r => r.score < free.ranking[0].score);
  assert.ok(lower, 'the case needs a feasible candidate that scores lower than the best');
  const second = lower.key;
  const kept = run(1280, 420, {options: {hold: second}});
  assert.equal(kept.candidate.key, second);
  assert.equal(kept.held, true);
  assert.equal(kept.status, 'satisfiable');
  assert.ok(kept.score < free.score, 'the held candidate scores lower than the best one and stays');
  assert.deepEqual(kept.ranking, free.ranking, 'the ranking still says what the best would have been');
  assert.deepEqual(run(1280, 420, {options: {hold: free.candidate.key}}).candidate, free.candidate);
  const failed = run(1280, 420, {options: {hold: second, exclude: new Set([second])}});
  assert.deepEqual([failed.candidate.key, failed.held], [free.candidate.key, false], 'a candidate the page contradicted is not held');
  const unknown = run(1280, 420, {options: {hold: 'no such key'}});
  assert.deepEqual([unknown.candidate.key, unknown.held], [free.candidate.key, false]);
});

test('a held candidate that breaks a rule gives way, also when a relaxation would let it pass and others need none', () => {
  const profile = {...DEFAULT_PROFILE, weights: {visible: 0, fit: 0, measure: 0, wrap: 0, balance: 0, fill: 0, comfort: 10}};
  const roomy = run(700, 2000, {profile}), flat = run(700, 250, {profile});
  assert.equal(roomy.candidate.options.density, 'full');
  const held = run(700, 250, {profile, options: {hold: roomy.candidate.key}});
  assert.deepEqual([held.candidate.key, held.held], [flat.candidate.key, false], 'the full form hides the action here: it does not stay');
  const contract = {...clone(CONTRACT), relaxations: [{id: 'action-may-scroll', release: ['action']}]};
  const lenient = run(700, 250, {profile, contract, options: {hold: roomy.candidate.key}});
  assert.deepEqual([lenient.status, lenient.candidate.key, lenient.held], ['satisfiable', flat.candidate.key, false], 'others keep every rule: the relaxation is not used to hold');
  // where every candidate needs the relaxation, the held one may stay
  const relaxed = run(360, 250, {contract});
  assert.equal(relaxed.status, 'satisfiable-under-alternative-contract');
  assert.ok(relaxed.ranking.length > 1, 'the case needs a second candidate under the relaxation');
  const hides = r => r.violations.map(v => `${v.rule}|${v.component}`).sort();
  const peer = relaxed.ranking.slice(1).map(r => r.key).find(key => { const r = run(360, 250, {contract, options: {hold: key}}); return r.held; });
  assert.ok(peer, 'the case needs a second candidate that breaks no more than the best');
  const stays = run(360, 250, {contract, options: {hold: peer}});
  assert.deepEqual([stays.status, stays.candidate.key, stays.held], ['satisfiable-under-alternative-contract', peer, true]);
  assert.ok(hides(stays).every(v => hides(relaxed).includes(v)), 'what stays hides nothing that the best one shows');
});

// Second check of the first version (7 Dec 2026): relaxations add up, so in a later step one candidate can hide
// more of the released parts than another. A held candidate must not stay at that price.
test('a held candidate does not stay when it hides a released part that the best candidate shows', () => {
  const contract = {...clone(CONTRACT), relaxations: [{id: 'title-may-scroll', release: ['title']}, {id: 'action-may-scroll', release: ['action']}]};
  assert.ok(validateContract(contract).ok);
  const hides = r => r.violations.map(v => `${v.rule}|${v.component}`).sort();
  let found = 0;
  for (const h of [180, 190, 200]) {
    const env = environment(520, h, contract), needs = measure(contract, DEFAULT_PROFILE, env);
    const best = solve(contract, DEFAULT_PROFILE, env, needs);
    assert.equal(best.status, 'satisfiable-under-alternative-contract');
    for (const candidate of candidates(contract, DEFAULT_PROFILE)) {
      const r = solve(contract, DEFAULT_PROFILE, env, needs, null, {hold: candidate.key});
      assert.equal(r.held, r.candidate.key === candidate.key, 'held says whether the candidate that was to stay is returned');
      if (r.held) assert.ok(hides(r).every(v => hides(best).includes(v)), `${candidate.key} at ${h}: stays although it hides ${hides(r)} and the best hides ${hides(best)}`);
      else { assert.equal(r.candidate.key, best.candidate.key); found++; }
    }
  }
  assert.ok(found > 0, 'the case needs candidates that had to give way');
  const worse = solve(contract, DEFAULT_PROFILE, environment(520, 190, contract), measure(contract, DEFAULT_PROFILE, environment(520, 190, contract)), null, {hold: 'beside|density=full|1:1'});
  assert.equal(worse.held, false, 'the case of the second check: beside hides title and action, the best one only the action');
});

test('every result that was asked to hold says whether it did, also without a feasible candidate', () => {
  const fallback = run(360, 250);
  assert.equal(fallback.status, 'unsatisfiable');
  assert.deepEqual([run(360, 250, {options: {hold: fallback.candidate.key}}).held, run(360, 250, {options: {hold: 'another key'}}).held], [true, false]);
  const bare = clone(CONTRACT); delete bare.fallback;
  assert.deepEqual([run(360, 250, {contract: bare, options: {hold: fallback.candidate.key}}).candidate, run(360, 250, {contract: bare, options: {hold: fallback.candidate.key}}).held], [null, false]);
  const all = new Set(candidates(CONTRACT, DEFAULT_PROFILE).map(c => c.key)), free = run(1280, 420);
  const exhausted = run(1280, 420, {options: {exclude: all, hold: free.candidate.key}});
  assert.deepEqual([exhausted.status, exhausted.held], ['exhausted', false]);
});

test('the grid of a result reproduces its cells: tracks add up, and every part spans exactly its cell', () => {
  for (const [w, h] of [[1280, 420], [700, 330], [380, 1400], [1920, 600]]) {
    const r = run(w, h), g = r.geometry.grid, frame = r.geometry.frame;
    const sum = (list, from, to) => list.slice(from - 1, to - 1).reduce((s, v) => s + v, 0);
    assert.ok(Math.abs(sum(g.columns, 1, g.columns.length + 1) - (w - frame.left - frame.right)) < 0.1);
    assert.ok(Math.abs(sum(g.rows, 1, g.rows.length + 1) - (r.geometry.height - frame.top - frame.bottom)) < 0.1);
    for (const [id, item] of Object.entries(r.geometry.items)) {
      const p = g.place[id];
      assert.ok(Math.abs(sum(g.columns, ...p.column) - item.cell.w) < 0.1, `${w}x${h} ${id} columns`);
      assert.ok(Math.abs(sum(g.rows, ...p.row) - item.cell.h) < 0.1, `${w}x${h} ${id} rows`);
      assert.ok(Math.abs(sum(g.columns, 1, p.column[0]) - (item.cell.x - frame.left)) < 0.1);
      assert.ok(Math.abs(sum(g.rows, 1, p.row[0]) - (item.cell.y - frame.top)) < 0.1);
    }
  }
});

test('goals are values in 0..1 and the score is their weighted mean', () => {
  const r = run(1280, 420), w = DEFAULT_PROFILE.weights;
  for (const [goal, value] of Object.entries(r.goals)) assert.ok(value >= 0 && value <= 1, `${goal}: ${value}`);
  const expected = Object.keys(w).reduce((s, g) => s + w[g] * r.goals[g], 0) / Object.values(w).reduce((s, v) => s + v, 0);
  assert.ok(Math.abs(r.score - expected) < 1e-4);
});

test('a profile is rejected for a negative weight, an unknown goal, an unknown ratio or no weight at all', () => {
  const p = change => validateProfile({...clone(DEFAULT_PROFILE), ...change});
  assert.equal(p({weights: {...DEFAULT_PROFILE.weights, fit: -1}}).ok, false);
  assert.equal(p({weights: {...DEFAULT_PROFILE.weights, beauty: 1}}).ok, false);
  assert.equal(p({ratios: ['7:4']}).ok, false);
  assert.equal(p({weights: {visible: 0, fit: 0, measure: 0, wrap: 0, balance: 0, fill: 0, comfort: 0}}).ok, false);
  assert.equal(p({lastLine: 0}).ok, false);
  assert.equal(p({ratios: ['1:1', '3:2']}).ok, true);
});

// ---- alternative reading orders ------------------------------------------------------------------------------

const ACTION_FIRST = ['title', 'action', 'lead', 'facts'];
const withAlternative = (change = () => {}) => {
  const c = clone(CONTRACT);
  c.alternativeOrders = [ACTION_FIRST];
  c.arrangements.push({id: 'action-first', cost: 0.6, tree: {stack: ACTION_FIRST}});
  change(c);
  return c;
};

test('a contract may permit further reading orders: each lists the same components once, none twice, at most eight', () => {
  assert.deepEqual(validateContract(withAlternative()), {ok: true, errors: []});
  const cases = [
    [c => { delete c.alternativeOrders; }, /action-first shows action before lead, against the reading order/],
    [c => { c.alternativeOrders = 'title action lead facts'; }, /must be a list of orders/],
    [c => { c.alternativeOrders = [['title', 'action', 'lead']]; }, /order 1 must list the components of readingOrder, each once/],
    [c => { c.alternativeOrders = [['title', 'action', 'lead', 'lead']]; }, /order 1 must list the components/],
    [c => { c.alternativeOrders = [['title', 'action', 'lead', 'extra']]; }, /order 1 must list the components/],
    [c => { c.alternativeOrders = ['title']; }, /order 1 must list the components/],
    [c => { c.alternativeOrders = [[, 'action', 'lead', 'facts']]; }, /order 1 must list the components/],   // a hole in the list
    [c => { c.alternativeOrders = [['title', 'action', 'lead', null]]; }, /order 1 must list the components/],
    [c => { c.readingOrder = 'title lead action facts'; }, /readingOrder: must be a list/],
    [c => { c.alternativeOrders = [ACTION_FIRST, [...CONTRACT.readingOrder]]; }, /order 2 is the reading order or is listed twice/],
    [c => { c.alternativeOrders = [ACTION_FIRST, ACTION_FIRST]; }, /order 2 is the reading order or is listed twice/],
    [c => { c.alternativeOrders = [ACTION_FIRST, ...Array(8).fill(['facts', 'action', 'lead', 'title'])]; }, /at most 8 orders/],
    // an arrangement follows one permitted order as a whole: this one contradicts both, the alternative least
    [c => { c.arrangements.at(-1).tree = {stack: ['title', 'action', 'facts', 'lead']}; }, /action-first shows facts before lead, against every permitted reading order/],
  ];
  for (const [damage, expected] of cases) {
    const c = withAlternative(damage), r = validateContract(c);
    assert.equal(r.ok, false, String(expected));
    assert.ok(r.errors.some(e => expected.test(e)), `${expected}: ${r.errors.join(' | ')}`);
  }
});

test('an arrangement in an alternative order is taken where the declared order cannot show what is mandatory, and the result says which order is read', () => {
  const contract = withAlternative();
  // 380 wide: every row would squeeze a part below its minimum. 300 high: with the lead before it, the action is cut off.
  assert.equal(run(380, 300).status, 'unsatisfiable', 'without the alternative nothing fits here');
  const small = run(380, 300, {contract});
  assert.equal(small.status, 'satisfiable');
  assert.equal(small.candidate.arrangement, 'action-first');
  assert.equal(small.geometry.orderIndex, 1, 'read in the first alternative order');
  const rects = Object.fromEntries(Object.entries(small.geometry.items).map(([id, item]) => [id, item.box]));
  assert.deepEqual(readingOrder(rects), ACTION_FIRST);
  assert.deepEqual(small.violations, []);
  // with room, the designed forms win: the alternative costs something and is not needed
  const roomy = run(380, 1400, {contract});
  assert.equal(roomy.candidate.arrangement, 'column');
  assert.equal(roomy.geometry.orderIndex, 0, 'read in the declared order');
});

test('a permitted order counts as a whole: a geometry that follows none is still refused, one that follows an alternative is accepted', () => {
  // a short part beside a stack sits level with the first part of the stack and is read before the second: a, c, b
  const make = alternativeOrders => ({schema: 'cw/contract@1', id: 't', components: ['a', 'b', 'c'].map(id => ({id, priority: 1, mandatory: false})),
    readingOrder: ['a', 'b', 'c'], arrangements: [{id: 'x', tree: {row: [{stack: ['a', 'b']}, 'c'], splits: ['1:1']}}], ...(alternativeOrders ? {alternativeOrders} : {})});
  const solveIt = contract => {
    const env = {box: {w: 1000, h: 2000}, frames: {'-': {top: 0, right: 0, bottom: 0, left: 0}}};
    const needs = Object.fromEntries(requests(contract, DEFAULT_PROFILE, env).map(r => [r.key, {w: r.width, h: {a: 100, b: 100, c: 50}[r.component]}]));
    return solve(contract, DEFAULT_PROFILE, env, needs);
  };
  const strict = solveIt(make());
  assert.equal(strict.status, 'unsatisfiable');
  assert.deepEqual(strict.violations.filter(v => v.rule === 'order').map(v => [v.component, v.before]), [['c', 'b']]);
  const other = solveIt(make([['c', 'a', 'b']]));
  assert.equal(validateContract(make([['c', 'a', 'b']])).ok, true);
  assert.equal(other.status, 'unsatisfiable', 'the alternative permits c first, not c between a and b');
  assert.equal(other.violations.filter(v => v.rule === 'order').length, 1);
  // shown as a fallback all the same, the result does not claim an order it does not follow
  const forced = solveIt({...make([['c', 'a', 'b']]), fallback: {arrangement: 'x'}});
  assert.equal(forced.status, 'unsatisfiable');
  assert.equal(forced.geometry.orderIndex, null);
  assert.equal(strict.geometry, null, 'without a fallback nothing is shown');
  const permitted = solveIt(make([['c', 'a', 'b'], ['a', 'c', 'b']]));
  assert.equal(permitted.status, 'satisfiable');
  assert.equal(permitted.geometry.orderIndex, 2, 'the second alternative is the one the geometry follows');
});

// ---- reserve forms -------------------------------------------------------------------------------------------

// A reserve that would win on score if it were an ordinary form: it costs nothing and shows more.
const withReserve = (change = () => {}) => {
  const c = clone(CONTRACT);
  c.alternativeOrders = [ACTION_FIRST];
  c.variants[0].options.push({id: 'tiny', cost: 0, scale: 0.25, reserve: true});
  c.arrangements.push({id: 'action-first', cost: 0, reserve: true, tree: {stack: ACTION_FIRST}});
  change(c);
  return c;
};
const RESERVE_FRAMES = {...FRAMES, 'density=tiny': {top: 6, right: 10, bottom: 6, left: 10}};
function runReserve(w, h, contract, {previous = null, options} = {}) {
  const mins = {}, ch = {};
  for (const section of Object.keys(RESERVE_FRAMES)) for (const c of contract.components) { const key = partKey({section, form: {}}, c.id); mins[key] = TEXT[c.id].min; ch[key] = TEXT[c.id].ch; }
  const env = {box: {w, h}, frames: RESERVE_FRAMES, mins, ch}, needs = {};
  for (const r of requests(contract, DEFAULT_PROFILE, env)) {
    const t = TEXT[r.component], scale = {'density=tight': 0.8, 'density=tiny': 0.5}[r.section] ?? 1;
    needs[r.key] = {w: r.width, h: Math.ceil(t.chars * t.ch / r.width) * t.line * scale};
  }
  return solve(contract, DEFAULT_PROFILE, env, needs, previous, options);
}

test('a reserve is marked on the forms that use it, and a contract needs a form that is not a reserve', () => {
  const contract = withReserve();
  assert.deepEqual(validateContract(contract), {ok: true, errors: []});
  const list = candidates(contract, DEFAULT_PROFILE);
  assert.ok(list.filter(c => c.arrangement === 'action-first' || c.state.options.density === 'tiny').every(c => c.reserve === true));
  assert.ok(list.filter(c => c.arrangement !== 'action-first' && c.state.options.density !== 'tiny').every(c => c.reserve === false));
  assert.ok(candidates(CONTRACT, DEFAULT_PROFILE).every(c => c.reserve === false));
  const cases = [
    [c => { c.arrangements.at(-1).reserve = 'yes'; }, /action-first reserve must be true or false/],
    [c => { c.variants[0].options.at(-1).reserve = 1; }, /density.tiny reserve must be true or false/],
    [c => { for (const a of c.arrangements) a.reserve = true; }, /every arrangement is a reserve/],
    [c => { for (const o of c.variants[0].options) o.reserve = true; }, /density has only reserve options/],
    // no flag says so, but what the arrangements can reach is reserve only
    [c => { for (const a of c.arrangements) if (!a.reserve) a.with = {density: ['tiny']}; }, /every form of the contract uses a reserve/],
  ];
  // one arrangement restricted to a reserve option is fine while another form is left
  assert.deepEqual(validateContract(withReserve(c => { c.arrangements[1].with = {density: ['tiny']}; })), {ok: true, errors: []});
  for (const [damage, expected] of cases) {
    const r = validateContract(withReserve(damage));
    assert.equal(r.ok, false, String(expected));
    assert.ok(r.errors.some(e => expected.test(e)), `${expected}: ${r.errors.join(' | ')}`);
  }
});

test('a reserve changes nothing where the contract can be met without it, and is taken where nothing else keeps the rules', () => {
  const plain = clone(CONTRACT), contract = withReserve();
  let same = 0, rescued = 0, wouldWin = 0, stayed = 0, next = 0, stoodIn = 0;
  for (const w of [300, 380, 520, 700, 900, 1280, 1600]) for (const h of [120, 180, 250, 300, 420, 600, 900, 1400]) {
    const before = runReserve(w, h, plain), after = runReserve(w, h, contract), where = `${w}x${h}`;
    if (before.status === 'satisfiable') {
      same++;
      assert.equal(after.status, 'satisfiable', where);
      assert.equal(after.candidate.key, before.candidate.key, `${where}: the same form as without the reserve`);
      assert.equal(after.candidate.reserve, false, where);
      assert.equal(after.score, before.score, where);
      assert.deepEqual(after.geometry, before.geometry, where);
      // the reserve is feasible here too and would score higher: only its standing keeps it out
      const free = clone(contract); free.variants[0].options.at(-1).reserve = false; free.arrangements.at(-1).reserve = false;
      if (runReserve(w, h, free).candidate.key !== before.candidate.key) wouldWin++;
      // the same with a form on the page that is to stay, in a box that has grown
      const shown = {previous: before.candidate, options: {hold: before.candidate.key}};
      const stayBefore = runReserve(w, h + 200, plain, shown), stayAfter = runReserve(w, h + 200, contract, shown);
      if (stayBefore.status === 'satisfiable') {
        stayed++;
        assert.equal(stayAfter.candidate.key, stayBefore.candidate.key, `${where}: held`);
        assert.equal(stayAfter.held, stayBefore.held, where);
      }
      // and after the chosen form failed on the page: the next designed form, or, where none is left, the reserve
      const failed = {options: {exclude: new Set([before.candidate.key])}};
      const nextBefore = runReserve(w, h, plain, failed), nextAfter = runReserve(w, h, contract, failed);
      if (nextBefore.status === 'satisfiable') {
        next++;
        assert.equal(nextAfter.candidate.key, nextBefore.candidate.key, `${where}: after an exclusion`);
      } else {
        assert.equal(nextBefore.status, 'exhausted', where);
        if (nextAfter.status === 'satisfiable') { stoodIn++; assert.equal(nextAfter.candidate.reserve, true, `${where}: a reserve stands in for the form that failed`); }
        else assert.equal(nextAfter.status, 'exhausted', where);
      }
    } else if (after.status === 'satisfiable') {
      rescued++;
      assert.equal(after.candidate.reserve, true, `${where}: only a reserve keeps the rules here`);
      assert.deepEqual(after.violations, [], where);
      assert.deepEqual(after.relaxed, [], where);
    }
  }
  assert.ok(same >= 10, `boxes the plain contract can meet: ${same}`);
  assert.ok(rescued >= 5, `boxes only the reserve can meet: ${rescued}`);
  assert.ok(wouldWin >= 5, `boxes where the reserve would have won on score: ${wouldWin}`);
  assert.ok(stayed >= 10, `boxes with a held form: ${stayed}`);
  assert.ok(next >= 5, `boxes with another designed form after an exclusion: ${next}`);
  assert.ok(stoodIn >= 1, `boxes where a reserve stood in for an excluded form: ${stoodIn}`);
});

test('the reserve comes before a relaxation: a kept rule counts for more than a preferred form', () => {
  const contract = withReserve(c => { c.relaxations = [{id: 'action-may-wait', release: ['action']}]; });
  const plain = clone(contract); plain.arrangements.pop(); plain.variants[0].options.pop(); delete plain.alternativeOrders;
  // a box where the designed forms hide the action
  const relaxed = runReserve(380, 300, plain);
  assert.equal(relaxed.status, 'satisfiable-under-alternative-contract');
  assert.deepEqual(relaxed.relaxed, ['action-may-wait']);
  const kept = runReserve(380, 300, contract);
  assert.equal(kept.status, 'satisfiable', 'the reserve shows the action: nothing is released');
  assert.deepEqual(kept.relaxed, []);
  assert.equal(kept.candidate.reserve, true);
  // where only the reserve shows the title and nothing shows the action, the relaxation is used with the reserve
  const low = runReserve(380, 80, contract);
  assert.equal(low.status, 'satisfiable-under-alternative-contract');
  assert.deepEqual(low.relaxed, ['action-may-wait']);
  assert.equal(low.candidate.reserve, true);
  // inside a relaxed step the designed forms come first too: here both a designed form and the reserve show the title
  const noShortcut = clone(contract); noShortcut.arrangements.pop(); delete noShortcut.alternativeOrders;
  const both = runReserve(380, 150, noShortcut);
  assert.equal(both.status, 'satisfiable-under-alternative-contract');
  assert.equal(both.candidate.reserve, false);
  assert.equal(both.candidate.options.density, 'tight');
  // the premise: the reserve is feasible in that step and, as an ordinary form, would be the one taken
  const ordinary = clone(noShortcut); ordinary.variants[0].options.at(-1).reserve = false;
  assert.equal(runReserve(380, 150, ordinary).candidate.options.density, 'tiny');
});

test('a fallback may be a reserve form, and the result says so', () => {
  const contract = withReserve(c => { c.fallback = {arrangement: 'action-first', options: {density: 'tiny'}}; });
  assert.deepEqual(validateContract(contract), {ok: true, errors: []});
  const forced = runReserve(380, 20, contract);
  assert.equal(forced.status, 'unsatisfiable');
  assert.equal(forced.candidate.arrangement, 'action-first');
  assert.equal(forced.candidate.reserve, true);
});

test('a held reserve stays while it is feasible, and gives way to the other forms when the choice is free again', () => {
  const contract = withReserve(), small = runReserve(380, 300, contract);
  assert.equal(small.candidate.reserve, true);
  const held = runReserve(380, 1400, contract, {previous: small.candidate, options: {hold: small.candidate.key}});
  assert.equal(held.held, true, 'nobody asked: what is shown stays, it breaks no rule');
  assert.equal(held.candidate.key, small.candidate.key);
  const free = runReserve(380, 1400, contract, {previous: small.candidate});
  assert.equal(free.candidate.reserve, false, 'asked again, the designed forms come first, whatever was shown before');
});
