// Reproducibility of the analysis: every number that a finding states is recomputed here from the raw data of
// its runs. If the raw data, the evaluation code or a finding changes, this fails and says where.
// It checks that the analysis can be repeated from the stored data. It does not repeat the measurement itself;
// that needs a browser: `node experiments/vis.mjs compare ...` (see research/REPRODUCIBILITY.md).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync, readdirSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {perArchitecture, difference, agreement, scatter, controlResult} from '../../experiments/vis-evaluate.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const json = path => JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
const raw = id => json(`experiments/data/${id}/raw.json`);
const findings = new Map(json('data/findings.json').items.map(f => [f.id, f]));
const MANDATORY = json('demo/data/contract.json').components.filter(c => c.mandatory).map(c => c.id);
const lost = (run, arch, id) => run.states.filter(s => s.arch === arch && (s.components[id].share ?? 0) < 0.98 - 1e-9).length;
const worst = s => Math.min(...MANDATORY.map(id => s.components[id].share ?? 0));

test('every run record has its raw data, and every finding names runs that exist and are valid', () => {
  const runs = new Map(readdirSync(join(ROOT, 'data', 'runs')).filter(f => f.endsWith('.json')).map(f => { const r = json('data/runs/' + f); return [r.id, r]; }));
  for (const r of runs.values()) assert.ok(existsSync(join(ROOT, r.data, 'raw.json')), `${r.id}: raw data missing at ${r.data}`);
  for (const f of findings.values()) for (const id of f.runs || []) { assert.ok(runs.has(id), `${f.id} names ${id}, which does not exist`); assert.equal(runs.get(id).validity, 'valid', `${f.id} rests on ${id}, which is not valid`); }
});

test('F-001: the control cases, recomputed from the raw shares', {skip: !findings.has('F-001')}, () => {
  const v = findings.get('F-001').values;
  for (const [id, key] of [['R-0001', 'passedDom'], ['R-0002', 'passedPixel']]) {
    const record = json(`data/runs/${id}.json`), result = controlResult(raw(id).measured.components, record.parameters.expected, v.resolution);
    assert.equal(result.cases.length, v.cases); assert.equal(result.cases.filter(c => c.ok).length, v[key], id); assert.equal(result.passed, true, id);
  }
});

test('F-002: the comparison of A1 and A2, recomputed from the raw data of both passes', {skip: !findings.has('F-002')}, () => {
  const v = findings.get('F-002').values, first = raw('R-0004'), second = raw('R-0006');
  const per = perArchitecture(first, MANDATORY), d = difference(first, MANDATORY, 'a1', 'a2', {resamples: 2000, seed: 1619});
  assert.equal(per.a1.states, v.states); assert.equal(per.a1.fullyVisible, v.fullA1); assert.equal(per.a2.fullyVisible, v.fullA2);
  assert.equal(d.difference, v.difference); assert.deepEqual(d.interval95, v.interval95); assert.equal(d.bOnlyFull, v.a2OnlyFull); assert.equal(d.aOnlyFull, v.a1OnlyFull);
  for (const [set, key] of [['H', 'holdout'], ['X', 'extreme']]) {
    const part = perArchitecture({states: first.states.filter(s => s.set === set)}, MANDATORY);
    assert.deepEqual({a1: part.a1.fullyVisible, a2: part.a2.fullyVisible, states: part.a1.states}, v[key], set);
  }
  assert.equal(scatter(first, second).maxDifference, v.scatterMax); assert.equal(scatter(first, second).identical, true);
  assert.deepEqual(json(findings.get('F-002').evaluation).difference, d, 'the stored evaluation equals the recomputed one');
});

test('F-003: the agreement of the two methods, recomputed from the raw data', {skip: !findings.has('F-003')}, () => {
  const v = findings.get('F-003').values, boxes = raw('R-0004'), pixels = raw('R-0005');
  const a = agreement(boxes, pixels), per = perArchitecture(pixels, MANDATORY);
  assert.equal(a.compared, v.compared); assert.equal(a.agreeing, v.agreeing); assert.equal(a.rate, v.rate); assert.equal(a.maxDifference, v.maxDifference);
  assert.ok(a.maxDifference <= v.tolerance && a.rate >= v.requiredRate, 'the rule of the protocol is met');
  assert.equal(per.a1.fullyVisible, v.fullA1Pixel); assert.equal(per.a2.fullyVisible, v.fullA2Pixel);
  assert.equal(scatter(pixels, raw('R-0007')).maxDifference, v.scatterMaxPixel);
  assert.deepEqual(difference(pixels, MANDATORY, 'a1', 'a2', {seed: 1619}).interval95, findings.get('F-002').values.interval95, 'the census gives the same interval');
});

test('F-004: where content is lost, recomputed from boxes and from pictures', {skip: !findings.has('F-004')}, () => {
  const v = findings.get('F-004').values;
  for (const id of ['R-0004', 'R-0005']) {
    const run = raw(id);
    assert.equal(lost(run, 'a2', 'action'), v.a2ActionLost, id); assert.equal(lost(run, 'a1', 'action'), v.a1ActionLost, id);
    assert.equal(lost(run, 'a1', 'figures'), v.a1FiguresLost, id); assert.equal(lost(run, 'a2', 'figures'), v.a2FiguresLost, id);
    const tall = run.states.filter(s => s.h >= v.bothFullFromHeight);
    assert.equal(tall.length, 2 * v.statesFromThatHeight); assert.ok(tall.every(s => worst(s) >= 0.98 - 1e-9), `${id}: a state from ${v.bothFullFromHeight} px upwards is not fully visible`);
    for (const [arch, key] of [['a1', 'tallestLossA1'], ['a2', 'tallestLossA2']]) assert.equal(Math.max(...run.states.filter(s => s.arch === arch && worst(s) < 0.98 - 1e-9).map(s => s.h)), v[key], `${id} ${arch}`);
    const short = run.states.filter(s => s.arch === 'a2' && (s.components.action.share ?? 0) < 0.98 - 1e-9);
    assert.ok(short.every(s => s.h >= 360 && s.h <= 435 && s.w >= 1100 && s.w <= 2560), `${id}: the states where A2 loses the action are short and wide`);
    assert.ok(short.every(s => s.components.visual.share >= 0.98 - 1e-9 && s.components.figures.share >= 0.98 - 1e-9), `${id}: visual and figures stay visible there`);
  }
  assert.equal(raw('R-0004').states.filter(s => s.overflowX > 0).length, v.sidewaysOverflowStates);
});
