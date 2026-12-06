// Browser tests of the research cockpit. Expectations come from the data files and from the status logic computed in
// Node, never from fixed counts, so they stay valid while the project moves.
import {test, expect} from '@playwright/test';
import {readFileSync, existsSync, readdirSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {DATA_FILES, buildDb, evaluateRoadmap, compareMethods, taskView} from '../../cockpit/logic.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const VIEWS = ['overview', 'methods', 'experiments', 'chronicle', 'present'];

function loadDb(dir) {
  const raw = {};
  for (const name of DATA_FILES) raw[name] = JSON.parse(readFileSync(join(dir, `${name}.json`), 'utf8'));
  const state = join(dir, 'derived', 'state.json');
  raw.derived = existsSync(state) ? JSON.parse(readFileSync(state, 'utf8')) : {};
  const runs = join(dir, 'runs');
  raw.runs = existsSync(runs) ? readdirSync(runs).filter(f => f.endsWith('.json')).sort().map(f => JSON.parse(readFileSync(join(runs, f), 'utf8'))) : [];
  return buildDb(raw);
}
const db = loadDb(join(ROOT, 'data'));
const demoDb = loadDb(join(ROOT, 'cockpit', 'demo-data'));
const roadmap = evaluateRoadmap(db);
const byId = id => `[id="${id}"]`;
const formatTime = iso => `${new Date(iso).toISOString().slice(0, 16).replace('T', ' ')} UTC`;

async function open(page, view = 'overview', demo = false) {
  await page.goto(`/cockpit/${demo ? '?demo=1' : ''}#${view}`);
  await page.locator('main[data-ready="true"]').waitFor();
  await expect(page.locator(`#view-${view}`)).toBeVisible();
}

test.describe('real data', () => {
  test('(a) loads cleanly, five views are reachable, the research question is visible', async ({page}) => {
    const problems = [];
    page.on('console', m => { if (['error', 'warning'].includes(m.type())) problems.push(`console ${m.type()}: ${m.text()}`); });
    page.on('pageerror', e => problems.push(`page error: ${e.message}`));
    page.on('requestfailed', r => problems.push(`request failed: ${r.url()}`));
    page.on('response', r => { if (r.status() >= 400) problems.push(`HTTP ${r.status()}: ${r.url()}`); });
    const hosts = new Set();
    page.on('request', r => hosts.add(new URL(r.url()).host));

    await page.goto('/cockpit/');
    await page.locator('main[data-ready="true"]').waitFor();
    const rq = [...db.questions.values()].find(q => q.kind === 'research-question');
    await expect(page.locator('#view-overview')).toContainText(rq.text);

    const links = page.locator('.view-nav a');
    await expect(links).toHaveCount(VIEWS.length);
    for (const view of VIEWS) {
      await page.locator(`.view-nav a[href="#${view}"]`).click();
      await expect(page.locator(`#view-${view}`)).toBeVisible();
      await expect(page.locator('.view:not([hidden])')).toHaveCount(1);
      await expect(page.locator(`.view-nav a[href="#${view}"]`)).toHaveAttribute('aria-current', 'page');
      await expect(page.locator('.view-nav a[aria-current="page"]')).toHaveCount(1);
    }
    await page.waitForLoadState('networkidle');
    expect(problems).toEqual([]);
    expect([...hosts]).toEqual(['127.0.0.1:4173']);
  });

  test('the page is a keyboard-usable document with a restrictive content security policy', async ({page, request}) => {
    const html = await (await request.get('/cockpit/index.html')).text();
    expect(html).toMatch(/http-equiv="Content-Security-Policy"[^>]*default-src 'self'/);
    expect(html).not.toMatch(/\sstyle\s*=/i);
    expect(html).not.toMatch(/<script(?![^>]*\ssrc=)/i);
    await page.goto('/cockpit/#overview');
    await page.locator('main[data-ready="true"]').waitFor();
    await page.keyboard.press('Tab');      // skip link
    await expect(page.locator('.skip-link')).toBeFocused();
    await page.keyboard.press('Tab');      // first view link
    await expect(page.locator('.view-nav a').first()).toBeFocused();
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.locator('#view-methods')).toBeVisible();
    await expect(page.locator('.view-nav a[href="#methods"]')).toHaveAttribute('aria-current', 'page');
  });

  test('(b) the roadmap shows M0 to M5 and agrees with the status logic', async ({page}) => {
    await open(page);
    const ids = db.milestones.map(m => m.id);
    for (const id of ['M0', 'M1', 'M2', 'M3', 'M4', 'M5']) expect(ids).toContain(id);
    await expect(page.locator('#view-overview article.milestone')).toHaveCount(roadmap.milestones.length);
    for (const m of roadmap.milestones) {
      const article = page.locator(`#view-overview ${byId(`ms-${m.id}`)}`);
      await expect(article).toBeVisible();
      await expect(article).toContainText(`${m.met} of ${m.total} criteria have evidence`);
      for (const c of m.criteria) {
        const item = article.locator(byId(`crit-${c.id}`));
        await expect(item).toContainText(c.text);
        if (c.evidence.length === 0) await expect(item).toContainText('no evidence yet');
        else for (const e of c.evidence) await expect(item).toContainText(e.ref);
        if (c.evidence.length && !c.met) await expect(item).toContainText('Does not count');
      }
    }
    // no overall progress figure
    await expect(page.locator('#view-overview')).not.toContainText(/\d+\s?%\s+(complete|done|progress)/i);
  });

  test('(c) methods filter by question and compare two methods row by row', async ({page}) => {
    await open(page, 'methods');
    const methods = [...db.methods.values()];
    const mqs = [...db.questions.values()].filter(q => q.kind === 'measurement-question');
    await expect(page.locator('#view-methods .method:visible')).toHaveCount(methods.length);
    for (const q of mqs) {
      await page.locator('#method-question').selectOption(q.id);
      const expected = methods.filter(m => m.question === q.id).map(m => m.id);
      await expect(page.locator('#view-methods .method:visible')).toHaveCount(expected.length);
      const shown = await page.locator('#view-methods .method:visible').evaluateAll(els => els.map(e => e.id));
      expect(shown.sort()).toEqual(expected.map(id => `method-${id}`).sort());
    }
    for (const term of Object.keys(db.raw.methods.terms)) await expect(page.locator('#m-terms').locator('..')).toContainText(new RegExp(term, 'i'));

    const [a, b] = methods.filter(m => m.question === mqs[0].id).concat(methods).slice(0, 2);
    const rows = compareMethods(a, b);
    await page.locator('#compare-a').selectOption(a.id);
    await page.locator('#compare-b').selectOption(b.id);
    await expect(page.locator('#comparison tbody tr')).toHaveCount(rows.length);
    for (let i = 0; i < rows.length; i++) {
      const tr = page.locator('#comparison tbody tr').nth(i);
      await expect(tr.locator('th')).toHaveText(rows[i].label);
      await expect(tr).toHaveAttribute('data-same', String(rows[i].same));
      await expect(tr).toContainText(rows[i].same ? 'Same' : 'Differs');
    }
    // the same method twice is not a comparison
    await page.locator('#compare-b').selectOption(a.id);
    await expect(page.locator('#comparison tbody tr')).toHaveCount(0);
  });

  test('(d) experiments say what has not run; no milestone is reached that the logic does not compute', async ({page}) => {
    await open(page, 'experiments');
    if (db.runList.length === 0) await expect(page.locator('#x-runs').locator('..')).toContainText('No run yet.');
    else await expect(page.locator('#view-experiments tbody tr[data-validity]')).toHaveCount(db.runList.length);
    if (db.allFindings.length === 0) await expect(page.locator('#x-findings').locator('..')).toContainText('No finding yet.');
    for (const id of ['P-VIS-1']) {
      const p = db.protocols.get(id);
      const box = page.locator(byId(`protocol-${id}`));
      await expect(box).toContainText(`Version ${p.version}`);
      await expect(box).toContainText(p.fixedOn);
      for (const label of ['Hypothesis', 'Counter-hypothesis', 'Variants', 'Primary measure', 'Counter-measurement', 'Tolerances', 'Decision rules', 'Cases', 'Order', 'Repetition', 'Abort rule']) {
        await expect(box.locator('dt', {hasText: new RegExp(`^${label}$`)})).toHaveCount(1);
      }
    }
    for (const h of [...db.questions.values()].filter(q => q.kind === 'hypothesis')) await expect(page.locator(byId(`hypothesis-${h.id}`))).toContainText(h.claim);

    await open(page);
    const reached = await page.locator('#view-overview article.milestone[data-reached="true"]').evaluateAll(els => els.map(e => e.id));
    expect(reached.sort()).toEqual(roadmap.milestones.filter(m => m.reached).map(m => `ms-${m.id}`).sort());
    if (roadmap.milestones.every(m => !m.reached)) await expect(page.locator('#view-overview article.milestone', {hasText: /Reached/}).filter({hasNotText: /Not reached/})).toHaveCount(0);
  });

  test('(e) the chronicle lists every event and the type filter narrows it', async ({page}) => {
    await open(page, 'chronicle');
    const events = db.events;
    await expect(page.locator('#view-chronicle li.event:visible')).toHaveCount(events.length);
    for (const e of events) await expect(page.locator(`#view-chronicle ${byId(`event-${e.id}`)}`)).toContainText(e.title);
    // newest first
    const times = await page.locator('#view-chronicle li.event time').evaluateAll(els => els.map(e => Date.parse(e.getAttribute('datetime'))));
    expect([...times].sort((x, y) => y - x)).toEqual(times);
    const type = events[0].type, expected = events.filter(e => e.type === type);
    await page.locator('#event-type').selectOption(type);
    await expect(page.locator('#view-chronicle li.event:visible')).toHaveCount(expected.length);
    expect(expected.length).toBeLessThanOrEqual(events.length);
    const empty = db.raw.events.types.find(t => !events.some(e => e.type === t));
    if (empty) { await page.locator('#event-type').selectOption(empty); await expect(page.locator('#view-chronicle li.event:visible')).toHaveCount(0); }
    // each event carries the six parts
    await page.locator('#event-type').selectOption('');
    const first = page.locator('#view-chronicle li.event').first();
    for (const label of ['Question', 'Change', 'Evidence', 'Uncertainty or counter-finding', 'Consequence', 'Next step']) await expect(first.locator('dt', {hasText: label})).toHaveCount(1);
    // reports: a download button only where a report exists
    await expect(page.locator('#view-chronicle .report button')).toHaveCount(db.reports.length);
    if (db.reports.length === 0) await expect(page.locator('#view-chronicle')).toContainText('No report has been written yet.');
    for (const d of db.decisions.values()) await expect(page.locator(byId(`decision-${d.id}`))).toBeAttached();
  });

  test('(f) every evidence link leads somewhere that exists', async ({page, request}) => {
    await open(page);
    const hrefs = await page.locator('#view-overview .refs a, #view-overview .milestone a, #view-overview td a').evaluateAll(els => els.map(e => e.getAttribute('href')));
    expect(hrefs.length).toBeGreaterThan(0);
    const seen = new Set();
    for (const href of hrefs) {
      if (seen.has(href)) continue;
      seen.add(href);
      if (href.startsWith('/')) expect((await request.get(href)).status(), href).toBe(200);
      else if (href.startsWith('#')) expect(await page.evaluate(h => !!document.getElementById(decodeURIComponent(h.slice(1))), href), href).toBe(true);
      else expect(href.startsWith(`${db.project.repository}/commit/`), href).toBe(true);
    }
    // the same holds for the evidence of events and tasks
    for (const view of ['chronicle', 'overview']) {
      const inner = await page.locator(`#view-${view} li.ref a`).evaluateAll(els => els.map(e => e.getAttribute('href')));
      for (const href of new Set(inner)) {
        if (href.startsWith('#')) expect(await page.evaluate(h => !!document.getElementById(decodeURIComponent(h.slice(1))), href), href).toBe(true);
        else if (href.startsWith('/')) expect((await request.get(href)).status(), href).toBe(200);
      }
    }
    // a link into another view opens that view
    const task = taskView(db).find(t => t.evidence.some(e => e.ok && e.kind === 'decision'));
    if (task) {
      await page.locator(`${byId(`task-${task.id}`)} a[href^="#decision-"]`).first().click();
      await expect(page.locator('#view-chronicle')).toBeVisible();
    }
  });

  test('(g) the presentation view shows the time of the data and the code state', async ({page}) => {
    await open(page, 'present');
    const view = page.locator('#view-present');
    const meta = db.derived.meta;
    if (meta) {
      await expect(view).toContainText(formatTime(meta.generatedAt));
      await expect(view).toContainText(meta.head);
      await expect(view).toContainText('Last local commit');
      await expect(view).toContainText('Last confirmed remote state');
      await expect(view).toContainText(meta.lastLocalCommit.hash);
    } else {
      await expect(view).toContainText('npm run evaluate');
    }
    await expect(view).toContainText(db.project.approach[0]);
    const limits = readFileSync(join(ROOT, db.project.limitsDoc), 'utf8').split(/\r?\n/).filter(l => /^\d+\.\s/.test(l));
    await expect(view.locator('ol.limits > li')).toHaveCount(limits.length);
    if (!db.findings.some(f => (f.hypotheses || []).some(h => h.verdict === 'supports') && ['run', 'human-judgement'].includes(f.evidenceKind))) await expect(view).toContainText('No supported finding yet.');
    const current = roadmap.current;
    if (current) await expect(view.locator('#p-next').locator('..')).toContainText(current);
  });

  test('(h) in normal mode no demo text appears and no demo file is read', async ({page}) => {
    const requests = [];
    page.on('request', r => requests.push(r.url()));
    await page.goto('/cockpit/');
    await page.locator('main[data-ready="true"]').waitFor();
    await expect(page.locator('#demo-banner')).toBeHidden();
    for (const view of VIEWS) {
      await page.locator(`.view-nav a[href="#${view}"]`).click();
      const text = await page.locator(`#view-${view}`).innerText();
      expect(text, view).not.toMatch(/^\s*Demo:/m);
      expect(text, view).not.toMatch(/Demo: /);
    }
    expect(requests.filter(u => u.includes('demo-data'))).toEqual([]);
    expect(requests.some(u => u.includes('/data/project.json'))).toBe(true);
  });

  test('tasks filter by group and status and flag a done task without evidence', async ({page}) => {
    await open(page);
    const tasks = taskView(db);
    await expect(page.locator('#view-overview tbody tr[data-status]:visible')).toHaveCount(tasks.length);
    const group = tasks.find(t => t.group).group, status = tasks[0].status;
    await page.locator('#task-group').selectOption(group);
    await expect(page.locator('#view-overview tbody tr[data-status]:visible')).toHaveCount(tasks.filter(t => t.group === group).length);
    await page.locator('#task-status').selectOption(status);
    await expect(page.locator('#view-overview tbody tr[data-status]:visible')).toHaveCount(tasks.filter(t => t.group === group && t.status === status).length);
    await page.locator('#task-group').selectOption('');
    await page.locator('#task-status').selectOption('');
    for (const t of tasks.filter(t => t.doneWithoutEvidence)) await expect(page.locator(byId(`task-${t.id}`))).toContainText('Done without evidence');
    if (db.checks.length === 0) await expect(page.locator('#ov-checks').locator('..')).toContainText('No check has been recorded yet.');
  });
});

test.describe('demo mode', () => {
  test('(h) the banner is visible on all five views', async ({page}) => {
    const requests = [];
    page.on('request', r => requests.push(r.url()));
    await open(page, 'overview', true);
    for (const view of VIEWS) {
      await page.locator(`.view-nav a[href="#${view}"]`).click();
      await expect(page.locator(`#view-${view}`)).toBeVisible();
      await expect(page.locator('#demo-banner')).toBeVisible();
      await expect(page.locator('#demo-banner')).toContainText('Illustrative data, not project results');
      expect(await page.locator('#demo-banner').boundingBox()).not.toBeNull();
    }
    expect(requests.filter(u => /\/data\/[^/]*\.json/.test(u) && !u.includes('demo-data'))).toEqual([]);
    expect(requests.some(u => u.includes('/cockpit/demo-data/project.json'))).toBe(true);
  });

  test('demo data exercises the non-empty states', async ({page}) => {
    const demoRoadmap = evaluateRoadmap(demoDb);
    await open(page, 'overview', true);
    const reached = await page.locator('#view-overview article.milestone[data-reached="true"]').evaluateAll(els => els.map(e => e.id));
    expect(reached.sort()).toEqual(demoRoadmap.milestones.filter(m => m.reached).map(m => `ms-${m.id}`).sort());
    expect(reached.length).toBeGreaterThan(0);
    await expect(page.locator(byId('crit-DM1.c2'))).toContainText('a synthetic control case cannot satisfy this criterion');
    await expect(page.locator(byId('crit-DM2.c3'))).toContainText('file is missing');
    await expect(page.locator('#view-overview')).toContainText('Failed (exit code 1)');
    await expect(page.locator('#view-overview')).toContainText('Re-check needed');
    await expect(page.locator('#view-overview')).toContainText('Done without evidence');
    await expect(page.locator('#view-overview')).not.toContainText('has not been evaluated');

    await open(page, 'experiments', true);
    await expect(page.locator(byId('hypothesis-DH1'))).toContainText('Supported (not confirmed)');
    await expect(page.locator(byId('hypothesis-DH2'))).toContainText('Refuted within limits');
    await expect(page.locator('#view-experiments tbody tr[data-validity]')).toHaveCount(demoDb.runList.length);
    await expect(page.locator(byId('run-DR-control'))).toContainText('synthetic control');
    await expect(page.locator('#view-experiments')).not.toContainText('No run yet.');
    await expect(page.locator(byId('finding-DF-3'))).toContainText('DF-1');
    await expect(page.locator('#view-experiments')).not.toContainText('No finding yet.');

    await open(page, 'present', true);
    await expect(page.locator('#view-present ol.limits > li')).toHaveCount(3);
    await expect(page.locator('#p-findings').locator('..')).toContainText('Demo: the label stays visible');
  });

  test('a report downloads as a Markdown file', async ({page}) => {
    await open(page, 'chronicle', true);
    const report = demoDb.reports[0];
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator(`${byId(`report-${report.id}`)} button`).click()]);
    expect(download.suggestedFilename()).toBe(`${report.id}.md`);
    const path = await download.path();
    const text = readFileSync(path, 'utf8');
    expect(text).toContain(`# ${report.id}`);
    expect(text).toContain(report.text.split('\n')[0]);
    expect(text).toContain('Demo mode');
  });

  test('the chronicle marks derived events and filters demo events', async ({page}) => {
    await open(page, 'chronicle', true);
    const derived = demoDb.events.filter(e => e.derived).length;
    await expect(page.locator('#view-chronicle li.event[data-derived="true"]')).toHaveCount(derived);
    await expect(page.locator('#view-chronicle li.event[data-derived="true"]').first()).toContainText('Derived by evaluation');
    await expect(page.locator('#view-chronicle li.event[data-derived="false"]').first()).toContainText('Recorded by hand');
    await page.locator('#event-type').selectOption('failure');
    await expect(page.locator('#view-chronicle li.event:visible')).toHaveCount(demoDb.events.filter(e => e.type === 'failure').length);
    // a link to an event hidden by the filter clears the filter
    await page.goto('/cockpit/?demo=1#event-DEV-0001');
    await expect(page.locator('#view-chronicle')).toBeVisible();
  });
});

test.describe('layout', () => {
  for (const width of [360, 1280]) {
    test(`no view overflows the page sideways at ${width} px`, async ({page}) => {
      await page.setViewportSize({width, height: 800});
      for (const demo of [false, true]) {
        for (const view of VIEWS) {
          await open(page, view, demo);
          const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
          expect(overflow, `${view} demo=${demo}`).toBeLessThanOrEqual(0);
        }
      }
    });
  }
});
