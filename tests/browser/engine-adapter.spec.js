// Browser tests of the adapter on a bare fixture page: the points an independent review of the first adapter
// raised (7 Dec 2026). Blocks of fixed height stand in for content, so nothing here depends on a font.
import {test, expect, chromium} from '@playwright/test';

const FIXTURE = '/tests/browser/fixtures/adapter.html';
const block = (id, height, extra = '') => `<div data-cw="${id}" style="height:${height}px" ${extra}></div>`;
const parts = ids => ids.map(id => ({id, priority: 1, mandatory: false}));
const contractOf = (ids, arrangements, extra = {}) => ({schema: 'cw/contract@1', id: 'fixture', components: parts(ids), readingOrder: ids, spacing: {row: 16, column: 24}, arrangements, ...extra});

async function open(page, {html, css = '', width = 1000, height = 600}) {
  await page.setViewportSize({width, height});
  await page.goto(FIXTURE);
  await page.waitForFunction(() => window.cw);
  await page.evaluate(({html, css}) => { document.getElementById('extra').textContent = css; document.getElementById('stage').innerHTML = html; }, {html, css});
}
/** Mount and switch on; every result is kept in window.results. */
const start = (page, contract) => page.evaluate(contract => {
  window.results = [];
  window.engine = window.cw.mount({contract, onResult: result => window.results.push(result)});
  window.engine.on();
  return window.engine.result;
}, contract);
const settle = page => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 40)))));
const rendered = page => page.evaluate(() => {
  const section = document.querySelector('[data-cw-section]'), origin = section.getBoundingClientRect();
  return Object.fromEntries([...section.querySelectorAll(':scope > [data-cw]')].map(e => { const r = e.getBoundingClientRect(); return [e.getAttribute('data-cw'), {x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height}]; }));
});
const twins = page => page.evaluate(() => document.querySelectorAll('[data-cw-twin]').length);

function expectAsPredicted(result, rects) {
  for (const [id, item] of Object.entries(result.geometry.items)) {
    for (const key of ['x', 'y', 'w', 'h']) expect(Math.abs(rects[id][key] - item.cell[key]), `${id}.${key}: page ${rects[id][key]}, solver ${item.cell[key]}`).toBeLessThanOrEqual(1);
  }
}

test.describe('adapter on the fixture page', () => {
  test('the twin is measured under the rules of the section: its id and the author\'s inline style count', async ({page}) => {
    await open(page, {
      css: '#hero { padding: 40px 30px; } #hero > #first { height: 120px !important; }',
      html: `<section id="hero" data-cw-section style="border-left: 10px solid #000">${block('a', 50, 'id="first"')}${block('b', 60)}</section>`,
    });
    const result = await start(page, contractOf(['a', 'b'], [{id: 'column', tree: {stack: ['a', 'b']}}]));
    expect(result.status).toBe('satisfiable');
    expect(result.geometry.frame).toEqual({top: 40, right: 30, bottom: 40, left: 40});
    expect(result.geometry.items.a.cell.h, 'the rule that names the component by its id is seen in the copy').toBe(120);
    expect(result.verified).toBe(true);
    expectAsPredicted(result, await rendered(page));
    expect(await twins(page)).toBe(0);
    expect(await page.evaluate(() => document.querySelectorAll('#hero').length + document.querySelectorAll('#first').length)).toBe(2);
  });

  test('a status attribute the page set itself comes back when the engine is switched off', async ({page}) => {
    for (const own of ['mine', null]) {
      await open(page, {html: `<section data-cw-section ${own ? `data-cw-status="${own}"` : ''} style="color: red">${block('a', 50)}${block('b', 60)}</section>`});
      const result = await start(page, contractOf(['a', 'b'], [{id: 'column', tree: {stack: ['a', 'b']}}]));
      expect(await page.getAttribute('[data-cw-section]', 'data-cw-status')).toBe(result.status);
      await page.evaluate(() => window.engine.off());
      expect(await page.getAttribute('[data-cw-section]', 'data-cw-status')).toBe(own);
      expect(await page.evaluate(() => document.querySelector('[data-cw-section]').style.cssText)).toBe('color: red;');
      expect(await page.evaluate(() => [...document.querySelectorAll('[data-cw]')].map(e => e.style.cssText))).toEqual(['height: 50px;', 'height: 60px;']);
    }
  });

  test('a section without width is left alone, and arranged once it is shown', async ({page}) => {
    const errors = []; page.on('pageerror', e => errors.push(String(e)));
    await open(page, {html: `<div id="wrap" style="display:none"><section data-cw-section>${block('a', 50)}${block('b', 60)}</section></div>`});
    const hidden = await start(page, contractOf(['a', 'b'], [{id: 'column', tree: {stack: ['a', 'b']}}], {fallback: {arrangement: 'column'}}));
    expect([hidden.status, hidden.candidate]).toEqual(['not-rendered', null]);
    expect(await page.getAttribute('[data-cw-section]', 'style')).toBeNull();
    await page.evaluate(() => { document.getElementById('wrap').style.display = 'block'; });
    await page.waitForFunction(() => window.engine.result.status === 'satisfiable');
    expectAsPredicted(await page.evaluate(() => window.engine.result), await rendered(page));
    expect(errors).toEqual([]);
  });

  test('if a run fails, the page gets its own CSS back and the result says what happened', async ({page}) => {
    const errors = []; page.on('pageerror', e => errors.push(String(e)));
    await open(page, {css: '[data-cw-section] { display: flex; }', html: `<section data-cw-section>${block('a', 50)}${block('b', 60)}</section>`});
    const before = await rendered(page);
    const first = await start(page, contractOf(['a', 'b'], [{id: 'column', tree: {stack: ['a', 'b']}}]));
    expect(first.status).toBe('satisfiable');
    const failed = await page.evaluate(() => {
      const original = Element.prototype.cloneNode;
      Element.prototype.cloneNode = function () { throw new Error('copying failed'); };
      try { window.engine.refresh(); } finally { Element.prototype.cloneNode = original; }
      return window.engine.result;
    });
    expect([failed.status, failed.candidate, failed.error]).toEqual(['error', null, 'copying failed']);
    expect(await page.getAttribute('[data-cw-section]', 'data-cw-status')).toBe('error');
    expect(await page.getAttribute('[data-cw-section]', 'style')).toBeNull();
    expect(await rendered(page)).toEqual(before);
    expect(await twins(page)).toBe(0);
    const again = await page.evaluate(() => { window.engine.refresh(); return window.engine.result; });
    expect(again.status).toBe('satisfiable');
    expect(errors).toEqual([]);
  });

  test('measuring leaves a form as it is: the chosen radio button stays chosen', async ({page}) => {
    await open(page, {html: `<form><section data-cw-section><div data-cw="a"><label><input type="radio" name="pick" value="1"> one</label><label><input type="radio" name="pick" value="2" autofocus> two</label></div>${block('b', 60)}</section></form>`});
    await page.check('input[value="2"]');
    await page.focus('input[value="2"]');
    await start(page, contractOf(['a', 'b'], [{id: 'column', tree: {stack: ['a', 'b']}}, {id: 'row', tree: {row: ['a', 'b']}}]));
    await page.evaluate(() => window.engine.refresh());
    expect(await page.evaluate(() => [document.querySelector('input:checked')?.value, document.activeElement?.value])).toEqual(['2', '2']);
  });

  test('a part without height is placed, and the parts after it are where the solver put them', async ({page}) => {
    await open(page, {html: `<section data-cw-section>${block('a', 50)}${block('b', 0)}${block('c', 60)}${block('d', 0)}</section>`});
    const result = await start(page, contractOf(['a', 'b', 'c', 'd'], [{id: 'column', tree: {stack: ['a', 'b', 'c', 'd']}}, {id: 'pairs', tree: {row: [{stack: ['a', 'b']}, {stack: ['c', 'd']}], splits: ['1:1'], align: 'end'}}]));
    expect(result.status).toBe('satisfiable');
    expect(result.verified).toBe(true);
    for (const place of Object.values(result.geometry.grid.place)) expect(place.row[1]).toBeGreaterThan(place.row[0]);
    const rects = await rendered(page);
    expectAsPredicted(result, rects);
    expect(result.check.overlaps).toEqual([]);
  });

  test('order on the page: an arrangement that would be read against the declared order is not shown', async ({page}) => {
    await open(page, {html: `<section data-cw-section>${block('a', 100)}${block('b', 100)}${block('c', 50)}</section>`});
    const beside = {id: 'beside', tree: {row: [{stack: ['a', 'b']}, 'c'], splits: ['1:1']}};
    const result = await start(page, contractOf(['a', 'b', 'c'], [beside, {id: 'column', tree: {stack: ['a', 'b', 'c']}, cost: 1}]));
    expect(result.candidate.arrangement, 'the short part beside the stack would be read second').toBe('column');
    expect(result.check.order).toEqual(['a', 'b', 'c']);
    expect(result.check.inversions).toEqual([]);
    // made as tall as the stack, the part is a column of its own and the arrangement the author prefers is shown
    await page.evaluate(() => { document.querySelector('[data-cw="c"]').style.height = '260px'; window.engine.refresh(); });
    const tall = await page.evaluate(() => window.engine.result);
    expect(tall.candidate.arrangement).toBe('beside');
    expect(tall.check.order).toEqual(['a', 'b', 'c']);
    expect(tall.verified).toBe(true);
  });

  test('the page contradicts every candidate: the page\'s own CSS is shown and the status says unverified', async ({page}) => {
    // a rule the measurement cannot see (it depends on the arrangement) makes the rendered part far wider than predicted
    await open(page, {css: '[data-cw-arrangement] > [data-cw="a"] { min-width: 3000px !important; }', html: `<section data-cw-section>${block('a', 50)}${block('b', 60)}</section>`});
    const mandatory = contractOf(['a', 'b'], [{id: 'column', tree: {stack: ['a', 'b']}}]);
    mandatory.components[0].mandatory = true;
    const result = await start(page, mandatory);
    expect([result.status, result.candidate, result.verified]).toEqual(['unverified', null, false]);
    expect(result.rejected.length).toBe(1);
    expect(await page.getAttribute('[data-cw-section]', 'data-cw-status')).toBe('unverified');
    expect(await page.getAttribute('[data-cw-section]', 'style')).toBeNull();
  });
});

// The engine's own write can change the width it measured: a section that gets taller or shorter makes the page's
// scrollbar come or go. Playwright hides scrollbars in headless browsers, so these tests start their own browser.
test.describe('scrollbar that comes and goes with the arrangement', () => {
  let browser, page, bar;
  test.beforeAll(async () => {
    const channel = process.env.CW_BROWSER_CHANNEL ?? 'msedge';
    browser = await chromium.launch({channel: channel === 'chromium' ? undefined : channel, ignoreDefaultArgs: ['--hide-scrollbars']});
    page = await (await browser.newContext({baseURL: 'http://127.0.0.1:4173', viewport: {width: 1000, height: 600}, deviceScaleFactor: 1})).newPage();
    await page.goto(FIXTURE);
    bar = await page.evaluate(() => { document.body.style.height = '3000px'; const w = window.innerWidth - document.documentElement.clientWidth; document.body.style.height = ''; return w; });
  });
  test.afterAll(async () => { await browser?.close(); });

  const spacer = '<div style="height:200px"></div>';
  const width = () => page.evaluate(() => document.querySelector('[data-cw-section]').getBoundingClientRect().width);

  test('the answer is computed for the width that is there after writing', async () => {
    test.skip(!bar, 'this browser draws scrollbars over the page: its width does not change');
    // the page's own CSS stacks the parts: taller than the window, so the scrollbar is there before the engine starts
    await open(page, {html: `<section data-cw-section>${block('a', 300)}${block('b', 300)}</section>${spacer}`});
    expect(await width()).toBe(1000 - bar);
    const result = await start(page, contractOf(['a', 'b'], [{id: 'row', tree: {row: ['a', 'b'], splits: ['1:1']}}]));
    expect(await width(), 'side by side the page fits the window: the scrollbar is gone').toBe(1000);
    expect(result.environment.box.w).toBe(1000);
    expect(result.own).toEqual({shifts: 1, chase: false});
    expect(result.verified).toBe(true);
    expectAsPredicted(result, await rendered(page));
    await settle(page);
    expect(await page.evaluate(() => window.results.length), 'the notice about its own change starts no further run').toBe(1);
  });

  test('two widths that chase each other end in one checked arrangement', async () => {
    test.skip(!bar, 'this browser draws scrollbars over the page: its width does not change');
    // without the scrollbar the stack is allowed and preferred; it brings the scrollbar, and with it the stack is too narrow
    await open(page, {css: '[data-cw-section] { display: flex; }', html: `<section data-cw-section>${block('a', 290)}${block('b', 290)}</section>${spacer}`});
    expect(await width()).toBe(1000);
    const contract = contractOf(['a', 'b'], [
      {id: 'column', tree: {stack: ['a', 'b']}, with: {form: ['wide']}},
      {id: 'row', tree: {row: ['a', 'b'], splits: ['1:1']}, with: {form: ['slim']}, cost: 1},
    ], {variants: [{id: 'form', target: 'a', attribute: 'data-cw-form', options: [{id: 'wide', minInline: 995}, {id: 'slim'}]}]});
    const result = await start(page, contract);
    expect(result.own.chase).toBe(true);
    expect(result.candidate.arrangement, 'the answer for the narrower width is kept').toBe('row');
    expect(result.verified).toBe(true);
    // the answer was computed for the narrower width and is shown at the wider one: the columns stretch, the check is of the page as it is
    const rects = await rendered(page);
    expect(Math.round(rects.a.w + 24 + rects.b.w)).toBe(1000);
    expect(result.check.overlaps).toEqual([]);
    for (let i = 0; i < 5; i++) await settle(page);
    expect(await page.evaluate(() => [window.results.length, window.engine.result.candidate.arrangement])).toEqual([1, 'row']);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
});

test.describe('alternative reading orders on the page', () => {
  const component = (id, mandatory) => ({id, priority: 1, mandatory});
  const base = {schema: 'cw/contract@1', id: 'orders', components: [component('a', true), component('b', false), component('c', true)], readingOrder: ['a', 'b', 'c'], spacing: {row: 16, column: 24}};
  const html = `<section data-cw-section>${block('a', 60)}${block('b', 400)}${block('c', 50)}</section>`;
  const domOrder = page => page.evaluate(() => [...document.querySelector('[data-cw-section]').children].map(e => e.getAttribute('data-cw')));

  test('a part is shown before an earlier one where the contract permits that order, and the page is checked against it', async ({page}) => {
    await open(page, {html, width: 1000, height: 300});
    const contract = {...base, alternativeOrders: [['a', 'c', 'b']], arrangements: [{id: 'column', tree: {stack: ['a', 'b', 'c']}}, {id: 'c-first', cost: 0.6, tree: {stack: ['a', 'c', 'b']}}]};
    const small = await start(page, contract);
    expect(small.status).toBe('satisfiable');
    expect(small.candidate.arrangement, 'in the declared order c lies below the visible box').toBe('c-first');
    expect(small.geometry.orderIndex).toBe(1);
    expect(small.check.orderIndex, 'the page follows the order the solver predicted').toBe(1);
    expect(small.check.ok).toBe(true);
    expect(small.check.order).toEqual(['a', 'c', 'b']);
    expect(small.check.inversions).toEqual([]);
    const rects = await rendered(page);
    expectAsPredicted(small, rects);
    expect(rects.c.y).toBeLessThan(rects.b.y);
    expect(await domOrder(page), 'the document keeps its order').toEqual(['a', 'b', 'c']);
    // with room, the declared order is shown again
    await page.setViewportSize({width: 1000, height: 900});
    await settle(page);
    const roomy = await page.evaluate(() => window.engine.result);
    expect(roomy.candidate.arrangement).toBe('column');
    expect(roomy.geometry.orderIndex).toBe(0);
    expect(roomy.check.orderIndex).toBe(0);
    expect(roomy.check.order).toEqual(['a', 'b', 'c']);
    // off: nothing of the alternative stays
    await page.evaluate(() => window.engine.off());
    const after = await rendered(page);
    expect(after.b.y).toBeLessThan(after.c.y);
  });

  test('the check of a rendered page knows the permitted orders: the same page passes with the alternative and fails without it', async ({page}) => {
    // the page's own CSS shows c first
    await open(page, {html, css: '[data-cw-section] { display: flex; flex-direction: column; } [data-cw="c"] { order: -1; }', width: 1000, height: 900});
    const column = [{id: 'column', tree: {stack: ['a', 'b', 'c']}}];
    const read = contract => page.evaluate(contract => { const engine = window.cw.mount({contract}); const picture = engine.inspect(); engine.destroy(); return picture; }, contract);
    const strict = await read({...base, arrangements: column});
    expect(strict.order).toEqual(['c', 'a', 'b']);
    expect(strict.inversions.length).toBeGreaterThan(0);
    expect(strict.ok).toBe(false);
    expect(strict.orderIndex, 'no permitted order is followed').toBeNull();
    const permitted = await read({...base, alternativeOrders: [['c', 'a', 'b']], arrangements: column});
    expect(permitted.inversions).toEqual([]);
    expect(permitted.ok).toBe(true);
    expect(permitted.orderIndex).toBe(1);
    const other = await read({...base, alternativeOrders: [['a', 'c', 'b']], arrangements: column});
    expect(other.inversions, 'another alternative does not excuse this order').toEqual([['a', 'c']]);
    expect(other.ok).toBe(false);
  });
});
