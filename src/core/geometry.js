// Rectangles and the few geometric procedures the rules need. Pure functions.

/** @typedef {{x: number, y: number, w: number, h: number}} Rect */

// The two tolerances of the rules, in CSS pixels. They are part of what a rule means: a cell may be up to EPS
// narrower than its minimum, and a part that must be visible may stick out of the visible box by up to EPS in a
// computed layout and by up to RENDER_TOLERANCE on the rendered page (browsers place boxes on fractions of a pixel).
export const EPS = 0.5;
export const RENDER_TOLERANCE = 1;

/**
 * How far a rectangle sticks out of a box that starts at 0,0: the largest overhang over any of the four edges,
 * 0 if it lies inside. The solver and the check of the rendered page both use this one measure.
 * @param {Rect} rect @param {{w: number, h: number}} box @returns {number}
 */
export function outside(rect, box) {
  return Math.max(0, -rect.x, -rect.y, rect.x + rect.w - box.w, rect.y + rect.h - box.h);
}

/**
 * The width at which the need of a cell is measured: the cell width rounded down to a multiple of step, so a
 * need never understates the height. A cell narrower than one step is measured at whole pixels instead; the
 * result is 0 for a cell narrower than one pixel, which cannot hold anything.
 */
export function measureWidth(value, step) {
  const v = value + 1e-6;   // a width that is a whole number up to float noise counts as that number
  return v >= step ? Math.floor(v / step) * step : Math.floor(v);
}

/** @param {Rect} a @param {Rect} b @returns {number} area of the intersection */
export function overlapArea(a, b) {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
}

/** @param {Rect[]} rects @returns {Rect|null} */
export function bounds(rects) {
  if (!rects.length) return null;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const r of rects) {
    x0 = Math.min(x0, r.x); y0 = Math.min(y0, r.y); x1 = Math.max(x1, r.x + r.w); y1 = Math.max(y1, r.y + r.h);
  }
  return {x: x0, y: y0, w: x1 - x0, h: y1 - y0};
}

/** Round a width down to a multiple of step: a need measured at the lower width never understates the height. */
export function quantiseDown(value, step) {
  return step > 0 ? Math.floor(value / step) * step : value;
}

/**
 * Reading order of a set of boxes by recursive XY cut: split into horizontal bands wherever a horizontal line
 * crosses no box, inside a band split into columns wherever a vertical line crosses no box, and repeat.
 * Boxes that cannot be separated are ordered top to bottom, then start to end.
 * This recovers the slicing structure of a layout from its geometry, so the same order check works for layouts
 * made by the engine and for layouts made by plain CSS.
 * @param {Record<string, Rect>} rects by component id
 * @param {{rtl?: boolean}} [options]
 * @returns {string[]} ids in reading order
 */
export function readingOrder(rects, options = {}) {
  const items = Object.entries(rects).map(([id, r]) => ({id, r}));
  const out = [];
  cut(items, true);
  return out;

  /** @param {{id: string, r: Rect}[]} group @param {boolean} horizontal */
  function cut(group, horizontal) {
    if (group.length <= 1) { for (const g of group) out.push(g.id); return; }
    const parts = partition(group, horizontal);
    if (parts.length > 1) { for (const p of parts) cut(p, !horizontal); return; }
    const other = partition(group, !horizontal);
    if (other.length > 1) { for (const p of other) cut(p, horizontal); return; }
    // inseparable (overlapping or interlocked): fall back to a plain sort
    for (const g of [...group].sort((p, q) => p.r.y - q.r.y || startEdge(p.r) - startEdge(q.r))) out.push(g.id);
  }

  /** Bands (horizontal = true) or columns separated by a gap that no box crosses. */
  function partition(group, horizontal) {
    const lo = g => horizontal ? g.r.y : g.r.x, hi = g => horizontal ? g.r.y + g.r.h : g.r.x + g.r.w;
    const sorted = [...group].sort((p, q) => lo(p) - lo(q) || hi(p) - hi(q));
    const parts = []; let current = [sorted[0]], end = hi(sorted[0]);
    for (let i = 1; i < sorted.length; i++) {
      const g = sorted[i];
      if (lo(g) >= end - EPS) { parts.push(current); current = [g]; end = hi(g); }
      else { current.push(g); end = Math.max(end, hi(g)); }
    }
    parts.push(current);
    if (!horizontal && options.rtl) parts.reverse();
    return parts;
  }

  function startEdge(r) { return options.rtl ? -(r.x + r.w) : r.x; }
}

/**
 * Pairs of ids whose order in `actual` contradicts `required` (both restricted to ids present in both).
 * @param {string[]} required @param {string[]} actual @returns {[string, string][]}
 */
export function inversions(required, actual) {
  const position = new Map(actual.map((id, i) => [id, i]));
  const present = required.filter(id => position.has(id));
  const out = [];
  for (let i = 0; i < present.length; i++) {
    for (let j = i + 1; j < present.length; j++) {
      if (position.get(present[i]) > position.get(present[j])) out.push([present[i], present[j]]);
    }
  }
  return out;
}

/**
 * Which of the permitted orders `actual` follows: the first one it does not contradict. If it contradicts every
 * one, the order it contradicts least (the earlier one on a tie), with the pairs that contradict it.
 * @param {string[][]} permitted the orders that are allowed, the declared one first
 * @param {string[]} actual
 * @returns {{index: number, inversions: [string, string][]}}
 */
export function nearestOrder(permitted, actual) {
  let best = {index: 0, inversions: inversions(permitted[0] ?? [], actual)};
  for (let index = 1; index < permitted.length && best.inversions.length; index++) {
    const found = inversions(permitted[index], actual);
    if (found.length < best.inversions.length) best = {index, inversions: found};
  }
  return best;
}
