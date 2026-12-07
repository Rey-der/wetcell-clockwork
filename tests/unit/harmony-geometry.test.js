import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CONSONANCES, splits, MAX_SPREAD, typeRatio, scaleStep} from '../../src/core/harmony.js';
import {overlapArea, bounds, quantiseDown, readingOrder, inversions, nearestOrder} from '../../src/core/geometry.js';

test('the ratio set is small, ordered and made of simple integers', () => {
  assert.equal(CONSONANCES.length, 8);
  for (const r of CONSONANCES) { assert.ok(Number.isInteger(r.a) && Number.isInteger(r.b) && r.a >= r.b && r.a <= 8); }
  const values = CONSONANCES.map(r => r.a / r.b);
  assert.deepEqual(values, [...values].sort((p, q) => p - q), 'from equal to most unequal');
  assert.equal(values[0], 1); assert.equal(values.at(-1), 2);
});

test('splits give every ratio in both orders, the unison once, in a fixed order', () => {
  const all = splits();
  assert.equal(all.length, 15);
  assert.deepEqual(all, splits(), 'deterministic');
  assert.ok(all.every(s => s.spread <= MAX_SPREAD + 1e-12));
  assert.deepEqual(splits(['1:1', '2:1']).map(s => s.id), ['1:1', '2:1', '1:2']);
});

test('the type scale runs from the minor third to the fifth and is monotone', () => {
  assert.ok(Math.abs(typeRatio(0) - 1.2) < 1e-12);
  assert.ok(Math.abs(typeRatio(1) - 1.5) < 1e-12);
  assert.ok(typeRatio(0.3) < typeRatio(0.6));
  assert.equal(typeRatio(-1), typeRatio(0)); assert.equal(typeRatio(2), typeRatio(1));
  assert.equal(scaleStep(1.25, 0), 1); assert.ok(Math.abs(scaleStep(1.25, 2) - 1.5625) < 1e-12);
});

test('overlap, bounds and quantisation', () => {
  assert.equal(overlapArea({x: 0, y: 0, w: 10, h: 10}, {x: 5, y: 5, w: 10, h: 10}), 25);
  assert.equal(overlapArea({x: 0, y: 0, w: 10, h: 10}, {x: 10, y: 0, w: 10, h: 10}), 0, 'touching is not overlapping');
  assert.deepEqual(bounds([{x: 0, y: 0, w: 10, h: 10}, {x: 20, y: 5, w: 5, h: 30}]), {x: 0, y: 0, w: 25, h: 35});
  assert.equal(bounds([]), null);
  assert.equal(quantiseDown(263, 8), 256); assert.equal(quantiseDown(256, 8), 256); assert.equal(quantiseDown(7.9, 0), 7.9);
});

test('reading order of a single column is top to bottom', () => {
  const rects = {c: {x: 0, y: 200, w: 300, h: 50}, a: {x: 0, y: 0, w: 300, h: 80}, b: {x: 0, y: 100, w: 300, h: 80}};
  assert.deepEqual(readingOrder(rects), ['a', 'b', 'c']);
});

test('a text column beside a tall visual reads the column first', () => {
  // no horizontal line separates the boxes, so the cut is vertical: left column, then the visual
  const rects = {claim: {x: 0, y: 0, w: 400, h: 100}, action: {x: 0, y: 116, w: 400, h: 48}, figures: {x: 0, y: 180, w: 400, h: 120}, visual: {x: 432, y: 0, w: 300, h: 300}};
  assert.deepEqual(readingOrder(rects), ['claim', 'action', 'figures', 'visual']);
});

test('a two by two grid reads row by row', () => {
  const rects = {lead: {x: 0, y: 0, w: 400, h: 200}, visual: {x: 420, y: 0, w: 300, h: 200}, evidence: {x: 0, y: 220, w: 400, h: 150}, details: {x: 420, y: 220, w: 300, h: 150}};
  assert.deepEqual(readingOrder(rects), ['lead', 'visual', 'evidence', 'details']);
});

test('right-to-left reverses columns only', () => {
  const rects = {a: {x: 420, y: 0, w: 300, h: 200}, b: {x: 0, y: 0, w: 400, h: 200}, c: {x: 0, y: 220, w: 720, h: 100}};
  assert.deepEqual(readingOrder(rects, {rtl: true}), ['a', 'b', 'c']);
  assert.deepEqual(readingOrder(rects), ['b', 'a', 'c']);
});

test('inversions name the pairs that contradict the required order', () => {
  assert.deepEqual(inversions(['a', 'b', 'c'], ['a', 'b', 'c']), []);
  assert.deepEqual(inversions(['a', 'b', 'c'], ['b', 'a', 'c']), [['a', 'b']]);
  assert.deepEqual(inversions(['a', 'b', 'c'], ['c', 'a']), [['a', 'c']], 'ids missing on one side are ignored');
});

test('nearestOrder says which permitted order a sequence follows, and names what contradicts the nearest one otherwise', () => {
  const declared = ['a', 'b', 'c'];
  assert.deepEqual(nearestOrder([declared], ['a', 'b', 'c']), {index: 0, inversions: []});
  assert.deepEqual(nearestOrder([declared], ['b', 'a', 'c']), {index: 0, inversions: [['a', 'b']]}, 'one order: the same as inversions');
  assert.deepEqual(nearestOrder([declared, ['a', 'c', 'b']], ['a', 'c', 'b']), {index: 1, inversions: []});
  assert.deepEqual(nearestOrder([declared, ['a', 'c', 'b']], ['a', 'b', 'c']), {index: 0, inversions: []}, 'the declared order comes first');
  assert.deepEqual(nearestOrder([declared, ['a', 'c', 'b']], ['c', 'a', 'b']), {index: 1, inversions: [['a', 'c']]}, 'neither fits: the one contradicted least');
  assert.deepEqual(nearestOrder([declared, ['b', 'c', 'a']], ['b', 'a', 'c']).index, 0, 'a tie goes to the earlier order');
  assert.deepEqual(nearestOrder([declared, ['c', 'b', 'a']], ['c', 'a']), {index: 1, inversions: []}, 'ids that are not shown are ignored');
  assert.deepEqual(nearestOrder([[]], ['a', 'b']), {index: 0, inversions: []}, 'no declared order: nothing to contradict');
});
