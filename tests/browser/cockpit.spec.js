// Browser tests of the research cockpit. Expectations come from the data files and from the status logic computed in
// Node, never from fixed counts, so they stay valid while the project moves.
import {test, expect} from '@playwright/test';
import {readFileSync, existsSync, readdirSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {DATA_FILES, buildDb, evaluateRoadmap, compareMethods, taskView, standardsView, requirementsView, traceability, overview} from '../../cockpit/logic.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const VIEWS = ['overview', 'methods', 'experiments', 'chronicle', 'quality', 'present'];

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
  test('(a) loads cleanly, six views are reachable, the research question is visible', async ({page}) => {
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

  test('(b) the roadmap shows M0 to M5 and the quality track in two groups and agrees with the status logic', async ({page}) => {
    await open(page);
    const ids = db.milestones.map(m => m.id);
    for (const id of ['M0', 'M1', 'M2', 'M3', 'M4', 'M5']) expect(ids).toContain(id);
    await expect(page.locator('#view-overview article.milestone')).toHaveCount(roadmap.milestones.length);
    // the research milestones and the quality track are two groups, the quality track after the research milestones
    const trackOf = id => (db.milestones.find(m => m.id === id).track === 'quality' ? 'quality' : 'research');
    expect(roadmap.milestones.some(m => trackOf(m.id) === 'quality')).toBe(true);
    for (const track of ['research', 'quality']) {
      const group = page.locator(`#view-overview .milestone-group[data-track="${track}"]`);
      const expected = roadmap.milestones.filter(m => trackOf(m.id) === track).map(m => `ms-${m.id}`);
      await expect(group).toHaveCount(1);
      expect(await group.locator('article.milestone').evaluateAll(els => els.map(e => e.id))).toEqual(expected);
    }
    await expect(page.locator('#view-overview .milestone-group[data-track="quality"] h4').first()).toHaveText('Quality track');
    expect(await page.evaluate(() => Boolean(document.querySelector('.milestone-group[data-track="research"]').compareDocumentPosition(document.querySelector('.milestone-group[data-track="quality"]')) & Node.DOCUMENT_POSITION_FOLLOWING))).toBe(true);
    for (const m of roadmap.milestones) {
      const article = page.locator(`#view-overview .milestone-group[data-track="${trackOf(m.id)}"] ${byId(`ms-${m.id}`)}`);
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
  test('(h) the banner is visible on all six views', async ({page}) => {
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

// ---- quality and standards ------------------------------------------------------------------------------------------

const statusLabel = (d, id) => d.standardStatuses.find(s => s.id === id)?.label ?? id;
const flatRequirements = d => standardsView(d).flatMap(s => s.requirements.map(r => ({s, r})));
const section = (page, id) => page.locator(`section[aria-labelledby="${id}"]`);

test.describe('quality view, real data', () => {
  test('every standard and requirement is drawn and shows the status the records support', async ({page}) => {
    const problems = [];
    page.on('console', m => { if (['error', 'warning'].includes(m.type())) problems.push(`console ${m.type()}: ${m.text()}`); });
    page.on('pageerror', e => problems.push(`page error: ${e.message}`));
    await open(page, 'quality');
    const standards = standardsView(db), all = flatRequirements(db);
    expect(all.length).toBeGreaterThan(0);
    await expect(page.locator('#view-quality li.standard')).toHaveCount(standards.length);
    await expect(page.locator('#view-quality li.stdreq')).toHaveCount(all.length);
    for (const s of standards) {
      const box = page.locator(`#view-quality ${byId(`std-${s.id}`)}`);
      await expect(box).toContainText(s.name);
      await expect(box).toContainText(s.wordingRead ? 'Wording read' : 'Wording not read');
      await expect(box).toContainText(`Standard as a whole: ${statusLabel(db, s.status)}`);
      for (const u of s.sources || []) await expect(box.locator('a[href]', {hasText: u}).first()).toHaveAttribute('href', u);
    }
    const rows = await page.locator('#view-quality li.stdreq').evaluateAll(els => els.map(e => ({id: e.id, status: e.dataset.status, supported: e.dataset.supported,
      shown: e.querySelector('.status-effective').textContent.trim(), claimedShown: e.querySelector('.status-claimed')?.textContent.trim() ?? null, text: e.textContent})));
    for (const {s, r} of all) {
      const row = rows.find(x => x.id === `stdreq-${r.id}`);
      expect(row, r.id).toBeTruthy();
      expect(row.shown, `${r.id} prominent status`).toBe(statusLabel(db, r.effective));
      expect(row.status, r.id).toBe(r.effective);
      expect(row.supported, r.id).toBe(String(r.supported));
      expect(row.text, r.id).toContain(r.text);
      for (const e of r.evidence) expect(row.text, `${r.id} evidence`).toContain(e.ref);
      for (const d of r.deviations || []) expect(row.text, `${r.id} deviation`).toContain(d);
      if (r.supported) { expect(row.claimedShown, r.id).toBeNull(); expect(row.text).not.toContain('Entered status not supported'); }
      else { expect(row.claimedShown, r.id).toBe(statusLabel(db, r.claimed)); expect(row.text).toContain(r.reason); expect(row.text).toContain('Entered status not supported'); }
      expect(row.text.includes('Re-check needed'), `${r.id} re-check mark`).toBe(r.needsRecheck || r.evidence.some(e => e.recheck));
    }
    await page.waitForLoadState('networkidle');
    expect(problems).toEqual([]);
  });

  test('the frame makes no claim of conformity; the summary agrees with the logic', async ({page}) => {
    await open(page, 'quality');
    const frame = page.locator('#q-frame');
    await expect(frame).toContainText('no statement of conformity');
    await expect(frame).toContainText('no certification');
    await expect(frame).toContainText('no independent validation');
    const text = await page.locator('#view-quality').innerText();
    expect(text).not.toMatch(/\b(is|are|was|were) (fully )?(compliant|conformant|certified)\b|conforms? to|complies with/i);
    const q = overview(db).quality, t = traceability(db), summary = page.locator('#q-summary').locator('..');
    await expect(summary).toContainText(`${q.standards} standards with ${q.requirementsOfStandards} requirements`);
    await expect(summary).toContainText(`${q.met} of ${q.requirementsOfStandards}`);
    await expect(summary).toContainText(`${q.verified} of ${q.projectRequirements}`);
    await expect(summary.locator('dt', {hasText: 'Traceability gaps'}).locator('+ dd')).toHaveText(String(t.gaps.length));
    await expect(summary.locator('dt', {hasText: 'Broken references'}).locator('+ dd')).toHaveText(String(t.broken.length));
    await expect(summary.locator('dt', {hasText: 'Statuses the records do not support'}).locator('+ dd')).toContainText(`${q.unsupported.length}`);
  });

  test('the filters narrow the register and the reset restores it', async ({page}) => {
    await open(page, 'quality');
    const all = flatRequirements(db), standards = standardsView(db);
    const shown = page.locator('#view-quality li.stdreq:visible');
    await expect(shown).toHaveCount(all.length);
    await expect(page.locator('#q-count')).toHaveText(`Showing ${all.length} of ${all.length} requirements in ${standards.length} of ${standards.length} standards.`);
    // by status: every status of the register
    for (const st of db.standardStatuses) {
      await page.locator('#q-status').selectOption(st.id);
      const expected = all.filter(({r}) => r.effective === st.id);
      await expect(shown).toHaveCount(expected.length);
      const ids = await shown.evaluateAll(els => els.map(e => e.id));
      expect(ids.sort()).toEqual(expected.map(({r}) => `stdreq-${r.id}`).sort());
      await expect(page.locator('#view-quality li.standard:visible')).toHaveCount(new Set(expected.map(({s}) => s.id)).size);
    }
    await page.locator('#q-status').selectOption('');
    // by standard
    const withReqs = standards.find(s => s.requirements.length);
    await page.locator('#q-standard').selectOption(withReqs.id);
    await expect(shown).toHaveCount(withReqs.requirements.length);
    await expect(page.locator('#view-quality li.standard:visible')).toHaveCount(1);
    // only with open deviations
    await page.locator('#q-standard').selectOption('');
    await page.locator('#q-deviations').check();
    await expect(shown).toHaveCount(all.filter(({r}) => (r.deviations || []).length).length);
    // combined
    await page.locator('#q-standard').selectOption(withReqs.id);
    await expect(shown).toHaveCount(withReqs.requirements.filter(r => (r.deviations || []).length).length);
    await page.locator('#q-reset').click();
    await expect(shown).toHaveCount(all.length);
    await expect(page.locator('#q-status')).toHaveValue('');
    await expect(page.locator('#q-standard')).toHaveValue('');
    await expect(page.locator('#q-deviations')).not.toBeChecked();
    await expect(page.locator('#q-empty')).toBeHidden();
  });

  test('a filter that hides everything says so, and a link to a hidden requirement clears the filter', async ({page}) => {
    await open(page, 'quality');
    const all = flatRequirements(db), standards = standardsView(db);
    let combo = null;
    for (const st of db.standardStatuses) for (const s of standards) if (!all.some(x => x.s.id === s.id && x.r.effective === st.id)) { combo = {st: st.id, s: s.id}; break; }
    expect(combo, 'some combination of status and standard has no requirement').not.toBeNull();
    await page.locator('#q-status').selectOption(combo.st);
    await page.locator('#q-standard').selectOption(combo.s);
    await expect(page.locator('#view-quality li.stdreq:visible')).toHaveCount(0);
    await expect(page.locator('#view-quality li.standard:visible')).toHaveCount(0);
    await expect(page.locator('#q-empty')).toBeVisible();
    await expect(page.locator('#q-empty')).toContainText('No requirement matches these filters');
    await expect(page.locator('#q-count')).toContainText('Showing 0 of');
    // a link to a requirement the filter hides opens it
    const target = all.find(({s}) => s.id !== combo.s).r;
    await page.evaluate(id => { location.hash = `#stdreq-${id}`; }, target.id);
    await expect(page.locator(byId(`stdreq-${target.id}`))).toBeVisible();
    await expect(page.locator('#q-empty')).toBeHidden();
  });

  test('project requirements show their status, the reason when open and their verification', async ({page}) => {
    await open(page, 'quality');
    const reqs = requirementsView(db);
    await expect(page.locator('#view-quality tr[id^="req-"]')).toHaveCount(reqs.length);
    expect(reqs.some(r => r.status === 'open')).toBe(true);
    for (const r of reqs) {
      const row = page.locator(`#view-quality ${byId(`req-${r.id}`)}`);
      await expect(row).toHaveAttribute('data-status', r.status);
      await expect(row).toContainText(r.text);
      await expect(row).toContainText(r.status === 'verified' ? 'Verified' : 'Open');
      if (r.status === 'open') await expect(row).toContainText(r.why);
      for (const v of r.verification) await expect(row).toContainText(v.ref);
    }
  });

  test('the traceability chains are drawn, every gap is listed and a broken reference is an error', async ({page}) => {
    await open(page, 'quality');
    const t = traceability(db);
    for (const c of t.chains) {
      const row = page.locator(`#view-quality ${byId(`chain-${c.id}`)}`);
      await expect(row).toContainText(c.title);
      for (const id of [...c.protocols, ...c.runs, ...c.findings, ...c.decisions, ...c.milestones, ...c.requirements, ...c.counterChecks.map(x => x.id)]) await expect(row).toContainText(id);
      for (const p of c.protocols) await expect(row.locator(`a[href="#protocol-${p}"]`)).toHaveCount(1);
    }
    expect(t.gaps.length).toBeGreaterThan(0);
    const rows = page.locator('#view-quality tr.gap');
    await expect(rows).toHaveCount(t.gaps.length);
    const texts = await rows.evaluateAll(els => els.map(e => e.textContent));
    for (const g of t.gaps) expect(texts.some(x => x.includes(g.subject) && x.includes(g.kind) && x.includes(g.text)), `${g.subject} ${g.kind}`).toBe(true);
    // a hypothesis in a gap is a link into the experiments view
    const hyp = t.gaps.find(g => db.questions.get(g.subject)?.kind === 'hypothesis');
    if (hyp) {
      await page.locator(`#view-quality tr.gap a[href="#hypothesis-${hyp.subject}"]`).first().click();
      await expect(page.locator('#view-experiments')).toBeVisible();
    }
    await open(page, 'quality');
    if (t.broken.length) { await expect(page.locator('#q-broken')).toHaveAttribute('role', 'alert'); await expect(page.locator('#q-broken li.broken')).toHaveCount(t.broken.length); }
    else await expect(page.locator('#q-broken')).toContainText('No broken reference');
  });

  test('people and AI assistance are recorded in separate sections; no AI tool is listed as a person', async ({page}) => {
    await open(page, 'quality');
    const people = section(page, 'q-people'), ai = section(page, 'q-ai');
    await expect(people).toHaveCount(1);
    await expect(ai).toHaveCount(1);
    await expect(people.locator('li.person')).toHaveCount(db.people.length);
    await expect(ai.locator('li.ai-record')).toHaveCount(db.aiAssistance.length);
    await expect(people.locator('li.ai-record')).toHaveCount(0);
    expect(await ai.locator('li.person').count()).toBe(0);
    const peopleText = await people.innerText();
    for (const p of db.people) {
      const box = people.locator(byId(`person-${p.id}`));
      await expect(box).toContainText(p.handle);
      if (p.name) await expect(box).toContainText(p.name);
      if (p.orcid) await expect(box.locator(`a[href="${p.orcid}"]`)).toHaveCount(1);
      if (!p.confirmedByContributor) await expect(box).toContainText('Proposed, not confirmed by the contributor');
      if (p.notRecorded) await expect(box).toContainText(p.notRecorded);
      for (const r of p.roles) { await expect(box).toContainText(r.role); await expect(box).toContainText(r.what); }
    }
    for (const a of db.aiAssistance) {
      expect(peopleText).not.toContain(a.tool);
      expect(peopleText).not.toContain(a.model);
      const box = ai.locator(byId(`ai-${a.id}`));
      await expect(box).toContainText(a.model);
      await expect(box).toContainText(a.humanDecision);
      for (const x of [...a.tasks, ...a.inputs, ...a.outputs]) await expect(box).toContainText(x);
    }
    await expect(ai).toContainText('not an author and not a contributor');
    await expect(section(page, 'q-class').locator('tbody tr')).toHaveCount(db.classification.length);
    const reviews = [...db.reviews.values()];
    await expect(section(page, 'q-reviews').locator('li.review')).toHaveCount(reviews.length);
    for (const r of reviews) {
      const box = page.locator(byId(`review-${r.id}`));
      await expect(box).toHaveAttribute('data-independent', String(Boolean(r.independent)));
      await expect(box).toContainText(r.independent ? 'Independent' : 'Not independent');
      await expect(box).toContainText(r.scope);
      await expect(box).toContainText(r.outcome);
    }
  });

  test('the filters and the register can be used with the keyboard alone', async ({page}) => {
    await open(page, 'quality');
    const all = flatRequirements(db);
    await page.locator('#h-quality').focus();
    for (let i = 0; i < 40 && !(await page.evaluate(() => document.activeElement?.id === 'q-status')); i++) await page.keyboard.press('Tab');
    await expect(page.locator('#q-status')).toBeFocused();
    expect(await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle)).not.toBe('none');
    await expect(page.locator('label', {hasText: 'Status'}).locator('#q-status')).toHaveCount(1);
    await page.keyboard.press('ArrowDown');   // first status of the register
    const first = db.standardStatuses[0].id;
    await expect(page.locator('#q-status')).toHaveValue(first);
    await expect(page.locator('#view-quality li.stdreq:visible')).toHaveCount(all.filter(({r}) => r.effective === first).length);
    await page.keyboard.press('Tab');
    await expect(page.locator('#q-standard')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('#q-deviations')).toBeFocused();
    await page.keyboard.press('Space');
    await expect(page.locator('#q-deviations')).toBeChecked();
    await expect(page.locator('#view-quality li.stdreq:visible')).toHaveCount(all.filter(({r}) => r.effective === first && (r.deviations || []).length).length);
    await page.keyboard.press('Tab');
    await expect(page.locator('#q-reset')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.locator('#view-quality li.stdreq:visible')).toHaveCount(all.length);
    await expect(page.locator('#q-status')).toHaveValue('');
    // the tables sit in scrollable regions that the keyboard can reach
    for (const region of await page.locator('#view-quality .table-scroll').all()) await expect(region).toHaveAttribute('tabindex', '0');
  });

  test('the presentation names the quality track in one line with links', async ({page}) => {
    await open(page, 'present');
    const q = overview(db).quality, line = page.locator('#p-quality');
    await expect(line).toContainText(`${q.met} of ${q.requirementsOfStandards} requirements`);
    await expect(line).toContainText('not conformity with a standard');
    for (const m of db.milestones.filter(m => m.track === 'quality')) await expect(line.locator(`a[href="#ms-${m.id}"]`)).toHaveCount(1);
    await line.locator('a[href="#quality"]').click();
    await expect(page.locator('#view-quality')).toBeVisible();
  });
});

test.describe('quality view, demo data', () => {
  test('an unsupported status is shown as not supported with its reason; the demo marking is visible', async ({page}) => {
    await open(page, 'quality', true);
    const all = flatRequirements(demoDb);
    const unsupported = all.filter(({r}) => !r.supported), met = all.filter(({r}) => r.supported && r.effective === 'requirement-met'), na = all.filter(({r}) => r.effective === 'not-applicable');
    expect(unsupported.length).toBeGreaterThan(0);
    expect(met.length).toBeGreaterThan(0);
    expect(na.length).toBeGreaterThan(0);
    await expect(page.locator('#demo-banner')).toBeVisible();
    await expect(page.locator('#view-quality')).toContainText('Demo: every standard');
    expect(await page.locator('#view-quality li.stdreq').count()).toBe(all.length);
    await expect(page.locator('#view-quality').getByText('Demo record').first()).toBeVisible();
    for (const {r} of unsupported) {
      const row = page.locator(byId(`stdreq-${r.id}`));
      await expect(row).toContainText('Entered status not supported');
      await expect(row.locator('.status-claimed')).toHaveText(statusLabel(demoDb, r.claimed));
      await expect(row.locator('.status-effective')).toHaveText(statusLabel(demoDb, r.effective));
      await expect(row).toContainText(r.reason);
      expect(r.effective).not.toBe(r.claimed);
    }
    for (const {r} of met) { await expect(page.locator(byId(`stdreq-${r.id}`)).locator('.status-effective')).toHaveText(statusLabel(demoDb, 'requirement-met')); await expect(page.locator(byId(`stdreq-${r.id}`))).not.toContainText('Entered status not supported'); }
    for (const {r} of na) await expect(page.locator(byId(`stdreq-${r.id}`)).locator('.status-effective')).toHaveText(statusLabel(demoDb, 'not-applicable'));
    const unread = demoDb.standards.find(s => !s.wordingRead);
    expect(unread).toBeTruthy();
    await expect(page.locator(byId(`std-${unread.id}`))).toContainText('Wording not read');
    // a demo requirement that claims "met" in a standard whose wording was not read is lowered, with that reason
    const capped = all.find(({s, r}) => s.id === unread.id && r.claimed === 'requirement-met');
    await expect(page.locator(byId(`stdreq-${capped.r.id}`))).toContainText('the wording of the standard was not read');
    // filter by "only open deviations" on the demo data
    await page.locator('#q-deviations').check();
    await expect(page.locator('#view-quality li.stdreq:visible')).toHaveCount(all.filter(({r}) => (r.deviations || []).length).length);
  });

  test('demo requirements, traceability, people, AI assistance and reviews exercise the non-empty states', async ({page}) => {
    await open(page, 'quality', true);
    const reqs = requirementsView(demoDb), t = traceability(demoDb);
    const open1 = reqs.find(r => r.status === 'open'), ver = reqs.find(r => r.status === 'verified');
    expect(open1 && ver).toBeTruthy();
    await expect(page.locator(byId(`req-${open1.id}`))).toContainText(open1.why);
    await expect(page.locator(byId(`req-${ver.id}`))).toContainText('Verified');
    await expect(page.locator('#view-quality tr.gap')).toHaveCount(t.gaps.length);
    const person = demoDb.people.find(p => !p.confirmedByContributor);
    expect(person).toBeTruthy();
    await expect(page.locator(byId(`person-${person.id}`))).toContainText('Proposed, not confirmed by the contributor');
    expect(demoDb.aiAssistance.length).toBeGreaterThan(0);
    await expect(section(page, 'q-ai').locator('li.ai-record')).toHaveCount(demoDb.aiAssistance.length);
    await expect(section(page, 'q-people').locator('li.ai-record')).toHaveCount(0);
    const review = [...demoDb.reviews.values()].find(r => !r.independent);
    expect(review).toBeTruthy();
    await expect(page.locator(byId(`review-${review.id}`))).toContainText('Not independent');
    // the demo roadmap has no quality track: no group heading is drawn for it
    await open(page, 'overview', true);
    expect(demoDb.milestones.some(m => m.track === 'quality')).toBe(false);
    await expect(page.locator('#view-overview .milestone-group[data-track="quality"]')).toHaveCount(0);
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
