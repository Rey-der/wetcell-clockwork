#!/usr/bin/env node
// Runner for protocol P-VIS-1 (data/protocols.json): visible share of the components in the first viewport,
// by layout boxes (MV-vis-dom) and by pixel census (MV-vis-pixel), on the CSS baselines A1 and A2.
//
//   node experiments/vis.mjs controls                         constructed cases with known answers, both methods
//   node experiments/vis.mjs pilot                            development set D, box method: checks the procedure
//   node experiments/vis.mjs compare --method dom|pixel [--check repetition|counter-measurement --of R-0003]
//   node experiments/vis.mjs evaluate --dom R-.. --pixel R-.. [--repeat R-..] [--repeat-pixel R-..]
//
// Every run writes an immutable record to data/runs/ and its raw data to experiments/data/<run>/.
import {chromium} from '@playwright/test';
import os from 'node:os';
import {execFileSync} from 'node:child_process';
import {existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {start} from '../tools/serve.mjs';
import {SETS, shuffled} from './geometry.js';
import {measureBoxes, censusColours, censusStyles, HIDE_COVERS} from './visibility.js';
import {decodePng, countColours} from './png.js';
import {perArchitecture, difference, agreement, scatter, controlResult, FULLY_VISIBLE} from './vis-evaluate.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 4175, ORIGIN = `http://127.0.0.1:${PORT}`, SEED = 1619;
const PROTOCOL = JSON.parse(readFileSync(join(ROOT, 'data', 'protocols.json'), 'utf8')).items.find(p => p.id === 'P-VIS-1');
const CONTRACT = JSON.parse(readFileSync(join(ROOT, 'demo', 'data', 'contract.json'), 'utf8'));
const SELECTORS = CONTRACT.selectors;
const MANDATORY = CONTRACT.components.filter(c => c.mandatory).map(c => c.id);
// Expected shares of the constructed cases at 800 x 600 (experiments/fixtures/visibility-controls.css).
const CONTROL_CASES = {valid: 1, 'under-bar': 0.7, 'half-below': 0.5, 'clip-2': 0.98, 'clip-3': 0.97, 'vh-half': 0.5};
// What a run measures with. A later commit that touches one of these marks the run for a re-check.
const CODE = ['experiments/vis.mjs', 'experiments/visibility.js', 'experiments/vis-evaluate.js', 'experiments/png.js', 'experiments/geometry.js', 'tools/serve.mjs'];
const SUBJECT = ['demo', 'baselines'], FIXTURE = ['experiments/fixtures'];
const git = (...args) => { try { return execFileSync('git', args, {cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']}).trim(); } catch { return null; } };
const option = (args, name) => { const i = args.indexOf('--' + name); return i >= 0 ? args[i + 1] : undefined; };

async function withPage(browser, url, size, measure, {bypassCSP = false} = {}) {
  const context = await browser.newContext({viewport: {width: size.w, height: size.h}, deviceScaleFactor: 1, colorScheme: 'light', reducedMotion: 'reduce', bypassCSP});
  const page = await context.newPage(), errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  page.on('requestfailed', r => errors.push('request failed: ' + r.url()));
  page.on('response', r => { if (r.status() >= 400) errors.push(`status ${r.status()}: ${r.url()}`); });
  try {
    await page.goto(url, {waitUntil: 'load'});
    const failedFonts = await page.evaluate(() => document.fonts.ready.then(() => [...document.fonts].filter(f => f.status === 'error').map(f => f.family)));
    for (const family of failedFonts) errors.push('font failed to load: ' + family);
    return {...await measure(page), errors};
  } finally { await context.close(); }
}

const byBoxes = page => page.evaluate(measureBoxes, SELECTORS);

async function byPixels(page) {
  const ids = await page.evaluate(s => [...document.querySelectorAll(s.components)].map(e => e.getAttribute(s.idAttribute)), SELECTORS);
  const colours = censusColours(ids);
  // Layout boxes are read here only as a safeguard: to show that the census stylesheet did not move anything.
  // They do not enter the measured value.
  const boxes = () => page.evaluate(s => [...document.querySelectorAll(s.components)].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }), SELECTORS);
  const before = await boxes();
  await page.addStyleTag({content: censusStyles(colours, SELECTORS.idAttribute)});
  const viewImage = decodePng(await page.screenshot({fullPage: false, animations: 'disabled'}));
  const view = countColours(viewImage, colours);
  await page.addStyleTag({content: HIDE_COVERS(SELECTORS.covers)});
  const fullImage = decodePng(await page.screenshot({fullPage: true, animations: 'disabled'}));
  const full = countColours(fullImage, colours);
  const after = await boxes();
  const layoutShift = Math.max(0, ...before.flatMap((r, i) => r.map((v, k) => Math.abs(v - after[i][k]))));
  const components = Object.fromEntries(ids.map(id => [id, {share: full[id] > 0 ? view[id] / full[id] : null, visiblePixels: view[id], totalPixels: full[id]}]));
  return {components, viewport: {w: viewImage.width, h: viewImage.height}, pagePicture: {w: fullImage.width, h: fullImage.height}, layoutShift};
}

function nextRunId() {
  const dir = join(ROOT, 'data', 'runs');
  const numbers = existsSync(dir) ? readdirSync(dir).map(f => /^R-(\d{4})\.json$/.exec(f)).filter(Boolean).map(m => Number(m[1])) : [];
  return 'R-' + String(Math.max(0, ...numbers) + 1).padStart(4, '0');
}

async function environment(browser) {
  return {browser: `${browser.browserType().name()} ${browser.version()}`, channel: process.env.CW_BROWSER_CHANNEL ?? 'msedge', headless: true, deviceScaleFactor: 1, colorScheme: 'light',
    os: `${os.type()} ${os.release()} ${os.arch()}`, cpu: os.cpus()[0]?.model.trim(), cores: os.cpus().length, memoryGb: Math.round(os.totalmem() / 2 ** 30), node: process.version};
}

function saveRun(record, raw) {
  const id = nextRunId(), dataDir = join('experiments', 'data', id), codePaths = record.codePaths;
  mkdirSync(join(ROOT, dataDir), {recursive: true});
  writeFileSync(join(ROOT, dataDir, 'raw.json'), JSON.stringify(raw, null, 1) + '\n', 'utf8');
  // "dirty" means: the code or the pages this run measured differ from the commit named in the record.
  const dirty = !!git('status', '--porcelain', '--', ...codePaths, 'data/protocols.json');
  let snapshot = null;
  if (dirty) { snapshot = join(dataDir, 'uncommitted.diff').replace(/\\/g, '/'); writeFileSync(join(ROOT, snapshot), (git('diff', 'HEAD', '--', ...codePaths, 'data/protocols.json') || '') + '\n', 'utf8'); }
  const full = {id, protocol: PROTOCOL.id, protocolVersion: PROTOCOL.version, at: new Date().toISOString(), commit: git('rev-parse', '--short', 'HEAD'), dirty, snapshot,
    command: 'node experiments/vis.mjs ' + process.argv.slice(2).join(' '), models: [], data: dataDir.replace(/\\/g, '/') + '/', ...record};
  writeFileSync(join(ROOT, 'data', 'runs', id + '.json'), JSON.stringify(full, null, 2) + '\n', 'utf8');
  console.log(`${id} ${full.validity} (${full.evidenceKind}${full.checkKind ? ', ' + full.checkKind : ''}): ${full.outcome}`);
  return id;
}

async function session(work) {
  const server = await start(PORT), browser = await chromium.launch({channel: process.env.CW_BROWSER_CHANNEL ?? 'msedge', headless: true});
  try { return await work(browser, await environment(browser)); } finally { await browser.close(); await new Promise(done => server.close(done)); }
}

async function controls() {
  await session(async (browser, env) => {
    const url = `${ORIGIN}/experiments/fixtures/visibility-controls.html`, size = {w: 800, h: 600};
    for (const [method, measure, bypassCSP] of [['MV-vis-dom', byBoxes, false], ['MV-vis-pixel', byPixels, true]]) {
      const measured = await withPage(browser, url, size, measure, {bypassCSP}), result = controlResult(measured.components, CONTROL_CASES);
      const shifted = measured.layoutShift > 0.01, ok = result.passed && !measured.errors.length && !shifted;
      saveRun({title: `Control cases for ${method}`, phase: 'controls', method, parameters: {viewport: size, expected: CONTROL_CASES, resolution: 0.005}, environment: env,
        validity: measured.errors.length || shifted ? 'invalid' : 'valid', validityReason: measured.errors.join('; ') || (shifted ? 'the census stylesheet moved the layout' : undefined), evidenceKind: 'synthetic-control', checkKind: null, passed: ok,
        codePaths: [...CODE, ...FIXTURE],
        outcome: `${result.cases.filter(c => c.ok).length} of ${result.cases.length} constructed cases within 0.005 of the expected share; near-tolerance cases ${result.separatesNearTolerance ? 'separated' : 'NOT separated'}: ${ok ? 'passed' : 'FAILED'}`},
      {measured, result});
    }
  });
}

async function sweep(browser, method, sets, archs) {
  const measure = method === 'pixel' ? byPixels : byBoxes;
  const cases = shuffled(sets.flatMap(set => SETS[set].flatMap(size => archs.map(arch => ({set, arch, ...size})))), SEED);
  const states = [];
  for (const [index, c] of cases.entries()) {
    const measured = await withPage(browser, `${ORIGIN}/demo/?arch=${c.arch}`, c, measure, {bypassCSP: method === 'pixel'});
    states.push({order: index, ...c, ...measured});
  }
  return states;
}

function describe(states) {
  const per = perArchitecture({states}, MANDATORY);
  return Object.entries(per).map(([arch, v]) => `${arch}: ${v.fullyVisible} of ${v.states} states fully visible, median worst share ${v.medianWorstShare}`).join('; ');
}

function validity(states) {
  const errors = states.flatMap(s => s.errors.map(e => `${s.arch} ${s.w}x${s.h}: ${e}`)), shifted = states.filter(s => s.layoutShift > 0.01).length;
  const wrongSize = states.filter(s => s.viewport.w !== s.w || s.viewport.h !== s.h).length;
  const reason = errors.length ? `${errors.length} page error(s), first: ${errors.slice(0, 3).join('; ')}` : shifted ? `${shifted} states changed layout during the pixel census` : wrongSize ? `${wrongSize} states were not measured at the requested viewport size` : null;
  return {validity: reason ? 'invalid' : 'valid', validityReason: reason || undefined, failureCause: reason ? 'not classified yet' : undefined};
}

async function pilot() {
  await session(async (browser, env) => {
    const states = await sweep(browser, 'dom', ['D'], ['a1', 'a2']);
    saveRun({title: 'Pilot on the development set (procedure check, not part of the comparison)', phase: 'pilot', method: 'MV-vis-dom', parameters: {sets: ['D'], architectures: ['a1', 'a2'], content: 'C0', typography: 'T0', seed: SEED, order: 'shuffled', fullyVisibleFrom: FULLY_VISIBLE},
      environment: env, ...validity(states), evidenceKind: 'pilot', checkKind: null, codePaths: [...CODE, ...SUBJECT], outcome: describe(states)}, {states});
  });
}

async function compare(args) {
  const method = option(args, 'method') === 'pixel' ? 'pixel' : 'dom', checkKind = option(args, 'check') || null, of = option(args, 'of') || null;
  await session(async (browser, env) => {
    const states = await sweep(browser, method, ['H', 'X'], ['a1', 'a2']);
    saveRun({title: `Comparison A1 against A2 on the holdout and extreme sets, ${method === 'pixel' ? 'pixel census' : 'layout boxes'}${checkKind === 'repetition' ? ', second pass' : ''}`, phase: 'comparison', method: method === 'pixel' ? 'MV-vis-pixel' : 'MV-vis-dom',
      parameters: {sets: ['H', 'X'], architectures: ['a1', 'a2'], content: 'C0', typography: 'T0', seed: SEED, order: 'shuffled', fullyVisibleFrom: FULLY_VISIBLE}, environment: env,
      ...validity(states), evidenceKind: 'run', checkKind, counterOf: of, codePaths: [...CODE, ...SUBJECT], outcome: describe(states)}, {states});
  });
}

function evaluate(args) {
  const load = id => JSON.parse(readFileSync(join(ROOT, 'experiments', 'data', id, 'raw.json'), 'utf8'));
  const domId = option(args, 'dom'), pixelId = option(args, 'pixel'), repeatId = option(args, 'repeat'), repeatPixelId = option(args, 'repeat-pixel');
  const dom = load(domId), out = {protocol: PROTOCOL.id, protocolVersion: PROTOCOL.version, evaluatedAt: new Date().toISOString(), commit: git('rev-parse', '--short', 'HEAD'),
    runs: {dom: domId, pixel: pixelId || null, repeat: repeatId || null, repeatPixel: repeatPixelId || null}, mandatory: MANDATORY,
    perArchitecture: perArchitecture(dom, MANDATORY), difference: difference(dom, MANDATORY, 'a1', 'a2', {seed: SEED})};
  for (const set of [...new Set(dom.states.map(s => s.set))]) (out.perSet ??= {})[set] = perArchitecture({states: dom.states.filter(s => s.set === set)}, MANDATORY);
  if (pixelId) { const pixel = load(pixelId); out.methodAgreement = agreement(dom, pixel); out.perArchitecturePixel = perArchitecture(pixel, MANDATORY); out.differencePixel = difference(pixel, MANDATORY, 'a1', 'a2', {seed: SEED}); }
  if (repeatId) out.scatter = scatter(dom, load(repeatId));
  if (repeatPixelId && pixelId) out.scatterPixel = scatter(load(pixelId), load(repeatPixelId));
  const file = join('experiments', 'data', `evaluation-${domId}${pixelId ? '-' + pixelId : ''}.json`);
  writeFileSync(join(ROOT, file), JSON.stringify(out, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify({...out, methodAgreement: out.methodAgreement && {...out.methodAgreement, disagreements: out.methodAgreement.disagreements.slice(0, 12)}}, null, 1));
  console.log('written: ' + file.replace(/\\/g, '/'));
}

const [command, ...args] = process.argv.slice(2);
await ({controls, pilot, compare, evaluate}[command] || (() => { console.error('commands: controls, pilot, compare, evaluate'); process.exit(2); }))(args);
