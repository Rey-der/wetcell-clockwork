// The engine at the edges: very small and very wide windows, on the demo page (?arch=a3).
// Nothing here says that a layout is good at these sizes. The tests say that the engine stays inside its rules
// there: it reports a status, names what it cannot keep, leaves nothing behind, and shows what it predicted.
import {test, expect} from '@playwright/test';

const SMALL = [[200, 240], [240, 320], [280, 400], [320, 256], [320, 400], [360, 240], [480, 240], [640, 300], [1280, 300], [1920, 300]];
const WIDE = [[2560, 480], [3440, 1440], [3840, 1080], [5120, 1440], [7680, 2160]];
const STATUSES = ['satisfiable', 'satisfiable-under-alternative-contract', 'unsatisfiable'];

async function open(page, [width, height]) {
  await page.setViewportSize({width, height});
  await page.goto('/demo/?arch=a3');
  await page.evaluate(() => document.fonts.ready);
  await page.waitForFunction(() => window.clockwork?.result);
}
const read = page => page.evaluate(() => {
  const section = document.querySelector('[data-cw-section]');
  return {result: window.clockwork.result, picture: window.clockwork.inspect(), twins: document.querySelectorAll('[data-cw-twin]').length,
    order: [...section.children].map(e => e.getAttribute('data-cw')), status: section.getAttribute('data-cw-status'),
    wider: document.documentElement.scrollWidth > document.documentElement.clientWidth};
});

test.describe('engine at the edges', () => {
  test('at very small and very wide windows the engine stays inside its rules', async ({page}) => {
    const errors = [];
    page.on('pageerror', e => errors.push(String(e))); page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    for (const size of [...SMALL, ...WIDE]) {
      await open(page, size);
      const {result, picture, twins, order, status, wider} = await read(page), where = size.join('x');
      expect(STATUSES, where).toContain(result.status);
      expect(status, `${where}: the section carries the status`).toBe(result.status);
      expect(twins, `${where}: no measuring copy stays in the page`).toBe(0);
      expect(order, `${where}: the DOM order is the document's`).toEqual(['claim', 'action', 'visual', 'figures', 'support', 'details']);
      expect(picture.overlaps, `${where}: no two parts overlap`).toEqual([]);
      expect(picture.orderIndex, `${where}: the parts are read in the declared order`).toBe(0);
      expect(result.geometry.orderIndex, `${where}: and that is the order the solver predicted`).toBe(0);
      expect(result.candidate, `${where}: something is shown, if only the fallback`).not.toBeNull();
      for (const [id, item] of Object.entries(result.geometry.items)) {
        const real = picture.parts[id].rect;
        expect(Math.abs(real.x - item.cell.x), `${where} ${id} x`).toBeLessThanOrEqual(1.5);
        expect(Math.abs(real.y - item.cell.y), `${where} ${id} y`).toBeLessThanOrEqual(1.5);
      }
      if (result.status === 'unsatisfiable') expect(result.violations.length, `${where}: the violations are named`).toBeGreaterThan(0);
      else {
        expect(result.verified, `${where}: the rendered result was checked`).toBe(true);
        const released = new Set(result.violations.filter(v => v.rule === 'visible').map(v => v.component));
        for (const [id, part] of Object.entries(picture.parts)) if (part.mandatory && !released.has(id)) expect(part.outside, `${where}: ${id} is inside the visible box`).toBeLessThanOrEqual(1);
        expect(wider, `${where}: the page is not wider than the window`).toBe(false);
      }
      // a page wider than its window is never passed over in silence: the part that does not fit is named
      if (wider) expect(result.violations.some(v => v.rule === 'inline'), `${where}: the part that is too wide is named`).toBe(true);
    }
    expect(errors).toEqual([]);
  });

  test('where the section no longer grows with the window, the choice no longer depends on the width of the window', async ({page}) => {
    const seen = [];
    for (const size of [[3440, 1440], [5120, 1440], [7680, 1440]]) {
      await open(page, size);
      const {result} = await read(page);
      seen.push({box: result.environment.box, key: result.candidate.key, items: result.geometry.items});
    }
    expect(seen[1]).toEqual(seen[0]);
    expect(seen[2]).toEqual(seen[0]);
  });
});
