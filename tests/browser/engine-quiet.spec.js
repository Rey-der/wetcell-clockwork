// Browser tests of the quiet start: an engine that runs after the reader has seen the page changes as little
// as the rules allow. Blocks of fixed height stand in for content, so nothing here depends on a font.
import {test, expect} from '@playwright/test';

const FIXTURE = '/tests/browser/fixtures/adapter.html';
const block = (id, height, extra = '') => `<div data-cw="${id}" style="height:${height}px" ${extra}></div>`;
const COLUMN = {id: 'column', tree: {stack: ['a', 'b']}}, ROW = {id: 'row', tree: {row: ['a', 'b'], splits: ['1:1']}};
const contractOf = (mandatory, extra = {}) => ({schema: 'cw/contract@1', id: 'fixture',
  components: ['a', 'b'].map(id => ({id, priority: 1, mandatory: mandatory.includes(id)})), readingOrder: ['a', 'b'],
  spacing: {row: 16, column: 24}, arrangements: [COLUMN, ROW], ...extra});

async function open(page, {html, css = '', width = 1000, height = 600}) {
  await page.setViewportSize({width, height});
  await page.goto(FIXTURE);
  await page.waitForFunction(() => window.cw);
  await page.evaluate(({html, css}) => { document.getElementById('extra').textContent = css; document.getElementById('stage').innerHTML = html; }, {html, css});
}
/**
 * Mount and switch on. quiet: 'off' (the default of the engine), 'paint' (quiet: true, the browser's paint record
 * decides), 'seen' or 'unseen' (a function that reads window.seen, which a test may change later).
 */
const start = (page, contract, quiet, weights = null) => page.evaluate(({contract, quiet, weights}) => {
  window.results = []; window.seen = quiet === 'seen';
  const option = quiet === 'off' ? false : quiet === 'paint' ? true : () => window.seen;
  const profile = weights ? {...window.cw.DEFAULT_PROFILE, weights} : window.cw.DEFAULT_PROFILE;
  window.engine = window.cw.mount({contract, profile, quiet: option, onResult: result => window.results.push(result)});
  window.engine.on();
  return window.engine.result;
}, {contract, quiet, weights});
const settle = page => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 40)))));
const state = page => page.evaluate(() => {
  const section = document.querySelector('[data-cw-section]');
  return {style: section.getAttribute('style'), on: section.hasAttribute('data-cw-on'), status: section.getAttribute('data-cw-status'),
    arrangement: section.getAttribute('data-cw-arrangement'), twins: document.querySelectorAll('[data-cw-twin]').length,
    rects: [...section.querySelectorAll(':scope > [data-cw]')].map(e => { const r = e.getBoundingClientRect(); return [e.getAttribute('data-cw'), r.left, r.top, r.width, r.height]; })};
});
const last = page => page.evaluate(() => window.engine.result);

const FITS = `<section data-cw-section>${block('a', 150)}${block('b', 150)}</section>`;           // the page's own stack keeps every rule
const HIDES = `<section data-cw-section>${block('a', 500)}${block('b', 300)}</section>`;          // b ends below the visible box
const BAR = height => `<div id="bar" style="position:fixed;left:0;right:0;bottom:0;height:${height}px"></div>`;

test.describe('quiet start', () => {
  test('the fixture page has a paint on record when a test mounts the engine', async ({page}) => {
    await open(page, {html: FITS});
    await settle(page);
    expect(await page.evaluate(() => performance.getEntriesByType('paint').length)).toBeGreaterThan(0);
  });

  test('seen and lawful: the page\'s own layout stays, nothing is measured, solved or styled', async ({page}) => {
    for (const quiet of ['seen', 'paint']) {
      await open(page, {html: FITS});
      await settle(page);
      const before = await state(page);
      const result = await start(page, contractOf(['a', 'b']), quiet);
      expect([result.status, result.candidate, result.geometry, result.verified], quiet).toEqual(['kept', null, null, true]);
      expect(result.timing.measuredNow, 'no twin was measured').toBe(0);
      expect(result.check.ok).toBe(true);
      const after = await state(page);
      expect(after.rects, 'nothing moved').toEqual(before.rects);
      expect([after.style, after.on, after.arrangement, after.status, after.twins]).toEqual([null, false, null, 'kept', 0]);
      await page.evaluate(() => window.engine.off());
      expect((await state(page)).status, 'off() takes the status back').toBeNull();
    }
  });

  test('without quiet, and before the reader has seen the page, the engine arranges as before', async ({page}) => {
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
    // high, b may scroll. The window is not resized, so the reader did not ask for anything. The row has a cost:
    // with these weights the stack is the better choice while it fits (580), and the row once it does not (200).
    const contract = contractOf(['a'], {selectors: {covers: ['#bar']}, arrangements: [COLUMN, {...ROW, cost: 0.3}]});
    const weights = {visible: 0, fit: 2, measure: 0, wrap: 0, balance: 0, fill: 0, comfort: 1};
    const grow = async () => { await page.evaluate(() => { document.getElementById('bar').style.height = '400px'; }); await settle(page); };
    const shown = {};
    for (const quiet of ['off', 'seen-later']) {
      await open(page, {html: FITS + BAR(20)});
      await settle(page);
      const first = await start(page, contract, quiet === 'off' ? 'off' : 'unseen', weights);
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
    const contract = contractOf(['a', 'b'], {selectors: {covers: ['#bar']}, arrangements: [COLUMN, {...ROW, cost: 0.3}]});
    await open(page, {html: FITS + BAR(20)});
    await settle(page);
    const first = await start(page, contract, 'unseen', {visible: 0, fit: 2, measure: 0, wrap: 0, balance: 0, fill: 0, comfort: 1});
    expect(first.candidate.arrangement).toBe('column');
    await page.evaluate(() => { window.seen = true; document.getElementById('bar').style.height = '400px'; });
    await settle(page);
    const second = await last(page);
    expect([second.environment.box.h, second.status, second.candidate.arrangement, second.verified]).toEqual([200, 'satisfiable', 'row', true]);
    expect(second.held, 'it was asked to stay and could not').toBe(false);
  });
});
