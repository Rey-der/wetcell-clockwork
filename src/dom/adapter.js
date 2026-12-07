// The browser adapter: measures, asks the core, applies the answer, checks the rendered result.
//
// What it reads:  the viewport, the declared covers (fixed or sticky bars), the section's box, and the content
//                 needs of the components, measured in hidden twins that never get painted.
// What it writes: grid properties and data-cw-* attributes on the section and its components.
// The DOM order is never changed and no element is added to or removed from the page that stays there. Where a
// contract permits an alternative reading order, the parts can be shown in another order than the document's.
// off() takes every written property and attribute back, so the page's own CSS is in charge again.
//
// Its own writes can change what it reads: a section that becomes taller or shorter can make the page's
// scrollbar come or go, and with it the width of the section. A run therefore reads the surroundings again
// after writing and solves again for what is there now. If two widths chase each other, it keeps the answer
// for the narrower one. Whatever is finally on the page is checked as rendered (inspect), with the same
// measures the solver uses; a candidate the page contradicts is excluded and the next one is tried.
// If anything fails, the page's own CSS is restored and the result says so (status "error").
//
// Statuses beyond those of the solver: "unverified" (no candidate passed the check of the rendered page: the
// page's own CSS is shown), "not-rendered" (the section has no width), "error", and "kept" (quiet start only:
// the page's own layout keeps the rules and was left as the reader saw it).
//
// Quiet start (option quiet, off by default). An engine that writes after the reader has seen the page moves
// what they are reading. With quiet set, a run nobody asked for changes as little as the rules allow once the
// reader has seen the page:
//   - nothing of the engine is shown and the page's own layout keeps the hard rules: it stays (status "kept";
//     nothing is solved, and only the narrowest width of each part as the page shows it is measured);
//   - nothing of the engine is shown and the page's own layout breaks a rule: the engine chooses as usual. That
//     move is a repair;
//   - an arrangement of the engine is shown: it stays while it is feasible (options.hold of the solver), so that
//     fonts that arrive late or a scrollbar do not exchange it.
// A run is asked for when the reader resizes the window or the page calls refresh(); then, and while the page
// is unseen, the engine chooses freely. The price: what is shown at a given size now depends on whether the
// engine ran before the first frame. Runs that are compared with each other (a study, a visual test) leave quiet off.
//
// Has the reader seen the page? The engine cannot find that out in time by itself: the browser's record of
// paints arrives a few frames after the paint, and an engine that trusted it moved pages in exactly those frames
// (measured, 7 Dec 2026). So a quiet start does not guess. The page counts as seen unless it is known not to be:
//   - the document is hidden (a background tab, a prerendered page), or
//   - quiet is a function and says so (it is asked at every such run; an answer that fails counts as seen).
// With quiet: true an engine therefore only repairs at the start and shows its own choice after a resize. A page
// that loads the engine so that the browser holds the first frame back for it knows that nothing was shown yet and
// says so through the function (seen.js has the pattern): then the engine chooses freely first and is quiet afterwards.
// What stays unknown: that the page was shown does not say that this section was on the screen.
// A change of the section's width that is not a window resize (a sidebar the reader opens) counts as not asked
// for: the arrangement stays while it is feasible. A page that wants a new choice there calls refresh().
//
// Limits of the measurement. A twin is a copy of the section next to it, holding copies of the components at
// the widths asked for. Author CSS that sizes a component by where it stands among its siblings (:first-child,
// :nth-child, + and ~), by data-cw-arrangement, or by a percentage of the section's width as padding is not seen
// there; the check of the rendered page then rejects the wrong prediction. Copies are made with cloneNode:
// custom elements run their constructors, and embedded frames or media in a component are copied too.
//
// Selectors of a contract (selectors.*):
//   section     the section element; default [data-cw-section]
//   components  either one selector for all components (ids from selectors.idAttribute, default data-cw)
//               or an object {id: selector}, each resolved inside the section (":scope > h1")
//   covers      a selector, or a list of selectors or {selector, edge?: "top"|"bottom", block?: pixels}
// Per component (optional): mustShow (the descendant that has to be visible, default the whole component),
//   noWrap (descendants that must stay on one line when the narrowest width is measured),
//   measureOf (the descendant whose font defines the characters per line),
//   lines: true or a selector (the line breaks of the component, or of that descendant, matter: the number of
//   lines and the length of the last one are measured).
import {validateContract, validateProfile, DEFAULT_PROFILE, RENDER_TOLERANCE, statesOf, ordersOf, requests, solve, partKey, overlapArea, outside, readingOrder, nearestOrder} from '../core/index.js';

const round = v => Math.round(v * 100) / 100;

/**
 * @param {{contract: object, profile?: object, root?: Document, onResult?: (result: object) => void, quiet?: boolean|(() => boolean)}} setup
 *        quiet: true for the quiet start described above; a function is asked instead whether the reader has
 *        seen the page (a page that hides the section until the engine ran knows better)
 * @returns {{on(): void, off(): void, refresh(): void, inspect(): object, destroy(): void, readonly active: boolean, readonly result: object|null}}
 */
export function mount({contract, profile = DEFAULT_PROFILE, root = document, onResult = () => {}, quiet = false}) {
  const checked = validateContract(contract), checkedProfile = validateProfile(profile);
  if (!checked.ok) throw new Error(`contract ${contract?.id ?? ''} is not valid: ${checked.errors.join('; ')}`);
  if (!checkedProfile.ok) throw new Error(`profile is not valid: ${checkedProfile.errors.join('; ')}`);
  const view = root.defaultView, selectors = contract.selectors ?? {}, dims = contract.variants ?? [];
  const section = root.querySelector(selectors.section ?? '[data-cw-section]');
  if (!section) throw new Error(`contract ${contract.id}: the section was not found`);
  const byId = new Map(contract.components.map(c => [c.id, c])), parts = new Map();
  for (const c of contract.components) {
    const el = typeof selectors.components === 'object' && selectors.components
      ? section.querySelector(selectors.components[c.id] ?? `[data-cw="${c.id}"]`)
      : [...section.querySelectorAll(selectors.components ?? '[data-cw]')].find(e => e.getAttribute(selectors.idAttribute ?? 'data-cw') === c.id);
    if (!el) throw new Error(`contract ${contract.id}: component ${c.id} was not found in the section`);
    if (el.parentElement !== section) throw new Error(`contract ${contract.id}: component ${c.id} is not a child of the section`);
    parts.set(c.id, el);
  }
  for (const child of section.children) {
    if ([...parts.values()].includes(child)) continue;
    const style = view.getComputedStyle(child);
    if (style.display !== 'none' && !['absolute', 'fixed'].includes(style.position)) throw new Error(`contract ${contract.id}: the section has a child in the flow that is not a declared component (${child.tagName.toLowerCase()})`);
  }
  const covers = [selectors.covers ?? []].flat().map(c => typeof c === 'string' ? {selector: c} : c);
  const states = new Map();   // every state the contract allows, by key
  for (const a of contract.arrangements) for (const s of statesOf(contract, a)) states.set(s.key, s);

  let active = false, sequence = 0, last = null, lastRunKey = '', frameRequest = 0, ownRuns = 0, fontsEpoch = 0, forget = false, asked = false;
  // Whether the reader has seen the page: yes, unless it is known not to be (see the header). A quiet start does
  // not move a page on a guess, so an answer of the page that fails counts as yes too.
  const seen = typeof quiet === 'function' ? () => { try { return Boolean(quiet()); } catch { return true; } }
    : () => root.visibilityState !== 'hidden';
  let cache = {key: '', base: null, needs: {}};
  const rejected = new Set(), savedStyle = new Map(), savedAttributes = new Map(), hadStyle = new Map();

  // ---- reading the environment ----------------------------------------------------------------------------

  function environment() {
    const doc = root.documentElement, viewport = {w: doc.clientWidth, h: doc.clientHeight};
    let top = 0, bottom = 0;
    for (const cover of covers) for (const el of root.querySelectorAll(cover.selector)) {
      const style = view.getComputedStyle(el), rect = el.getBoundingClientRect();
      if (style.display === 'none' || style.visibility === 'hidden' || !rect.width || !rect.height || !['fixed', 'sticky'].includes(style.position)) continue;
      const sticky = style.position === 'sticky', block = cover.block ?? rect.height;
      const edge = cover.edge ?? (sticky ? (style.top !== 'auto' ? 'top' : 'bottom') : rect.top + rect.height / 2 < viewport.h / 2 ? 'top' : 'bottom');
      if (edge === 'top') top = Math.max(top, (sticky ? parseFloat(style.top) || 0 : rect.top) + block);
      else bottom = Math.max(bottom, (sticky ? parseFloat(style.bottom) || 0 : viewport.h - rect.bottom) + block);
    }
    const rect = section.getBoundingClientRect(), documentTop = rect.top + view.scrollY;
    // A section that starts on the first screen is judged where the reader lands, at the top of the page.
    // Any other section is judged scrolled up to the covers.
    const shown = documentTop < viewport.h ? documentTop : top;
    const box = {w: round(rect.width), h: round(Math.max(0, viewport.h - bottom - shown))};
    const dependsOnBlock = contract.measurement?.viewportBlock === true;
    return {viewport, insets: {top: round(top), bottom: round(bottom)}, box,
      cacheKey: `${viewport.w}|${dependsOnBlock ? viewport.h : ''}|${box.w}|${fontsEpoch}`,
      runKey: `${viewport.w}x${viewport.h}|${box.w}x${box.h}|${fontsEpoch}`};
  }

  // ---- twins: hidden copies in which the content needs are measured ---------------------------------------

  function twin(options) {
    const t = section.cloneNode(false);
    // the twin keeps the section's id and the author's inline style, so the same rules apply; what the engine wrote is taken back
    for (const name of ['data-cw-arrangement', 'data-cw-status']) t.removeAttribute(name);
    for (const [property, [value, priority]] of savedStyle.get(section) ?? []) {
      if (value) t.style.setProperty(property, value, priority); else t.style.removeProperty(property);
    }
    t.setAttribute('aria-hidden', 'true'); t.setAttribute('inert', ''); t.setAttribute('data-cw-twin', '');
    if (options) {   // without options: the section in the page's own form, as it is shown while the engine is off
      t.setAttribute('data-cw-on', '');
      for (const dim of dims) if (dim.target === 'section') t.setAttribute(dim.attribute, options[dim.id]);
    }
    Object.assign(t.style, {visibility: 'hidden', pointerEvents: 'none', display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gridTemplateRows: 'none',
      gridTemplateAreas: 'none', gridAutoRows: 'auto', gap: '0px', alignItems: 'start', justifyItems: 'start', alignContent: 'start', minHeight: '0px', height: 'auto'});
    return t;
  }

  function copy(id, options, width) {
    const c = parts.get(id).cloneNode(true);
    // a copied radio button would take the checked state from the original of the same group; nothing in a copy takes the focus
    for (const el of [c, ...c.querySelectorAll('input[name], [autofocus]')]) {
      if (el.matches?.('input[type="radio"][name]')) el.removeAttribute('name');
      el.removeAttribute('autofocus');
    }
    if (options) for (const dim of dims) if (dim.target === id) c.setAttribute(dim.attribute, options[dim.id]);
    Object.assign(c.style, {gridColumn: '1', gridRow: 'auto', margin: '0px', alignSelf: 'start', justifySelf: 'start', minWidth: '0px', boxSizing: 'border-box',
      width: width === 'min' ? 'min-content' : `${width}px`});
    if (width === 'min') {
      Object.assign(c.style, {overflowWrap: 'normal', wordBreak: 'normal'});
      if (byId.get(id).noWrap) for (const el of c.querySelectorAll(byId.get(id).noWrap)) el.style.whiteSpace = 'nowrap';
    }
    return c;
  }

  /** Per state: the section's frame (padding and border), each part's narrowest width and its width per character. */
  function measureBase() {
    const twins = new Map(), probes = [];
    for (const state of states.values()) {
      if (!twins.has(state.section)) twins.set(state.section, {el: twin(state.options), seen: new Set()});
      const t = twins.get(state.section);
      for (const id of parts.keys()) {
        const key = partKey(state, id);
        if (t.seen.has(key)) continue;
        t.seen.add(key);
        const c = copy(id, state.options, 'min'), target = byId.get(id).measureOf ? c.querySelector(byId.get(id).measureOf) ?? c : c;
        const probe = root.createElement('span');
        probe.textContent = '0000000000';
        Object.assign(probe.style, {position: 'absolute', visibility: 'hidden', whiteSpace: 'nowrap'});
        target.append(probe); t.el.append(c);
        probes.push({key, c, probe});
      }
    }
    section.after(...[...twins.values()].map(t => t.el));
    const frames = {}, mins = {}, ch = {};
    for (const [key, t] of twins) {
      const s = view.getComputedStyle(t.el), px = name => parseFloat(s[name]) || 0;
      frames[key] = {top: px('paddingTop') + px('borderTopWidth'), right: px('paddingRight') + px('borderRightWidth'),
        bottom: px('paddingBottom') + px('borderBottomWidth'), left: px('paddingLeft') + px('borderLeftWidth')};
    }
    for (const p of probes) {
      ch[p.key] = round(p.probe.getBoundingClientRect().width / 10);
      mins[p.key] = Math.ceil(p.c.getBoundingClientRect().width);
    }
    for (const t of twins.values()) t.el.remove();
    return {frames, mins, ch};
  }

  /** The needs for a list of requests of the core: every copy is laid out in the same pass. */
  function measureNeeds(wanted) {
    const twins = new Map(), copies = [];
    for (const r of wanted) {
      if (!twins.has(r.section)) twins.set(r.section, twin(r.options));
      const c = copy(r.component, r.options, r.width);
      twins.get(r.section).append(c); copies.push({r, c});
    }
    section.after(...twins.values());
    const out = {};
    for (const {r, c} of copies) {
      const rect = c.getBoundingClientRect(), over = c.scrollWidth - c.clientWidth;
      const need = {w: round(rect.width), h: round(rect.height)};
      if (over > 1) { need.overflow = true; need.overflowBy = over; }
      const mustShow = byId.get(r.component).mustShow, target = mustShow ? c.querySelector(mustShow) : null;
      if (target) { const m = target.getBoundingClientRect(); need.must = {x: round(m.left - rect.left), y: round(m.top - rect.top), w: round(m.width), h: round(m.height)}; }
      const lines = byId.get(r.component).lines;
      if (lines) Object.assign(need, linesOf(lines === true ? c : c.querySelector(lines) ?? c));
      out[r.key] = need;
    }
    for (const t of twins.values()) t.remove();
    return out;
  }

  /** The lines of an element's text: how many, and how long the last one is relative to the longest. */
  function linesOf(el) {
    const range = root.createRange();
    range.selectNodeContents(el);
    const lines = [];
    for (const r of range.getClientRects()) {
      if (!r.width || !r.height) continue;
      const middle = r.top + r.height / 2, line = lines.find(l => middle > l.top && middle < l.bottom);
      if (line) { line.left = Math.min(line.left, r.left); line.right = Math.max(line.right, r.right); line.top = Math.min(line.top, r.top); line.bottom = Math.max(line.bottom, r.bottom); }
      else lines.push({top: r.top, bottom: r.bottom, left: r.left, right: r.right});
    }
    if (!lines.length) return {};
    lines.sort((a, b) => a.top - b.top);
    const widths = lines.map(l => l.right - l.left), longest = Math.max(...widths);
    return {lines: lines.length, lastLine: round(widths[widths.length - 1] / longest)};
  }

  // ---- writing ----------------------------------------------------------------------------------------------

  function setStyle(el, property, value) {
    if (!savedStyle.has(el)) { savedStyle.set(el, new Map()); hadStyle.set(el, el.hasAttribute('style')); }
    const saved = savedStyle.get(el);
    if (!saved.has(property)) saved.set(property, [el.style.getPropertyValue(property), el.style.getPropertyPriority(property)]);
    el.style.setProperty(property, value);
  }
  function setAttribute(el, name, value) {
    if (!savedAttributes.has(el)) savedAttributes.set(el, new Map());
    const saved = savedAttributes.get(el);
    if (!saved.has(name)) saved.set(name, el.getAttribute(name));
    el.setAttribute(name, value);
  }
  function clear() {
    for (const [el, saved] of savedStyle) {
      for (const [property, [value, priority]] of saved) {
        if (value) el.style.setProperty(property, value, priority); else el.style.removeProperty(property);
      }
      // No empty attribute is left where there was none. Reading it first matters: Chromium writes the attribute
      // lazily, and removing it before it was written leaves style="" behind.
      if (!hadStyle.get(el) && !el.style.length && el.getAttribute('style') !== null) el.removeAttribute('style');
    }
    for (const [el, saved] of savedAttributes) for (const [name, value] of saved) {
      if (value === null) el.removeAttribute(name); else el.setAttribute(name, value);
    }
    savedStyle.clear(); savedAttributes.clear(); hadStyle.clear();
  }

  /** The page's own CSS again, with the status of the run on the section. */
  function baseline(status) {
    clear();
    setAttribute(section, 'data-cw-status', status);
  }

  function apply(result) {
    const grid = result.geometry.grid;
    for (const [property, value] of [['display', 'grid'], ['grid-template-areas', 'none'], ['gap', '0px'], ['align-items', 'start'], ['justify-items', 'stretch'],
      ['align-content', 'start'], ['justify-content', 'stretch'],
      ['grid-template-columns', grid.columns.map(c => `minmax(0,${c}fr)`).join(' ')],
      ['grid-template-rows', grid.rows.map(r => `minmax(${r}px,auto)`).join(' ')]]) setStyle(section, property, value);
    setAttribute(section, 'data-cw-on', '');
    setAttribute(section, 'data-cw-arrangement', result.candidate.arrangement);
    setAttribute(section, 'data-cw-status', result.status);
    for (const dim of dims) setAttribute(dim.target === 'section' ? section : parts.get(dim.target), dim.attribute, result.candidate.options[dim.id]);
    for (const [id, el] of parts) {
      const place = grid.place[id];
      for (const [property, value] of [['grid-column', `${place.column[0]} / ${place.column[1]}`], ['grid-row', `${place.row[0]} / ${place.row[1]}`],
        ['margin', '0px'], ['align-self', place.align ?? 'start'], ['justify-self', 'stretch'], ['min-width', '0px']]) setStyle(el, property, value);
    }
  }

  // ---- checking what is on the page --------------------------------------------------------------------------

  /**
   * The rendered section as it is now, engine on or off: where every part is, how far what has to be visible
   * sticks out of the visible box (the same measure the solver uses; hidden and clipped say on which side),
   * whether parts overlap, and in which order the parts are read from their places.
   * @param {Set<string>} [released] mandatory components a relaxation has released
   */
  function inspect(released = new Set()) {
    const env = environment(), origin = section.getBoundingClientRect();
    const relative = r => ({x: round(r.left - origin.left), y: round(r.top - origin.top), w: round(r.width), h: round(r.height)});
    const out = {viewport: env.viewport, insets: env.insets, box: env.box, height: round(origin.height), parts: {}, overlaps: [], order: [], orderIndex: 0, inversions: [], ok: true};
    for (const [id, el] of parts) {
      const c = byId.get(id), rect = relative(el.getBoundingClientRect());
      const must = relative(((c.mustShow && el.querySelector(c.mustShow)) || el).getBoundingClientRect());
      const hidden = round(Math.min(must.h, Math.max(0, must.y + must.h - env.box.h)));
      const clipped = round(Math.max(0, must.x + must.w - env.box.w, -must.x));
      const out_ = round(outside(must, env.box));
      out.parts[id] = {rect, must, hidden, clipped, outside: out_, mandatory: c.mandatory};
      if (c.mandatory && !released.has(id) && out_ > RENDER_TOLERANCE) out.ok = false;
    }
    const ids = [...parts.keys()];
    for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
      if (overlapArea(out.parts[ids[i]].rect, out.parts[ids[j]].rect) > 1) { out.overlaps.push([ids[i], ids[j]]); out.ok = false; }
    }
    const shown = Object.fromEntries(ids.filter(id => out.parts[id].rect.w > 0 && out.parts[id].rect.h > 0).map(id => [id, out.parts[id].rect]));
    out.order = readingOrder(shown, {rtl: view.getComputedStyle(section).direction === 'rtl'});
    // Against the permitted orders, not against the one the solver predicted: every one of them is an order the author accepts.
    const read = nearestOrder(ordersOf(contract), out.order);
    out.inversions = read.inversions; out.orderIndex = read.inversions.length ? null : read.index;
    if (out.inversions.length) out.ok = false;
    return out;
  }

  /**
   * The page's own layout as it is rendered, held to the rules of the solver as far as a rendered page shows them:
   * the check of inspect, every mandatory part shown, no part wider than its box, and no part narrower than its
   * minimum (the declared minInline, and its narrowest width in the page's own form, measured in a twin the way
   * the minimums of the engine's forms are measured: noWrap counts).
   */
  function ownLayout() {
    const check = inspect(), started = view.performance.now();
    const spills = [...parts].filter(([, el]) => el.scrollWidth - el.clientWidth > 1).map(([id]) => id);
    const missing = [...parts.keys()].filter(id => byId.get(id).mandatory && !(check.parts[id].rect.w > 0 && check.parts[id].rect.h > 0));
    const t = twin(null), copies = [...parts.keys()].map(id => [id, copy(id, null, 'min')]);
    t.append(...copies.map(([, c]) => c)); section.after(t);
    const narrow = copies.filter(([id, c]) => check.parts[id].rect.w > 0 && check.parts[id].rect.w + 0.5 < Math.max(c.getBoundingClientRect().width, byId.get(id).minInline ?? 0)).map(([id]) => id);
    t.remove();
    return {check, ok: check.ok && !spills.length && !missing.length && !narrow.length, measureMs: view.performance.now() - started, measuredNow: copies.length};
  }

  // ---- the loop ----------------------------------------------------------------------------------------------

  /** @param {boolean} force run although the surroundings are the same  @param {boolean} free somebody asked for this run */
  function run(force = false, free = false) {
    if (!active) return;
    const env = environment();
    if (!force && env.runKey === lastRunKey) return;
    const started = view.performance.now();
    let outcome;
    try { outcome = attempt(env, free); }
    catch (error) {
      // whatever went wrong, the page gets its own CSS back and the result says what happened
      try { baseline('error'); } catch { /* the section is gone: nothing left to restore */ }
      outcome = {result: {status: 'error', candidate: null, geometry: null, violations: [], relaxed: [], error: String(error?.message ?? error)}, check: null, env, measureMs: 0, measuredNow: 0};
    }
    lastRunKey = environment().runKey;   // what is there after writing: a notice about our own change starts no new run
    last = {...outcome.result, sequence: ++sequence, verified: outcome.check ? outcome.check.ok : null, rejected: [...rejected], check: outcome.check,
      own: outcome.own ?? {shifts: 0, chase: false},   // how often the write changed the surroundings, and whether two widths chased each other
      environment: {viewport: outcome.env.viewport, insets: outcome.env.insets, box: outcome.env.box},
      timing: {measureMs: round(outcome.measureMs), totalMs: round(view.performance.now() - started), measuredNow: outcome.measuredNow, measuredKept: Object.keys(cache.needs).length}};
    onResult(last);
  }

  function attempt(first, free = false) {
    let env = first, forCore = null, measureMs = 0, measuredNow = 0, result, check = null, tries = 0, settled = false, chased = false;
    if (env.runKey !== lastRunKey) rejected.clear();
    if (!(env.box.w > 0)) { baseline('not-rendered'); return {result: {status: 'not-rendered', candidate: null, geometry: null, violations: [], relaxed: []}, check, env, measureMs, measuredNow}; }
    // Quiet start: nobody asked for this run and the reader has seen the page.
    const gentle = Boolean(quiet) && !free && seen();
    if (gentle && !last?.candidate) {
      clear();   // nothing of the engine is on the page (and if a failed run left something, it goes now): what is read next is the page's own layout
      const own = ownLayout();
      measureMs += own.measureMs; measuredNow += own.measuredNow;
      if (own.ok) { baseline('kept'); return {result: {status: 'kept', candidate: null, geometry: null, violations: [], relaxed: []}, check: own.check, env, measureMs, measuredNow}; }
    }
    const hold = gentle && last?.candidate ? last.candidate.key : null;
    const prepare = () => {
      const started = view.performance.now();
      if (env.cacheKey !== cache.key) cache = {key: env.cacheKey, base: null, needs: {}};
      if (!cache.base) cache.base = measureBase();
      forCore = {box: env.box, ...cache.base};
      const wanted = requests(contract, profile, forCore).filter(r => !(r.key in cache.needs));
      if (wanted.length) Object.assign(cache.needs, measureNeeds(wanted));
      measuredNow += wanted.length; measureMs += view.performance.now() - started;
    };
    prepare();

    // The advantage of what is shown is for continuity while a window is resized. After a change of fonts the
    // first choice was made on other measurements, so it gets no advantage: the result at load does not depend on timing.
    const previous = last?.candidate && !forget ? {key: last.candidate.key, arrangement: last.candidate.arrangement, state: last.candidate.state} : null;
    forget = false;
    const met = new Set([env.runKey]);
    for (;;) {
      result = solve(contract, profile, forCore, cache.needs, previous, {exclude: rejected, hold});
      if (!result.candidate) {
        // nothing to show: either the contract cannot be met here and no fallback can be laid out, or the page contradicted every candidate
        if (result.status === 'exhausted') result = {...result, status: 'unverified'};
        baseline(result.status);
        break;
      }
      apply(result);
      if (!settled) {
        const now = environment();
        if (now.runKey !== env.runKey) {   // the write changed the surroundings: a scrollbar came or went
          const chase = met.has(now.runKey) || met.size >= 3;
          met.add(now.runKey);
          if (chase) { settled = true; chased = true; }
          if (!chase || now.box.w < env.box.w) { env = now; rejected.clear(); tries = 0; prepare(); continue; }
        }
      }
      const released = new Set((contract.relaxations ?? []).filter(r => result.relaxed.includes(r.id)).flatMap(r => r.release));
      check = inspect(released);
      if (check.ok || result.status === 'unsatisfiable') break;
      rejected.add(result.candidate.key);   // the page disagreed with the prediction: this candidate is out here
      if (++tries >= 4) { baseline('unverified'); result = {...result, status: 'unverified', candidate: null, geometry: null}; break; }   // check stays: it says what the page contradicted
    }
    return {result, check, env, measureMs, measuredNow, own: {shifts: met.size - 1, chase: chased}};
  }

  function schedule() {
    if (frameRequest || !active) return;
    frameRequest = view.requestAnimationFrame(() => { frameRequest = 0; const free = asked; asked = false; run(false, free); });
  }
  // The reader changed the window: a new choice is expected. Only while the engine is on: a resize before on() asks for nothing.
  const onResize = () => { ownRuns = 0; if (!active) return; asked = true; schedule(); };
  // A change of the surroundings that is not a window resize (a scrollbar that appears, a cover that changes):
  // followed a few times, then left alone until the next real resize, so that two states cannot chase each other.
  const observer = new view.ResizeObserver(() => { if (ownRuns++ < 3) schedule(); });
  view.addEventListener('resize', onResize);
  if (section.parentElement) observer.observe(section.parentElement);
  for (const cover of covers) for (const el of root.querySelectorAll(cover.selector)) observer.observe(el);
  const onFonts = () => { fontsEpoch++; forget = true; ownRuns = 0; schedule(); };
  root.fonts?.addEventListener?.('loadingdone', onFonts);
  view.addEventListener('load', onFonts);

  return {
    on() { if (active) return; active = true; lastRunKey = ''; asked = false; run(true); },
    off() { if (!active) return; active = false; asked = false; clear(); last = null; lastRunKey = ''; },
    refresh() { cache = {key: '', base: null, needs: {}}; run(true, true); },   // the page asks for a new choice
    inspect: () => inspect(),
    destroy() {
      this.off(); observer.disconnect(); view.removeEventListener('resize', onResize); view.removeEventListener('load', onFonts);
      root.fonts?.removeEventListener?.('loadingdone', onFonts);
      if (frameRequest) view.cancelAnimationFrame(frameRequest);
    },
    get active() { return active; },
    get result() { return last; },
  };
}
