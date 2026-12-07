// The solver. Pure: the same contract, profile, environment and measured needs always give the same result.
//
// A candidate is an arrangement, one consonant split per row and one option per variant. The solver
//   1. lays every candidate out from the measured needs of its components,
//   2. removes every candidate that breaks a hard rule (feasibility is never traded for score),
//   3. scores the rest with the profile and takes the best; ties go to the earlier candidate.
// Candidates that use a form the contract marks as reserve are considered only if no other candidate is feasible
// and not excluded: a reserve also stands in for a form that failed verification (options.exclude).
// If nothing is feasible, the relaxations the contract permits are tried in order. In every step the reserve
// comes after the other forms and before the next relaxation: a kept rule counts for more than a preferred
// form. If still nothing is feasible, the result is "unsatisfiable": the declared fallback is returned with its
// violations named. The fallback may itself be a reserve form; the result says so (candidate.reserve).
// counts.candidates, laidOut and feasible include the reserve forms; ranking lists only the forms that were
// ranked, which are the reserve forms only where no other was left.
//
// The hard rules, each with the tolerance EPS of geometry.js:
//   inline      every cell is at least one pixel wide and as wide as its component's minimum; nothing overflows its cell
//   visible     what must be shown of a mandatory component lies inside the visible box, on all four sides
//   order       the parts, read from the geometry (bands, then columns), come in the declared reading order or,
//               as a whole, in one of the alternative orders the contract permits (geometry.orderIndex says which)
//   unmeasured  a need the layout depends on is missing or not a number
// A relaxation can release "visible" for the components it names, and nothing else.
//
// Statuses: satisfiable, satisfiable-under-alternative-contract, unsatisfiable, and exhausted (candidates
// satisfy the rules, but all of them are in options.exclude). A result with a candidate always has a geometry.
//
// options.hold names the candidate that is on the page. It stays if it is feasible where the best candidate is
// feasible and breaks nothing the best one keeps; then the score does not decide. That is for changes the reader
// did not ask for (see the adapter). A result that was asked to hold says in "held" whether what it returns is
// that candidate.
// A held candidate that uses a reserve form stays on the same terms, also where another form has become feasible.
//
// Coordinates are CSS pixels from the start and top edge of the section's border box.
import {splits as allSplits} from './harmony.js';
import {EPS, measureWidth, outside, overlapArea, readingOrder, nearestOrder} from './geometry.js';
import {leaves, rowNodes, allowedSplits, statesOf, ordersOf} from './contract.js';
import {GOALS} from './profile.js';

const SPLIT = new Map(allSplits().map(s => [s.id, s]));
const r2 = v => Math.round(v * 100) / 100;
const r5 = v => Math.round(v * 1e5) / 1e5;
const size = v => typeof v === 'number' && Number.isFinite(v) && v >= 0;

/** Key of a component in a state, and of its need at a width. The adapter stores measurements under these. */
export const partKey = (state, component) => `${state.section}|${state.form[component] ?? '-'}|${component}`;
export const needKey = (state, component, width) => `${partKey(state, component)}|${width}`;

/**
 * All candidates in a fixed order: arrangements as listed, states as listed, splits by spread.
 * @returns {{index: number, key: string, arrangement: string, tree: any, state: any, splits: string[], reserve: boolean}[]}
 */
export function candidates(contract, profile) {
  const out = [];
  for (const arrangement of contract.arrangements) {
    const choices = rowNodes(arrangement.tree).map(row => allowedSplits(row, profile));
    let combos = [[]];
    for (const choice of choices) combos = combos.flatMap(c => choice.map(s => [...c, s]));
    for (const state of statesOf(contract, arrangement)) {
      for (const chosen of combos) {
        out.push({index: out.length, key: `${arrangement.id}|${state.key}|${chosen.join(' ') || '-'}`, arrangement: arrangement.id, tree: arrangement.tree, cost: arrangement.cost ?? 0, reserve: arrangement.reserve === true || state.reserve, state, splits: chosen});
      }
    }
  }
  return out;
}

/** Inline size of every component's cell for a candidate at a content width. @returns {Map<string, number>} */
export function cellWidths(candidate, contentWidth) {
  const out = new Map(); let row = 0;
  walk(candidate.tree, Math.max(0, contentWidth));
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
  const measured = value => size(value) ? value : 0;
  return {
    byId,
    frame(state) {
      const frame = environment.frames?.[state.section];
      if (!frame) throw new Error(`no frame measured for the state ${state.section}`);
      return frame;
    },
    /** The narrowest a cell of this component may be: never less than one pixel. */
    min: (state, id) => Math.max(1, measured(environment.mins?.[partKey(state, id)]), byId.get(id).minInline ?? 0, optionMin(state, id)),
    /** The candidate the contract names as fallback; dimensions and splits it does not name take their first listed value. */
    fallback(all) {
      const f = contract.fallback;
      return f ? all.find(c => c.arrangement === f.arrangement && Object.entries(f.options ?? {}).every(([dim, option]) => c.state.options[dim] === option)) ?? null : null;
    },
    quantum: profile.quantum,
  };
}

/**
 * The measurements the solver will ask for: every component of every candidate whose cells are wide enough,
 * at its cell width rounded down to the profile's quantum (a cell narrower than the quantum: to whole pixels).
 * The fallback is included wherever its cells are at least one pixel wide.
 * @returns {{key: string, section: string, form: string, options: Record<string, string>, component: string, width: number}[]}
 */
export function requests(contract, profile, environment) {
  const ctx = context(contract, profile, environment), all = candidates(contract, profile), fallback = ctx.fallback(all), out = new Map();
  for (const candidate of all) {
    const frame = ctx.frame(candidate.state), widths = cellWidths(candidate, environment.box.w - frame.left - frame.right);
    if ([...widths].some(([id, w]) => w < 1 || (candidate !== fallback && w + EPS < ctx.min(candidate.state, id)))) continue;
    for (const [id, w] of widths) {
      const width = measureWidth(w, ctx.quantum), key = needKey(candidate.state, id, width);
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
 * @param {{exclude?: Set<string>, hold?: string|null}} [options]
 *        exclude: candidate keys that failed verification on the rendered result;
 *        hold: the key of the candidate that is on the page and should stay there. It is returned, whatever its
 *        score, if it is among the feasible candidates of the first step that has any and breaks no rule there
 *        that the best candidate keeps. So it never stays at the price of a rule: neither by a relaxation the
 *        others do not need, nor by hiding a released part that the best candidate shows.
 */
export function solve(contract, profile, environment, needs, previous = null, options = {}) {
  const ctx = context(contract, profile, environment), all = candidates(contract, profile), exclude = options.exclude ?? new Set();
  const box = environment.box, weights = profile.weights, weightSum = GOALS.reduce((s, g) => s + weights[g], 0);
  const orders = ordersOf(contract);
  const evaluated = all.map(c => evaluate(c, false));

  let released = new Set(), relaxed = [];
  const steps = [{released, relaxed}];
  for (const r of contract.relaxations ?? []) {
    released = new Set([...released, ...r.release]); relaxed = [...relaxed, r.id];
    steps.push({released, relaxed});
  }
  const laidOut = evaluated.filter(e => e.geometry), considered = laidOut.filter(e => !exclude.has(e.candidate.key));
  const counts = {candidates: all.length, laidOut: laidOut.length, excluded: laidOut.length - considered.length, feasible: 0};
  const allows = (e, step) => e.violations.every(v => v.rule === 'visible' && step.released.has(v.component));
  for (const [i, step] of steps.entries()) {
    const feasible = considered.filter(e => allows(e, step));
    if (!feasible.length) continue;
    // Forms kept in reserve come into play only where no other form keeps the rules of this step.
    const designed = feasible.filter(e => !e.candidate.reserve), pool = designed.length ? designed : feasible;
    const ranked = pool.map(e => ({e, score: e.score + stay(e.candidate)})).sort((a, b) => (Math.abs(b.score - a.score) > 1e-9 ? b.score - a.score : a.e.candidate.index - b.e.candidate.index));
    // Steps add up: under a later relaxation one candidate may hide more of the released parts than another.
    const best = ranked[0].e, broken = e => e.violations.map(v => `${v.rule}|${v.component}`);
    const held = options.hold ? feasible.find(e => e.candidate.key === options.hold && broken(e).every(b => broken(best).includes(b))) ?? null : null;
    const out = result(i === 0 ? 'satisfiable' : 'satisfiable-under-alternative-contract', held ?? best, step.relaxed, feasible.length);
    out.ranking = ranked.slice(0, 5).map(r => ({key: r.e.candidate.key, score: r5(r.score), goals: r.e.goals}));
    return done(out);
  }
  // Candidates satisfy the rules, but every one of them is excluded: that is not "unsatisfiable".
  if (laidOut.some(e => steps.some(step => allows(e, step)))) return done(none('exhausted', []));
  const fallback = ctx.fallback(all);
  if (fallback) {
    const forced = evaluate(fallback, true);
    return done(forced.geometry ? result('unsatisfiable', forced, [], 0) : none('unsatisfiable', forced.violations));   // a fallback that cannot be laid out is not shown
  }
  const nearest = [...evaluated].sort((a, b) => total(a) - total(b) || a.candidate.index - b.candidate.index)[0];
  return done(none('unsatisfiable', nearest.violations));

  /** Asked to hold: every result says whether the candidate it returns is the one that was to stay. */
  function done(out) { if (options.hold) out.held = out.candidate?.key === options.hold; return out; }

  function total(e) { return e.violations.reduce((s, v) => s + (v.by ?? 0), 0); }

  function stay(candidate) {
    if (!previous) return 0;
    if (previous.key === candidate.key) return profile.switchPenalty;
    return previous.arrangement === candidate.arrangement && previous.state === candidate.state.key ? profile.switchPenalty / 2 : 0;
  }

  function none(status, violations) {
    return {status, candidate: null, score: 0, goals: null, geometry: null, violations, relaxed: [], counts};
  }

  function result(status, e, relaxedIds, feasible) {
    const c = e.candidate;
    return {status, candidate: {key: c.key, arrangement: c.arrangement, state: c.state.key, options: {...c.state.options}, splits: [...c.splits], reserve: c.reserve},
      score: r5(e.score), goals: e.goals, geometry: e.geometry, violations: e.violations, relaxed: relaxedIds,
      counts: {...counts, feasible}};
  }

  /** Lay a candidate out, check the hard rules, compute the goals. force: lay out even if a cell is narrower than its minimum. */
  function evaluate(candidate, force) {
    const state = candidate.state, frame = ctx.frame(state), contentW = Math.max(0, box.w - frame.left - frame.right), violations = [];
    let empty = false;
    for (const [id, w] of cellWidths(candidate, contentW)) {
      const min = ctx.min(state, id);
      if (w + EPS < min || w < 1) violations.push({rule: 'inline', component: id, by: r2(Math.max(min - w, 0.01))});
      if (w < 1) empty = true;   // a cell without width holds nothing: there is no layout to show
    }
    if (empty || (violations.length && !force)) return {candidate, geometry: null, violations, score: 0, goals: null};

    let row = 0, missing = false; const balances = [];
    const root = lay(candidate.tree, contentW);
    if (missing) return {candidate, geometry: null, violations: [...violations, {rule: 'unmeasured', by: 0}], score: 0, goals: null};
    for (const item of root.items) {
      for (const rect of [item.cell, item.box, item.must]) { rect.x += frame.left; rect.y += frame.top; }
    }
    const height = frame.top + root.h + frame.bottom, visible = {x: 0, y: 0, w: box.w, h: box.h};

    for (const item of root.items) {
      if (!ctx.byId.get(item.id).mandatory) continue;
      const hidden = outside(item.must, box);
      if (hidden > EPS) violations.push({rule: 'visible', component: item.id, by: r2(hidden)});
    }
    // Read the parts back from the geometry, as a reader would, and compare with the declared order. A part
    // without area has no place in the order.
    const shown = Object.fromEntries(root.items.filter(i => i.box.w > 0 && i.box.h > 0).map(i => [i.id, i.box]));
    const read = nearestOrder(orders, readingOrder(shown));
    for (const [first, second] of read.inversions) violations.push({rule: 'order', component: second, before: first, by: 1});

    // soft goals, each 0..1
    let seen = 0, seenWeight = 0, area = 0; const measures = [], wraps = [];
    for (const item of root.items) {
      const component = ctx.byId.get(item.id), weight = 1 / component.priority, own = item.box.w * item.box.h;
      seen += weight * (own > 0 ? overlapArea(item.box, visible) / own : 1); seenWeight += weight; area += own;
      const ch = environment.ch?.[partKey(state, item.id)];
      if (component.measure && ch > 0) measures.push(measureScore(item.box.w / ch, component.measure));
      if (size(item.lastLine)) wraps.push(item.lines <= 1 ? 1 : Math.min(1, item.lastLine / profile.lastLine));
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
    const geometry = {width: r2(box.w), height: r2(height), visible: {w: r2(box.w), h: r2(box.h)}, frame: {...frame}, items, grid: gridOf(root.items, frame, contentW, root.h),
      // 0: read in the declared order; n: in the n-th alternative order; null: in none (a forced fallback: see the violations)
      orderIndex: read.inversions.length ? null : read.index};
    return {candidate, geometry, violations, score, goals};

    function lay(node, w) {
      if (typeof node === 'string') {
        const width = measureWidth(w, ctx.quantum), need = needs[needKey(state, node, width)];
        if (!need || !size(need.w) || !size(need.h)) { missing = true; return {h: 0, items: []}; }
        if (need.overflow) violations.push({rule: 'inline', component: node, by: r2(size(need.overflowBy) ? need.overflowBy : 1)});
        else if (need.w > w + EPS) violations.push({rule: 'inline', component: node, by: r2(need.w - w)});   // a need wider than its cell does not fit
        const used = need.w < width - EPS ? need.w : w;   // held narrower by its own maximum, or filling the cell
        const m = need.must, must = m && [m.x, m.y].every(Number.isFinite) && size(m.w) && size(m.h) ? {x: m.x, y: m.y, w: m.w, h: m.h} : {x: 0, y: 0, w: used, h: need.h};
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
 * their own heights. Edges are taken at a hundredth of a pixel and never merged, so the tracks a cell spans add
 * up to the cell. Tracks are sizes in CSS pixels; places are 1-based grid lines [start, end] with end > start.
 * A cell without height sits at its line and spans the one track after it; at the last line it spans the track
 * before it and is aligned to that track's end (align: "end").
 */
function gridOf(items, frame, contentW, contentH) {
  const axis = (extent, start, length) => {
    const edges = i => [r2(start(i)), r2(start(i) + length(i))];
    const values = [...new Set([0, r2(extent), ...items.flatMap(edges)])].sort((a, b) => a - b);
    const line = new Map(values.map((v, i) => [v, i + 1]));
    const tracks = values.length > 1 ? values.slice(1).map((v, i) => r2(v - values[i])) : [0];
    const place = i => {
      const [a, b] = edges(i).map(v => line.get(v));
      return b > a ? {lines: [a, b]} : a <= tracks.length ? {lines: [a, a + 1]} : {lines: [a - 1, a], atEnd: true};
    };
    return {tracks, place};
  };
  const columns = axis(contentW, i => i.cell.x - frame.left, i => i.cell.w), rows = axis(contentH, i => i.cell.y - frame.top, i => i.cell.h);
  const place = {};
  for (const i of items) {
    const row = rows.place(i);
    place[i.id] = {column: columns.place(i).lines, row: row.lines, ...(row.atEnd ? {align: 'end'} : {})};
  }
  return {columns: columns.tracks, rows: rows.tracks, place};
}
