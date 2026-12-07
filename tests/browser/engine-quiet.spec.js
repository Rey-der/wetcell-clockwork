// Browser tests of the quiet start: an engine that runs after the reader has seen the page changes as little
// as the rules allow. Blocks of fixed height stand in for content, so nothing here depends on a font.
// The cases from "a part below its minimum width" on are findings of a second check of the first version (7 Dec 2026).
import {test, expect} from '@playwright/test';

const FIXTURE = '/tests/browser/fixtures/adapter.html';
const block = (id, height, extra = '') => `<div data-cw="${id}" style="height:${height}px" ${extra}></div>`;
const COLUMN = {id: 'column', tree: {stack: ['a', 'b']}}, ROW = {id: 'row', tree: {row: ['a', 'b'], splits: ['1:1']}};
const contractOf = (mandatory, extra = {}) => ({schema: 'cw/contract@1', id: 'fixture',
  components: ['a', 'b'].map(id => ({id, priority: 1, mandatory: mandatory.includes(id)})), readingOrder: ['a', 'b'],
  spacing: {row: 16, column: 24}, arrangements: [COLUMN, ROW], ...extra});
// With these weights and a cost on the row, the stack is the better choice while it fits and the row once it does not.
const PREFER_STACK = {visible: 0, fit: 2, measure: 0, wrap: 0, balance: 0, fill: 0, comfort: 1}, COSTLY_ROW = [COLUMN, {...ROW, cost: 0.3}];

async function open(page, {html, css = '', width = 1000, height = 600}) {
  await page.setViewportSize({width, height});
  await page.goto(FIXTURE);
  await page.waitForFunction(() => window.cw);
  await page.evaluate(({html, css}) => { document.getElementById('extra').textContent = css; document.getElementById('stage').innerHTML = html; }, {html, css});
}
/**
 * Mount and, unless on is false, switch on. quiet: 'off' (the default of the engine), 'on' (quiet: true),
 * 'seen' or 'unseen' (a function that reads window.seen, which a test may change later), 'broken' (a function that throws).
 */
const start = (page, contract, quiet, {weights = null, on = true} = {}) => page.evaluate(({contract, quiet, weights, on}) => {
  window.results = []; window.seen = quiet === 'seen';
  const option = quiet === 'off' ? false : quiet === 'on' ? true : quiet === 'broken' ? () => { throw new Error('boom'); } : () => window.seen;
  const profile = weights ? {...window.cw.DEFAULT_PROFILE, weights} : window.cw.DEFAULT_PROFILE;
  window.engine = window.cw.mount({contract, profile, quiet: option, onResult: result => window.results.push(result)});
  if (on) window.engine.on();
  return window.engine.result;
}, {contract, quiet, weights, on});
const settle = page => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 40)))));
const state = page => page.evaluate(() => {
  const section = document.querySelector('[data-cw-section]');
  return {style: section.getAttribute('style'), on: section.hasAttribute('data-cw-on'), status: section.getAttribute('data-cw-status'),
    arrangement: section.getAttribute('data-cw-arrangement'), twins: document.querySelectorAll('[data-cw-twin]').length,
    rects: [...section.querySelectorAll(':scope > [data-cw]')].map(e => { const r = e.getBoundingClientRect(); return [e.getAttribute('data-cw'), r.left, r.top, r.width, r.height]; })};
});
const last = page => page.evaluate(() => window.engine.result);
/** A notice nobody asked for: the page's load event, as the engine hears it when resources and fonts are in. */
const notice = async page => { await page.evaluate(() => window.dispatchEvent(new Event('load'))); await settle(page); };

const FITS = `<section data-cw-section>${block('a', 150)}${block('b', 150)}</section>`;           // the page's own stack keeps every rule
const HIDES = `<section data-cw-section>${block('a', 500)}${block('b', 300)}</section>`;          // b ends below the visible box
const BAR = height => `<div id="bar" style="position:fixed;left:0;right:0;bottom:0;height:${height}px"></div>`;

test.describe('quiet start', () => {
  test('seen and lawful: the page\'s own layout stays, nothing is solved or styled', async ({page}) => {
    for (const quiet of ['seen', 'on']) {
      await open(page, {html: FITS});
      await settle(page);
      const before = await state(page);
      const result = await start(page, contractOf(['a', 'b']), quiet);
      expect([result.status, result.candidate, result.geometry, result.verified], quiet).toEqual(['kept', null, null, true]);
      expect(result.timing.measuredNow, 'only the narrowest width of each part was measured').toBe(2);
      expect(result.check.ok).toBe(true);
      const after = await state(page);
      expect(after.rects, 'nothing moved').toEqual(before.rects);
      expect([after.style, after.on, after.arrangement, after.status, after.twins]).toEqual([null, false, null, 'kept', 0]);
      await page.evaluate(() => window.engine.off());
      expect((await state(page)).status, 'off() takes the status back').toBeNull();
    }
  });

  test('quiet: true does not guess: a visible page is seen at once, also in the task that filled it', async ({page}) => {
    // No frame can have shown this content, and the browser has no paint on record for the empty page: an engine
    // that asked the paint record would call the page unseen here, and would do the same a few frames after a paint.
    await page.setViewportSize({width: 1000, height: 600});
    await page.goto(FIXTURE);
    await page.waitForFunction(() => window.cw);
    const status = await page.evaluate(({html, contract}) => {
      document.getElementById('stage').innerHTML = html;
      const engine = window.cw.mount({contract, quiet: true});
      engine.on();
      return engine.result.status;
    }, {html: FITS, contract: contractOf(['a', 'b'])});
    expect(status).toBe('kept');
  });

  test('a document that is hidden counts as unseen: the engine chooses, nobody is looking', async ({page}) => {
    await open(page, {html: FITS});
    await settle(page);
    const status = await page.evaluate(contract => {
      Object.defineProperty(document, 'visibilityState', {value: 'hidden', configurable: true});   // a background tab or a prerendered page
      const engine = window.cw.mount({contract, quiet: true});
      engine.on();
      return engine.result.status;
    }, contractOf(['a', 'b']));
    expect(status).toBe('satisfiable');
  });

  test('a script that holds the first frame back knows that nothing was shown: free first, quiet afterwards', async ({page}) => {
    // The pattern of src/dom/seen.js. held.html loads the engine with blocking="render", held-plain.html without it.
    await page.setViewportSize({width: 1000, height: 600});
    await page.goto('/tests/browser/fixtures/held.html');
    await page.waitForFunction(() => window.first);
    test.skip(!(await page.evaluate(() => 'blocking' in HTMLScriptElement.prototype)), 'this browser does not know blocking="render"');
    const held = await page.evaluate(() => ({held: window.held, frames: window.framesAtFirstRun, status: window.first.status, key: window.first.candidate?.key}));
    expect([held.held, held.frames], 'the browser ran no animation frame before the script had run').toEqual([true, 0]);
    expect(held.status, 'unseen: the engine chooses').toBe('satisfiable');
    await notice(page);   // the reader has seen the page by now: what is shown stays
    const later = await last(page);
    expect(await page.evaluate(() => window.results.length)).toBeGreaterThanOrEqual(2);
    expect([later.candidate.key, later.held]).toEqual([held.key, true]);

    await page.goto('/tests/browser/fixtures/held-plain.html');
    await page.waitForFunction(() => window.first);
    const plain = await page.evaluate(() => ({held: window.held, status: window.first.status}));
    expect([plain.held, plain.status], 'loaded like any other module: nothing is known, the page is left alone').toEqual([false, 'kept']);
  });

  test('renderHeld finds the script by its own address and only with blocking="render"', async ({page}) => {
    await open(page, {html: FITS});
    test.skip(!(await page.evaluate(() => 'blocking' in HTMLScriptElement.prototype)), 'this browser does not know blocking="render"');
    const answers = await page.evaluate(() => {
      const add = (src, blocking) => { const s = document.createElement('script'); s.type = 'module'; s.setAttribute('src', src); if (blocking != null) s.setAttribute('blocking', blocking); document.head.append(s); };
      add('/tests/browser/fixtures/none-a.js', 'render'); add('/tests/browser/fixtures/none-b.js', null); add('/tests/browser/fixtures/none-c.js', 'something-else');
      const at = name => new URL(`/tests/browser/fixtures/${name}`, location.href).href;
      return [window.cw.renderHeld(at('none-a.js')), window.cw.renderHeld('/tests/browser/fixtures/none-a.js'), window.cw.renderHeld(at('none-b.js')), window.cw.renderHeld(at('none-c.js')), window.cw.renderHeld(at('missing.js')), window.cw.renderHeld('::not a url::')];
    });
    expect(answers).toEqual([true, true, false, false, false, false]);
  });

  test('without quiet, and while the page is unseen, the engine arranges as before', async ({page}) => {
    const choices = [];
    for (const quiet of ['off', 'unseen']) {
      await open(page, {html: FITS});
      await settle(page);
      const result = await start(page, contractOf(['a', 'b']), quiet);
      expect(result.status, quiet).toBe('satisfiable');
      expect((await state(page)).on).toBe(true);
      choices.push(result.candidate.key);
    }
    expect(choices[1], 'an unseen page gets the choice of the default mode').toBe(choices[0]);
  });

  test('seen, but the page\'s own layout hides a mandatory part: the engine repairs it', async ({page}) => {
    await open(page, {html: HIDES});
    await settle(page);
    const result = await start(page, contractOf(['a', 'b']), 'seen');
    expect([result.status, result.candidate.arrangement, result.verified]).toEqual(['satisfiable', 'row', true]);
    expect((await state(page)).arrangement).toBe('row');
    // the same page with b free to scroll: nothing is broken, so nothing is moved
    await open(page, {html: HIDES});
    await settle(page);
    expect((await start(page, contractOf(['a']), 'seen')).status).toBe('kept');
  });

  test('seen: a part that spills over its box, or a mandatory part the page does not show, is not "kept"', async ({page}) => {
    const spill = `<section data-cw-section><div data-cw="a" style="height:100px;overflow:hidden"><div style="width:3000px;height:10px"></div></div>${block('b', 100)}</section>`;
    const gone = `<section data-cw-section>${block('a', 100)}<div data-cw="b" style="display:none"></div></section>`;
    for (const html of [spill, gone]) {
      await open(page, {html});
      await settle(page);
      const result = await start(page, contractOf(['a', 'b'], {fallback: {arrangement: 'column'}}), 'seen');
      expect(result.status).not.toBe('kept');
    }
  });

  test('after "kept", a resize by the reader and a refresh() by the page let the engine choose', async ({page}) => {
    await open(page, {html: FITS});
    await settle(page);
    expect((await start(page, contractOf(['a', 'b']), 'seen')).status).toBe('kept');
    await page.setViewportSize({width: 900, height: 600});
    await settle(page);
    const resized = await last(page);
    expect([resized.status, resized.verified]).toEqual(['satisfiable', true]);
    expect((await state(page)).on).toBe(true);

    await open(page, {html: FITS});
    await settle(page);
    expect((await start(page, contractOf(['a', 'b']), 'seen')).status).toBe('kept');
    const refreshed = await page.evaluate(() => { window.engine.refresh(); return window.engine.result; });
    expect([refreshed.status, refreshed.verified]).toEqual(['satisfiable', true]);
  });

  test('seen: a change nobody asked for does not exchange the arrangement that is shown while it is feasible', async ({page}) => {
    // A bar at the bottom grows: the visible box shrinks from 580 to 200 pixels. a is mandatory and 150 pixels
    // high, b may scroll. The window is not resized, so the reader did not ask for anything.
    const contract = contractOf(['a'], {selectors: {covers: ['#bar']}, arrangements: COSTLY_ROW});
    const grow = async () => { await page.evaluate(() => { document.getElementById('bar').style.height = '400px'; }); await settle(page); };
    const shown = {};
    for (const quiet of ['off', 'seen-later']) {
      await open(page, {html: FITS + BAR(20)});
      await settle(page);
      const first = await start(page, contract, quiet === 'off' ? 'off' : 'unseen', {weights: PREFER_STACK});
      expect([first.environment.box.h, first.candidate.arrangement]).toEqual([580, 'column']);
      if (quiet !== 'off') await page.evaluate(() => { window.seen = true; });
      await grow();
      const second = await last(page);
      expect(second.environment.box.h, 'the run after the change happened').toBe(200);
      expect(second.verified).toBe(true);
      shown[quiet] = {first: first.candidate.key, second: second.candidate.key, held: second.held, best: second.ranking[0].key};
    }
    expect(shown['seen-later'].first, 'both start from the free choice').toBe(shown.off.first);
    expect(shown.off.second, 'the case is only a test if the free choice changes').not.toBe(shown.off.first);
    expect(shown.off.second.startsWith('row')).toBe(true);
    expect([shown['seen-later'].second, shown['seen-later'].held]).toEqual([shown['seen-later'].first, true]);
    expect(shown['seen-later'].best, 'the result still names what would have been chosen').toBe(shown.off.second);
  });

  test('seen: an arrangement that no longer keeps the rules is exchanged although it is shown', async ({page}) => {
    // The same case with b mandatory too: at 200 pixels the stack hides it, the row shows both.
    const contract = contractOf(['a', 'b'], {selectors: {covers: ['#bar']}, arrangements: COSTLY_ROW});
    await open(page, {html: FITS + BAR(20)});
    await settle(page);
    const first = await start(page, contract, 'unseen', {weights: PREFER_STACK});
    expect(first.candidate.arrangement).toBe('column');
    await page.evaluate(() => { window.seen = true; document.getElementById('bar').style.height = '400px'; });
    await settle(page);
    const second = await last(page);
    expect([second.environment.box.h, second.status, second.candidate.arrangement, second.verified]).toEqual([200, 'satisfiable', 'row', true]);
    expect(second.held, 'it was asked to stay and could not').toBe(false);
  });

  test('seen: a part below its minimum width is not "kept": the declared minimum and the width without a forbidden line break count', async ({page}) => {
    const withMin = minInline => { const c = contractOf(['a', 'b'], {fallback: {arrangement: 'column'}}); c.components[0].minInline = minInline; return c; };
    for (const [minInline, expected] of [[400, false], [200, true]]) {
      await open(page, {html: FITS, css: '[data-cw-section] { width: 300px; }'});
      await settle(page);
      const result = await start(page, withMin(minInline), 'seen');
      expect(result.status === 'kept', `declared minimum ${minInline} at 300 pixels`).toBe(expected);
    }
    // a label that must stay on one line: the page breaks it at 80 pixels, nothing spills
    const label = width => `<section data-cw-section style="width:${width}px"><div data-cw="a"><span class="nw">one label that must not break</span></div>${block('b', 60)}</section>`;
    const noWrap = contractOf(['a', 'b'], {fallback: {arrangement: 'column'}}); noWrap.components[0].noWrap = '.nw';
    for (const [width, expected] of [[80, false], [600, true]]) {
      await open(page, {html: label(width)});
      await settle(page);
      const result = await start(page, noWrap, 'seen');
      expect(result.status === 'kept', `the label at ${width} pixels`).toBe(expected);
      expect((await state(page)).twins).toBe(0);
    }
  });

  test('a resize before on() asks for nothing: the first notice after a quiet start still leaves the page alone', async ({page}) => {
    await open(page, {html: FITS});
    await settle(page);
    await start(page, contractOf(['a', 'b']), 'seen', {on: false});
    await page.setViewportSize({width: 900, height: 600});   // the engine is mounted but off
    await settle(page);
    const before = await state(page);
    expect(await page.evaluate(() => { window.engine.on(); return window.engine.result.status; })).toBe('kept');
    await notice(page);
    const after = await last(page);
    expect(await page.evaluate(() => window.results.length), 'the notice led to a run').toBeGreaterThanOrEqual(2);
    expect(after.status).toBe('kept');
    expect((await state(page)).rects, 'nothing moved').toEqual(before.rects);
    // the same after off(): a resize while the engine is off does not carry over to the next on()
    await page.evaluate(() => window.engine.off());
    await page.setViewportSize({width: 950, height: 600});
    await settle(page);
    expect(await page.evaluate(() => { window.engine.on(); return window.engine.result.status; })).toBe('kept');
    await notice(page);
    expect((await last(page)).status).toBe('kept');
  });

  test('a page\'s own answer that fails counts as seen: the page is left alone and no error is reported', async ({page}) => {
    await open(page, {html: FITS});
    await settle(page);
    const result = await start(page, contractOf(['a', 'b']), 'broken');
    expect([result.status, result.error]).toEqual(['kept', undefined]);
  });
});
