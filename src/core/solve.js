// The solver. Pure: the same contract, profile, environment and measured needs always give the same result.
//
// A candidate is an arrangement, one consonant split per row and one option per variant. The solver
//   1. lays every candidate out from the measured needs of its components,
//   2. removes every candidate that breaks a hard rule (feasibility is never traded for score),
//   3. scores the rest with the profile and takes the best; ties go to the earlier candidate.
// If nothing is feasible, the relaxations the contract permits are tried in order. If still nothing is
// feasible, the result is "unsatisfiable": the declared fallback is returned with its violations named.
//
// Coordinates are CSS pixels from the start and top edge of the section's border box.
import {splits as allSplits} from './harmony.js';
import {EPS, quantiseDown, overlapArea} from './geometry.js';
import {leaves, rowNodes, allowedSplits, statesOf} from './contract.js';
import {GOALS} from './profile.js';

const SPLIT = new Map(allSplits().map(s => [s.id, s]));
const r2 = v => Math.round(v * 100) / 100;
const r5 = v => Math.round(v * 1e5) / 1e5;

/** Key of a component in a state, and of its need at a width. The adapter stores measurements under these. */
export const partKey = (state, component) => `${state.section}|${state.form[component] ?? '-'}|${component}`;
export const needKey = (state, component, width) => `${partKey(state, component)}|${width}`;

/**
 * All candidates in a fixed order: arrangements as listed, states as listed, splits by spread.
 * @returns {{index: number, key: string, arrangement: string, tree: any, state: any, splits: string[]}[]}
 */
export function candidates(contract, profile) {
  const out = [];
  for (const arrangement of contract.arrangements) {
    const choices = rowNodes(arrangement.tree).map(row => allowedSplits(row, profile));
    let combos = [[]];
    for (const choice of choices) combos = combos.flatMap(c => choice.map(s => [...c, s]));
    for (const state of statesOf(contract, arrangement)) {
      for (const chosen of combos) {
        out.push({index: out.length, key: `${arrangement.id}|${state.key}|${chosen.join(' ') || '-'}`, arrangement: arrangement.id, tree: arrangement.tree, cost: arrangement.cost ?? 0, state, splits: chosen});
      }
    }
  }
  return out;
}

/** Inline size of every component's cell for a candidate at a content width. @returns {Map<string, number>} */
export function cellWidths(candidate, contentWidth) {
  const out = new Map(); let row = 0;
  walk(candidate.tree, contentWidth);
  return out;
  function walk(node, w) {
    if (typeof node === 'string') { out.set(node, w); return; }
    if (node.stack) { for (const child of node.stack) walk(child, w); return; }
    const split = SPLIT.get(candidate.splits[row++]);
    const free = Math.max(0, w - candidate.state.gap.column), first = free * split.first / (split.first + split.second);
    walk(node.row[0], first); walk(node.row[1], free - first);
  }
}

function context(contract, profile, environment) {
  const byId = new Map(contract.components.map(c => [c.id, c]));
  const optionMin = (state, id) => (contract.variants ?? []).reduce((m, dim) =>
    dim.target === id ? Math.max(m, dim.options.find(o => o.id === state.options[dim.id])?.minInline ?? 0) : m, 0);
  return {
    byId,
    frame(state) {
      const frame = environment.frames?.[state.section];
      if (!frame) throw new Error(`no frame measured for the state ${state.section}`);
      return frame;
    },
    min: (state, id) => Math.max(environment.mins?.[partKey(state, id)] ?? 0, byId.get(id).minInline ?? 0, optionMin(state, id)),
    fallback(all) {
      const f = contract.fallback;
      return f ? all.find(c => c.arrangement === f.arrangement && Object.entries(f.options ?? {}).every(([dim, option]) => c.state.options[dim] === option)) ?? null : null;
    },
    quantum: profile.quantum,
  };
}

/**
 * The measurements the solver will ask for: every component of every candidate whose cells are wide enough,
 * at its cell width rounded down to the profile's quantum. The fallback is always included.
 * @returns {{key: string, section: string, form: string, options: Record<string, string>, component: string, width: number}[]}
 */
export function requests(contract, profile, environment) {
  const ctx = context(contract, profile, environment), all = candidates(contract, profile), fallback = ctx.fallback(all), out = new Map();
  for (const candidate of all) {
    const frame = ctx.frame(candidate.state), widths = cellWidths(candidate, environment.box.w - frame.left - frame.right);
    if (candidate !== fallback && [...widths].some(([id, w]) => w + EPS < ctx.min(candidate.state, id))) continue;
    for (const [id, w] of widths) {
      const width = quantiseDown(w, ctx.quantum), key = needKey(candidate.state, id, width);
      if (width > 0 && !out.has(key)) out.set(key, {key, section: candidate.state.section, form: candidate.state.form[id] ?? '-', options: candidate.state.options, component: id, width});
    }
  }
  return [...out.values()];
}

/**
 * @param {object} contract a contract that passed validateContract
 * @param {object} profile a profile that passed validateProfile
 * @param {{box: {w: number, h: number}, frames: Record<string, {top: number, right: number, bottom: number, left: number}>,
 *          mins?: Record<string, number>, ch?: Record<string, number>}} environment
 *        box: inline size of the section and the block size that is visible from its top edge
 * @param {Record<string, {w: number, h: number, overflow?: boolean, must?: {x: number, y: number, w: number, h: number}, lines?: number, lastLine?: number}>} needs by needKey;
 *        lines and lastLine (length of the last line relative to the longest) are given for parts whose line breaks matter
 * @param {{key: string, arrangement: string, state: string}|null} [previous] the candidate that is shown now
 * @param {{exclude?: Set<string>}} [options] candidate keys that failed verification on the rendered result
 */
export function solve(contract, profile, environment, needs, previous = null, options = {}) {
  const ctx = context(contract, profile, environment), all = candidates(contract, profile), exclude = options.exclude ?? new Set();
  const box = environment.box, weights = profile.weights, weightSum = GOALS.reduce((s, g) => s + weights[g], 0);
  const evaluated = all.map(c => evaluate(c, false));

  let released = new Set(), relaxed = [];
  const steps = [{released, relaxed}];
  for (const r of contract.relaxations ?? []) {
    released = new Set([...released, ...r.release]); relaxed = [...relaxed, r.id];
    steps.push({released, relaxed});
  }
  const considered = evaluated.filter(e => e.geometry && !exclude.has(e.candidate.key));
  for (const [i, step] of steps.entries()) {
    const feasible = considered.filter(e => e.violations.every(v => v.rule === 'visible' && step.released.has(v.component)));
    if (!feasible.length) continue;
    const ranked = feasible.map(e => ({e, score: e.score + stay(e.candidate)})).sort((a, b) => (Math.abs(b.score - a.score) > 1e-9 ? b.score - a.score : a.e.candidate.index - b.e.candidate.index));
    const out = result(i === 0 ? 'satisfiable' : 'satisfiable-under-alternative-contract', ranked[0].e, step.relaxed, feasible.length);
    out.ranking = ranked.slice(0, 5).map(r => ({key: r.e.candidate.key, score: r5(r.score), goals: r.e.goals}));
    return out;
  }
  const fallback = ctx.fallback(all);
  if (fallback) return result('unsatisfiable', evaluate(fallback, true), [], 0);
  const nearest = [...evaluated].sort((a, b) => total(a) - total(b) || a.candidate.index - b.candidate.index)[0];
  return {status: 'unsatisfiable', candidate: null, score: 0, goals: null, geometry: null, violations: nearest?.violations ?? [], relaxed: [],
    counts: {candidates: all.length, laidOut: considered.length, feasible: 0}};

  function total(e) { return e.violations.reduce((s, v) => s + (v.by ?? 0), 0); }

  function stay(candidate) {
    if (!previous) return 0;
    if (previous.key === candidate.key) return profile.switchPenalty;
    return previous.arrangement === candidate.arrangement && previous.state === candidate.state.key ? profile.switchPenalty / 2 : 0;
  }

  function result(status, e, relaxedIds, feasible) {
    const c = e.candidate;
    return {status, candidate: {key: c.key, arrangement: c.arrangement, state: c.state.key, options: {...c.state.options}, splits: [...c.splits]},
      score: r5(e.score), goals: e.goals, geometry: e.geometry, violations: e.violations, relaxed: relaxedIds,
      counts: {candidates: all.length, laidOut: considered.length, feasible}};
  }

  /** Lay a candidate out, check the hard rules, compute the goals. force: lay out even if a cell is too narrow. */
  function evaluate(candidate, force) {
    const state = candidate.state, frame = ctx.frame(state), contentW = box.w - frame.left - frame.right, violations = [];
    for (const [id, w] of cellWidths(candidate, contentW)) {
      const min = ctx.min(state, id);
      if (w + EPS < min) violations.push({rule: 'inline', component: id, by: r2(min - w)});
    }
    if (violations.length && !force) return {candidate, geometry: null, violations, score: 0, goals: null};

    let row = 0, missing = false; const balances = [];
    const root = lay(candidate.tree, contentW);
    if (missing) return {candidate, geometry: null, violations: [...violations, {rule: 'unmeasured', by: 0}], score: 0, goals: null};
    for (const item of root.items) {
      for (const rect of [item.cell, item.box, item.must]) { rect.x += frame.left; rect.y += frame.top; }
    }
    const height = frame.top + root.h + frame.bottom, visible = {x: 0, y: 0, w: box.w, h: box.h};

    for (const item of root.items) {
      if (!ctx.byId.get(item.id).mandatory) continue;
      const hidden = Math.max(0, item.must.y + item.must.h - box.h, item.must.x + item.must.w - box.w);
      if (hidden > EPS) violations.push({rule: 'visible', component: item.id, by: r2(hidden)});
    }

    // soft goals, each 0..1
    let seen = 0, seenWeight = 0, area = 0; const measures = [], wraps = [];
    for (const item of root.items) {
      const component = ctx.byId.get(item.id), weight = 1 / component.priority, own = item.box.w * item.box.h;
      seen += weight * (own > 0 ? overlapArea(item.box, visible) / own : 1); seenWeight += weight; area += own;
      const ch = environment.ch?.[partKey(state, item.id)];
      if (component.measure && ch > 0) measures.push(measureScore(item.box.w / ch, component.measure));
      if (item.lastLine != null) wraps.push(item.lines <= 1 ? 1 : Math.min(1, item.lastLine / profile.lastLine));
    }
    const mean = list => list.length ? list.reduce((s, v) => s + v, 0) / list.length : 1;
    const goals = {
      visible: seenWeight ? seen / seenWeight : 1,
      fit: height <= box.h ? 1 : box.h > 0 ? box.h / height : 0,
      measure: mean(measures),
      wrap: mean(wraps),
      balance: mean(balances),
      fill: contentW > 0 && root.h > 0 ? Math.min(1, area / (contentW * root.h)) : 0,
      comfort: 1 - Math.min(1, state.cost + candidate.cost),
    };
    for (const g of GOALS) goals[g] = r5(goals[g]);
    const score = GOALS.reduce((s, g) => s + weights[g] * goals[g], 0) / weightSum;

    const items = {};
    for (const item of root.items) items[item.id] = {cell: round(item.cell), box: round(item.box), must: round(item.must)};
    const geometry = {width: r2(box.w), height: r2(height), visible: {w: r2(box.w), h: r2(box.h)}, frame: {...frame}, items, grid: gridOf(root.items, frame, contentW, root.h)};
    return {candidate, geometry, violations, score, goals};

    function lay(node, w) {
      if (typeof node === 'string') {
        const width = quantiseDown(w, ctx.quantum), need = needs[needKey(state, node, width)];
        if (!need) { missing = true; return {h: 0, items: []}; }
        if (need.overflow) violations.push({rule: 'inline', component: node, by: r2(need.overflowBy ?? 1)});
        const used = need.w < width - EPS ? need.w : w;   // held narrower by its own maximum, or filling the cell
        const must = need.must ? {...need.must} : {x: 0, y: 0, w: used, h: need.h};
        return {h: need.h, items: [{id: node, cell: {x: 0, y: 0, w, h: need.h}, box: {x: 0, y: 0, w: used, h: need.h}, must, lines: need.lines, lastLine: need.lastLine}]};
      }
      if (node.stack) {
        let y = 0; const items = [];
        node.stack.forEach((child, i) => {
          if (i) { const own = ctx.byId.get(leaves(child)[0]).gapBefore; y += own != null ? own * state.scale : state.gap.row; }
          const part = lay(child, w);
          shift(part.items, 0, y); items.push(...part.items); y += part.h;
        });
        return {h: y, items};
      }
      const split = SPLIT.get(candidate.splits[row++]);
      const free = Math.max(0, w - state.gap.column), first = free * split.first / (split.first + split.second);
      const a = lay(node.row[0], first), b = lay(node.row[1], free - first), h = Math.max(a.h, b.h);
      balances.push(h > 0 ? 1 - Math.abs(a.h - b.h) / h : 1);
      const offset = part => node.align === 'end' ? h - part.h : node.align === 'center' ? (h - part.h) / 2 : 0;
      shift(a.items, 0, offset(a)); shift(b.items, first + state.gap.column, offset(b));
      return {h, items: [...a.items, ...b.items]};
    }
  }
}

function shift(items, dx, dy) {
  for (const item of items) for (const rect of [item.cell, item.box, item.must]) { rect.x += dx; rect.y += dy; }
}

function round(rect) { return {x: r2(rect.x), y: r2(rect.y), w: r2(rect.w), h: r2(rect.h)}; }

/** 1 inside the ideal range of characters per line, falling linearly to 0 at min and max. */
function measureScore(chars, m) {
  const [lo, hi] = m.ideal;
  if (chars >= lo && chars <= hi) return 1;
  if (chars < lo) return chars <= m.min ? 0 : lo === m.min ? 1 : (chars - m.min) / (lo - m.min);
  return chars >= m.max ? 0 : hi === m.max ? 1 : (m.max - chars) / (m.max - hi);
}

/**
 * The slicing layout as one CSS grid: every cell edge becomes a grid line, so stacks beside each other keep
 * their own heights. Tracks are sizes in CSS pixels; places are 1-based grid lines [start, end].
 */
function gridOf(items, frame, contentW, contentH) {
  const xs = lines([0, contentW, ...items.flatMap(i => [i.cell.x - frame.left, i.cell.x - frame.left + i.cell.w])]);
  const ys = lines([0, contentH, ...items.flatMap(i => [i.cell.y - frame.top, i.cell.y - frame.top + i.cell.h])]);
  const at = (list, v) => { let best = 0; for (let i = 1; i < list.length; i++) if (Math.abs(list[i] - v) < Math.abs(list[best] - v)) best = i; return best + 1; };
  const tracks = list => list.slice(1).map((v, i) => r2(v - list[i]));
  const place = {};
  for (const i of items) {
    const x = i.cell.x - frame.left, y = i.cell.y - frame.top;
    place[i.id] = {column: [at(xs, x), at(xs, x + i.cell.w)], row: [at(ys, y), at(ys, y + i.cell.h)]};
  }
  return {columns: tracks(xs), rows: tracks(ys), place};
}

function lines(values) {
  const out = [];
  for (const v of [...values].sort((a, b) => a - b)) if (!out.length || v - out[out.length - 1] > 0.25) out.push(v);
  return out;
}
