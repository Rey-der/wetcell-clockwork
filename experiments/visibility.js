// Two independent ways to measure how much of a component is visible in the first viewport.
//   MV-vis-dom:   from layout boxes (getBoundingClientRect, clipping ancestors, declared covers)
//   MV-vis-pixel: from pictures (the component painted in a flat colour, pixels counted in two screenshots)
// The pixel method uses no layout box at all: its numerator is the viewport picture, its denominator a picture of
// the whole page with the covers hidden. Catalogue: data/methods.json.

/**
 * Runs in the page. Returns the visible share of every component by the box method.
 * @param {{components: string, covers: string, idAttribute: string}} options
 */
export function measureBoxes(options) {
  const viewport = {x0: 0, y0: 0, x1: document.documentElement.clientWidth, y1: document.documentElement.clientHeight};
  const cut = (a, b) => ({x0: Math.max(a.x0, b.x0), y0: Math.max(a.y0, b.y0), x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1)});
  const area = r => Math.max(0, r.x1 - r.x0) * Math.max(0, r.y1 - r.y0);
  const box = el => { const r = el.getBoundingClientRect(); return {x0: r.left, y0: r.top, x1: r.right, y1: r.bottom}; };
  // area of the union of rectangles, by coordinate compression (the sets are tiny)
  const unionArea = rects => {
    const xs = [...new Set(rects.flatMap(r => [r.x0, r.x1]))].sort((p, q) => p - q), ys = [...new Set(rects.flatMap(r => [r.y0, r.y1]))].sort((p, q) => p - q);
    let sum = 0;
    for (let i = 0; i + 1 < xs.length; i++) for (let j = 0; j + 1 < ys.length; j++) {
      const cx = (xs[i] + xs[i + 1]) / 2, cy = (ys[j] + ys[j + 1]) / 2;
      if (rects.some(r => cx > r.x0 && cx < r.x1 && cy > r.y0 && cy < r.y1)) sum += (xs[i + 1] - xs[i]) * (ys[j + 1] - ys[j]);
    }
    return sum;
  };
  const covers = [...document.querySelectorAll(options.covers)].map(el => cut(box(el), viewport)).filter(r => area(r) > 0);
  const out = {};
  for (const el of document.querySelectorAll(options.components)) {
    const full = box(el);
    let visible = cut(full, viewport);
    for (let p = el.parentElement; p && p !== document.documentElement; p = p.parentElement) {
      const style = getComputedStyle(p);
      if (/(hidden|clip|scroll|auto)/.test(style.overflowX + style.overflowY) && p !== document.body) visible = cut(visible, box(p));
    }
    const covered = unionArea(covers.map(c => cut(c, visible)).filter(r => area(r) > 0));
    const total = area(full);
    out[el.getAttribute(options.idAttribute)] = {box: {x: full.x0, y: full.y0, w: full.x1 - full.x0, h: full.y1 - full.y0}, share: total > 0 ? Math.max(0, area(visible) - covered) / total : null};
  }
  const doc = document.documentElement;
  return {components: out, viewport: {w: viewport.x1, h: viewport.y1}, overflowX: doc.scrollWidth - doc.clientWidth, scrollHeight: doc.scrollHeight,
    coverBlock: covers.reduce((sum, c) => sum + (c.y1 - c.y0), 0)};
}

/** Flat, distinct colours for up to twelve components. Chosen far from any colour a page would use by chance. */
export function censusColours(ids) {
  return Object.fromEntries(ids.map((id, i) => [id, [250, 5 + 20 * i, 250 - 20 * i]]));
}

/**
 * Stylesheet that paints each component as one flat rectangle without changing the layout:
 * colour only, children invisible but still taking their space, no rounded corners, no shadows.
 */
export function censusStyles(colours, idAttribute) {
  return Object.entries(colours).map(([id, [r, g, b]]) => {
    const colour = `rgb(${r}, ${g}, ${b})`, s = `[${idAttribute}="${id}"]`;
    return `${s}{background:${colour} !important;border-color:${colour} !important;color:transparent !important;border-radius:0 !important;box-shadow:none !important;outline:none !important;text-shadow:none !important;opacity:1 !important;transition:none !important;animation:none !important}\n${s} *,${s}::before,${s}::after,${s}::marker{visibility:hidden !important}`;
  }).join('\n');
}

export const HIDE_COVERS = selector => `${selector}{visibility:hidden !important}`;
