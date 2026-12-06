// Browser tests of the engine on the demo page (?arch=a3). They check the adapter against the rendered page:
// what the engine calls satisfiable has to be so in the browser, nothing may be left behind, and switching the
// engine off has to give the page back to its stylesheet. They say nothing about whether a layout is good.
import {test, expect} from '@playwright/test';

const SIZES = [[1280, 800], [1920, 1080], [2560, 1080], [1280, 420], [1024, 600], [900, 500], [768, 1024], [600, 400], [390, 844], [320, 568]];
const STATUSES = ['satisfiable', 'satisfiable-under-alternative-contract', 'unsatisfiable'];

async function open(page, arch, [width, height]) {
  await page.setViewportSize({width, height});
  await page.goto(`/demo/?arch=${arch}`);
  await page.evaluate(() => document.fonts.ready);
  if (arch === 'a3') await page.waitForFunction(() => window.clockwork?.result);
}
const settle = page => page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(done, 30)))));
const read = page => page.evaluate(() => ({
  result: window.clockwork.result, picture: window.clockwork.inspect(), twins: document.querySelectorAll('[data-cw-twin]').length,
  order: [...document.querySelector('[data-cw-section]').children].map(e => e.getAttribute('data-cw')),
  wider: document.documentElement.scrollWidth > document.documentElement.clientWidth,
}));
const rects = page => page.evaluate(() => {
  const section = document.querySelector('[data-cw-section]'), origin = section.getBoundingClientRect();
  return Object.fromEntries([...section.children].map(e => { const r = e.getBoundingClientRect(); return [e.getAttribute('data-cw'), [r.left - origin.left, r.top - origin.top, r.width, r.height].map(v => Math.round(v * 10) / 10)]; }));
});

test.describe('engine on the demo page', () => {
  test('at every window size the engine reports a status, and what it calls satisfiable is so on the rendered page', async ({page}) => {
    const errors = [];
    page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    for (const size of SIZES) {
      await open(page, 'a3', size);
      const {result, picture, twins, order, wider} = await read(page), where = size.join('x');
      expect(STATUSES, where).toContain(result.status);
      expect(twins, `${where}: no measuring copy stays in the page`).toBe(0);
      expect(order, `${where}: the DOM order is the document's`).toEqual(['claim', 'action', 'visual', 'figures', 'support', 'details']);
      expect(picture.overlaps, `${where}: no two parts overlap`).toEqual([]);
      expect(wider, `${where}: the page is not wider than the window`).toBe(false);
      if (result.status === 'satisfiable') {
        expect(result.verified, `${where}: the rendered result was checked`).toBe(true);
        for (const [id, part] of Object.entries(picture.parts)) if (part.mandatory) expect(part.hidden, `${where}: ${id} is fully inside the visible box`).toBeLessThanOrEqual(1);
      }
      if (result.status === 'satisfiable-under-alternative-contract') expect(result.relaxed.length, `${where}: the relaxations used are named`).toBeGreaterThan(0);
      if (result.status === 'unsatisfiable') expect(result.violations.length, `${where}: the violations are named`).toBeGreaterThan(0);
      expect(await page.locator('[data-cw-section]').getAttribute('data-cw-status')).toBe(result.status);
    }
    expect(errors).toEqual([]);
  });

  test('the prediction and the page agree: every part is where the solver placed it', async ({page}) => {
    for (const size of [[1280, 800], [1280, 420], [768, 1024], [390, 844]]) {
      await open(page, 'a3', size);
      const {result, picture} = await read(page);
      for (const [id, item] of Object.entries(result.geometry.items)) {
        const real = picture.parts[id].rect;
        expect(Math.abs(real.x - item.cell.x), `${size.join('x')} ${id} x`).toBeLessThanOrEqual(1.5);
        expect(Math.abs(real.y - item.cell.y), `${size.join('x')} ${id} y`).toBeLessThanOrEqual(1.5);
        expect(real.h, `${size.join('x')} ${id}: the measured need is not below the real height`).toBeLessThanOrEqual(item.cell.h + 1.5);
      }
    }
  });

  test('the same window gives the same arrangement on every load', async ({page}) => {
    for (const size of [[1280, 800], [1024, 600], [390, 844]]) {
      const keys = [];
      for (let i = 0; i < 3; i++) { await open(page, 'a3', size); keys.push((await read(page)).result.candidate?.key ?? null); }
      expect(new Set(keys).size, `${size.join('x')}: ${keys.join(' / ')}`).toBe(1);
    }
  });

  test('a resized window is followed, and a flat window is arranged differently from a tall one', async ({page}) => {
    await open(page, 'a3', [1280, 900]);
    const tall = (await read(page)).result;
    await page.setViewportSize({width: 1280, height: 420}); await settle(page);
    const flat = (await read(page)).result;
    expect(flat.sequence).toBeGreaterThan(tall.sequence);
    expect(flat.environment.box.h).toBeLessThan(tall.environment.box.h);
    expect(flat.candidate.key).not.toBe(tall.candidate.key);
    await page.setViewportSize({width: 1280, height: 900}); await settle(page);
    const back = (await read(page)).result;
    expect(back.status).toBe(tall.status);
    expect(back.environment.box).toEqual(tall.environment.box);
  });

  test('switched off, the page is in the hands of its stylesheet again: same geometry as the native baseline', async ({page}) => {
    for (const size of [[1280, 800], [1280, 420], [390, 844]]) {
      await open(page, 'a2', size);
      const baseline = await rects(page);
      await open(page, 'a3', size);
      const on = await rects(page);
      await page.evaluate(() => window.clockwork.off());
      const section = page.locator('[data-cw-section]');
      expect(await section.getAttribute('style')).toBeFalsy();
      for (const name of ['data-cw-on', 'data-cw-arrangement', 'data-cw-status', 'data-cw-density']) expect(await section.getAttribute(name), name).toBeNull();
      expect(await page.evaluate(() => [...document.querySelector('[data-cw-section]').children].filter(e => e.getAttribute('style') || e.hasAttribute('data-cw-form')).length)).toBe(0);
      expect(await rects(page), `${size.join('x')}: off equals the baseline`).toEqual(baseline);
      await page.evaluate(() => window.clockwork.on());
      expect(await rects(page), `${size.join('x')}: on again equals on`).toEqual(on);
    }
  });

  test('no observer cycle: after a resize the engine runs a bounded number of times and then rests', async ({page}) => {
    await open(page, 'a3', [1280, 800]);
    for (const [width, height] of [[1024, 600], [700, 900], [1280, 420], [1280, 800]]) {
      await page.setViewportSize({width, height}); await settle(page);
      const before = (await read(page)).result.sequence;
      await page.waitForTimeout(400);
      const after = (await read(page)).result.sequence;
      expect(after, `${width}x${height}: no further run without a change of the window`).toBe(before);
    }
    // its own writes are not a reason to run again: a forced run at an unchanged window changes nothing
    const first = (await read(page)).result;
    await page.evaluate(() => window.clockwork.refresh()); await settle(page); await page.waitForTimeout(200);
    const second = (await read(page)).result;
    expect(second.sequence).toBe(first.sequence + 1);
    expect(second.candidate.key).toBe(first.candidate.key);
    expect(second.environment).toEqual(first.environment);
  });

  test('fonts that arrive late lead to a new measurement, and the result does not depend on what was shown before', async ({page}) => {
    await open(page, 'a3', [1280, 800]);
    const first = (await read(page)).result;
    await page.evaluate(() => document.fonts.dispatchEvent(new Event('loadingdone'))); await settle(page);
    const second = (await read(page)).result;
    expect(second.sequence).toBeGreaterThan(first.sequence);
    expect(second.timing.measuredNow, 'the needs were measured again').toBeGreaterThan(0);
    expect(second.candidate.key).toBe(first.candidate.key);
  });

  test('baseline on failure: without a usable contract the page keeps the native stylesheet and says so', async ({page}) => {
    const size = [1280, 800];
    await open(page, 'a2', size);
    const baseline = await rects(page);
    for (const answer of [{status: 404, body: 'not found'}, {status: 200, contentType: 'application/json', body: JSON.stringify({schema: 'cw/contract@1', components: []})}]) {
      await page.route('**/demo/data/engine-contract.json', route => route.fulfill(answer));
      const errors = [];
      page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
      await page.setViewportSize({width: size[0], height: size[1]});
      await page.goto('/demo/?arch=a3');
      await expect(page.locator('html')).toHaveAttribute('data-cw-result', 'failed');
      expect(await page.locator('[data-cw-on], [data-cw-twin]').count()).toBe(0);
      expect(await rects(page), 'the geometry is the baseline').toEqual(baseline);
      expect(errors.length, 'the failure is reported in the console').toBeGreaterThan(0);
      await page.unroute('**/demo/data/engine-contract.json');
    }
  });

  test('the baselines are untouched: without ?arch=a3 the engine does not start and writes nothing', async ({page}) => {
    const errors = [];
    page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    for (const arch of ['a1', 'a2']) {
      await open(page, arch, [1280, 800]);
      expect(await page.evaluate(() => typeof window.clockwork)).toBe('undefined');
      expect(await page.locator('[data-cw-on], [data-cw-twin]').count()).toBe(0);
      expect(await page.locator('[data-cw-section]').getAttribute('style')).toBeFalsy();
    }
    expect(errors).toEqual([]);
  });
});
