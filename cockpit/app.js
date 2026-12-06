// Research cockpit: a read-only view of the project's data files. All status rules live in logic.js; this file only
// loads the data, calls the logic and draws the result. Text always goes through textContent, never innerHTML.
import {DATA_FILES, buildDb, resolveRef, hypothesisStatus, taskView, compareMethods, unreportedEvents, overview} from './logic.js';

const DEMO = new URLSearchParams(location.search).get('demo') === '1';
const BASE = new URL(DEMO ? './demo-data/' : '../data/', import.meta.url);
const VIEWS = {
  overview: 'Overview and roadmap', methods: 'Methods and comparisons', experiments: 'Experiments and questions',
  chronicle: 'Chronicle and updates', present: 'Presentation',
};
const resetters = [];   // functions that clear the filters, so that a link target is never hidden by a filter

// ---- small helpers --------------------------------------------------------------------------------------

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  const add = k => {
    if (k == null || k === false) return;
    if (Array.isArray(k)) k.forEach(add);
    else el.append(typeof k === 'string' || typeof k === 'number' ? document.createTextNode(String(k)) : k);
  };
  kids.forEach(add);
  return el;
}
const code = text => h('code', null, text);
const chip = (text, tone = 'neutral') => h('span', {class: `chip chip-${tone}`}, text);
const slug = s => String(s).replace(/\s+/g, '_');
const anchor = (kind, id) => `${kind}-${slug(id)}`;
const hashLink = (kind, id, text) => h('a', {href: `#${encodeURIComponent(anchor(kind, id))}`}, text ?? id);
const joined = (list, mk) => list.map(mk).flatMap((c, i) => i ? [', ', c] : [c]);
const none = text => h('p', {class: 'empty'}, text);

function formatTime(iso) {
  if (!iso) return 'unknown';
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? String(iso) : `${d.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
}
const time = iso => h('time', {datetime: iso || ''}, formatTime(iso));

function dl(pairs, cls) {
  const list = h('dl', {class: cls || 'facts'});
  for (const [label, value] of pairs) {
    if (value == null || value === '' || (Array.isArray(value) && !value.length)) continue;
    list.append(h('dt', null, label), h('dd', null, value));
  }
  return list;
}
function tableWrap(label, table) {
  return h('div', {class: 'table-scroll', role: 'region', 'aria-label': label, tabindex: '0'}, table);
}
function section(id, title, ...kids) {
  return h('section', {class: 'block', 'aria-labelledby': id}, h('h3', {id}, title), kids);
}
const humanize = key => { const s = key.replace(/([A-Z])/g, ' $1').toLowerCase(); return s[0].toUpperCase() + s.slice(1); };

// Simple inline Markdown: **bold** and `code` only.
function inlineMd(text) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/).filter(Boolean).map(part =>
    part.startsWith('**') ? h('strong', null, part.slice(2, -2)) : part.startsWith('`') ? code(part.slice(1, -1)) : part);
}
function numberedItems(markdown) {
  const items = [];
  for (const line of markdown.split(/\r?\n/)) {
    const m = /^\s*\d+\.\s+(.*)$/.exec(line);
    if (m) items.push(m[1]);
    else if (items.length && /^\s+\S/.test(line)) items[items.length - 1] += ' ' + line.trim();
  }
  return items;
}

// ---- loading ----------------------------------------------------------------------------------------------

async function getJson(path, optional) {
  const response = await fetch(new URL(path, BASE), {cache: 'no-store'});
  if (!response.ok) {
    if (optional) return null;
    throw new Error(`${path}: HTTP ${response.status}`);
  }
  return response.json();
}

async function loadAll() {
  const raw = {}, problems = [];
  await Promise.all(DATA_FILES.map(async name => { raw[name] = await getJson(`${name}.json`); }));
  raw.derived = await getJson('derived/state.json', true) || {};
  const runFiles = raw.derived.runFiles || [];
  const runs = await Promise.all(runFiles.map(async file => {
    try { return await getJson(`runs/${file}`); } catch (error) { problems.push(`run file ${file} could not be read (${error.message})`); return null; }
  }));
  raw.runs = runs.filter(Boolean);
  return {db: buildDb(raw), evaluated: Boolean(raw.derived.meta), problems};
}

// ---- evidence references ------------------------------------------------------------------------------------

function refHref(db, r) {
  if (r.kind === 'file') return r.ok ? `/${r.id}` : null;
  if (r.kind === 'commit') return r.ok && db.project.repository ? `${db.project.repository.replace(/\/$/, '')}/commit/${r.id}` : null;
  if (['check', 'run', 'finding', 'decision'].includes(r.kind)) return r.record ? `#${encodeURIComponent(anchor(r.kind, r.id))}` : null;
  return null;
}

/** One evidence reference as a list item: the link (if it leads anywhere), its state in words, the reason, the re-check mark. */
function refItem(db, r, counting) {
  const href = refHref(db, r);
  const label = href ? h('a', href.startsWith('#') ? {href} : {href, target: '_blank', rel: 'noopener noreferrer'}, code(r.ref)) : code(r.ref);
  const state = r.ok ? (counting ? 'Counts' : 'Resolves') : (counting ? 'Does not count' : 'Does not resolve');
  return h('li', {class: `ref ${r.ok ? 'ref-ok' : 'ref-bad'}`}, label, ' ', chip(state, r.ok ? 'ok' : 'bad'), ' ', h('span', {class: 'why'}, r.why),
    r.recheck ? h('span', {class: 'recheck'}, ' ', chip('Re-check needed', 'warn'), ' ', r.recheck) : null);
}
const refList = (db, refs, counting) => refs.length ? h('ul', {class: 'refs'}, refs.map(r => refItem(db, r, counting))) : null;
const resolveAll = (db, evidence) => (evidence || []).map(e => resolveRef(db, e.ref));

// ---- shared blocks: data state, milestones ---------------------------------------------------------------------

function dataState(db, evaluated) {
  if (!evaluated) {
    return h('div', {class: 'notice notice-warn', role: 'status'}, h('p', null, h('strong', null, 'The data has not been evaluated.')),
      h('p', null, 'No evaluation file (', code('data/derived/state.json'), ') was found, so the time of the data, the code state and the existence of referenced files and commits are unknown, and run files are not loaded. Run ', code('npm run evaluate'), ' in the repository root and reload this page.'));
  }
  const meta = db.derived.meta, local = meta.lastLocalCommit, remote = meta.lastRemote;
  return h('div', {class: 'state-grid'},
    dl([
      ['Time of the data', h('span', null, time(meta.generatedAt), ' (when the data was last evaluated)')],
      ['Code state', h('span', null, meta.branch ? ['Branch ', code(meta.branch), ', ', 'at ', code(meta.head || 'unknown')] : code(meta.head || 'unknown'), meta.dirty ? ', with uncommitted changes' : ', no uncommitted changes')],
    ], 'facts facts-state'),
    h('div', {class: 'two-facts'},
      h('div', {class: 'fact-card'}, h('h4', null, 'Last local commit'),
        local?.hash ? h('p', null, code(local.hash), ' at ', time(local.at)) : h('p', null, 'Unknown.'),
        h('p', {class: 'small'}, 'A commit exists on this machine; it is not a proof that anything was uploaded.')),
      h('div', {class: 'fact-card'}, h('h4', null, 'Last confirmed remote state'),
        remote ? (remote.hash
          ? h('p', null, 'Branch ', code(remote.branch), ' at ', code(remote.hash), ', checked ', time(remote.checkedAt), '. ', remote.matchesLocal ? 'Same as the local commit.' : 'Different from the local commit.')
          : h('p', null, 'Not confirmed: ', remote.note || 'the remote could not be reached or the branch is not pushed', ' (checked ', time(remote.checkedAt), ').'))
          : h('p', null, 'Not checked. The evaluation ran offline or without a remote.'),
        h('p', {class: 'small'}, 'Only a check against the remote counts as confirmation.'))));
}

function milestoneState(m) {
  if (m.reached) return {word: 'Reached', tone: 'ok'};
  if (m.allMet && m.waitingFor.length) return {word: `Criteria met, waiting for ${m.waitingFor.join(', ')}`, tone: 'warn'};
  return {word: 'Not reached', tone: 'neutral'};
}
const criteriaSentence = m => `${m.met} of ${m.total} criteria have evidence`;

function criterionItem(db, c, source) {
  const has = c.evidence.length > 0;
  const tone = c.met ? 'ok' : has ? 'bad' : 'neutral', word = c.met ? 'Evidence counts' : has ? 'Evidence does not count' : 'Open';
  return h('li', {class: 'criterion', id: anchor('crit', c.id), 'data-met': String(c.met), 'data-evidence': String(has)},
    h('p', {class: 'crit-head'}, code(c.id), ' ', chip(word, tone), c.needsRecheck ? [' ', chip('Re-check needed', 'warn')] : null),
    h('p', {class: 'crit-text'}, c.text),
    h('p', {class: 'small'}, c.allowed.length ? `Accepted evidence: ${c.allowed.join(' or ')}.` : null,
      source?.acceptsSyntheticControl ? ' A synthetic control case is accepted here.' : ' A synthetic control case does not count here.',
      source?.requiresCheckKind ? ` Must be labelled as a ${source.requiresCheckKind}.` : null),
    has ? refList(db, c.evidence, true) : h('p', {class: 'no-evidence'}, 'Evidence: ', h('strong', null, 'no evidence yet')),
    c.missing && has && !c.met ? h('p', {class: 'why-not'}, h('strong', null, 'Why it does not count: '), c.missing) : null);
}

function milestoneArticle(db, m) {
  const state = milestoneState(m), source = db.milestones.find(x => x.id === m.id);
  return h('article', {class: 'milestone', id: anchor('ms', m.id), 'data-reached': String(m.reached), 'aria-labelledby': `${anchor('ms', m.id)}-h`},
    h('header', null,
      h('h4', {id: `${anchor('ms', m.id)}-h`}, code(m.id), ' ', m.title),
      h('p', {class: 'milestone-line'}, chip(state.word, state.tone), ' ', h('span', {class: 'count'}, criteriaSentence(m)), m.needsRecheck ? [' ', chip('Re-check needed', 'warn')] : null),
      h('p', {class: 'small'}, `Criteria version ${m.criteriaVersion}. `, m.dependsOn.length ? ['Depends on ', m.dependsOn.map((d, i) => [i ? ', ' : '', hashLink('ms', d, d)])] : 'Depends on no other milestone.')),
    h('ul', {class: 'criteria'}, m.criteria.map(c => criterionItem(db, c, source.criteria.find(x => x.id === c.id)))));
}

// ---- view: overview ------------------------------------------------------------------------------------------------

function renderOverview(ctx) {
  const {db, evaluated, problems} = ctx, o = overview(db), roadmap = o.roadmap;
  const rq = [...db.questions.values()].find(q => q.kind === 'research-question');
  const view = h('section', {id: 'view-overview', class: 'view', 'aria-labelledby': 'h-overview', hidden: true},
    h('h2', {id: 'h-overview', tabindex: '-1'}, VIEWS.overview));

  view.append(section('ov-goal', 'Question and goal',
    h('p', {class: 'lead'}, db.project.name, db.project.tagline ? ` - ${db.project.tagline}` : null),
    rq ? h('p', {class: 'question'}, h('strong', null, 'Research question: '), rq.text) : null,
    h('p', null, h('strong', null, 'Goal: '), db.project.goal)));

  const problemNote = problems.length ? h('div', {class: 'notice notice-warn', role: 'status'}, h('p', null, problems.join('; '))) : null;
  view.append(section('ov-state', 'Data and code state', dataState(db, evaluated), problemNote));

  const current = roadmap.milestones.find(m => m.id === roadmap.current);
  view.append(section('ov-current', 'Current milestone', current
    ? h('p', {class: 'current'}, hashLink('ms', current.id, current.id), ' ', h('strong', null, current.title), ' ', chip(milestoneState(current).word, milestoneState(current).tone), ' ', criteriaSentence(current), '.')
    : h('p', null, 'Every milestone of the roadmap is reached.')));

  view.append(section('ov-roadmap', 'Roadmap',
    h('p', {class: 'small'}, 'A milestone is reached only when every criterion has valid evidence of an allowed kind and the milestones it depends on are reached. It is computed, never typed in. There is no overall progress figure on purpose.'),
    roadmap.milestones.map(m => milestoneArticle(db, m))));

  const next = o.next;
  view.append(section('ov-next', 'Blockers and next task',
    h('h4', null, 'Blockers'), o.blockers.length ? h('ul', null, o.blockers.map(b => h('li', null, b))) : none('No blocker recorded.'),
    h('h4', null, 'Next executable task'),
    next ? h('p', null, hashLink('task', next.id, next.id), ' ', h('strong', null, next.title), ' ', chip(next.status, 'neutral'), next.group ? ` (${next.group})` : null) : none('No task is ready: nothing is in progress and no ready task has its dependencies done.')));

  view.append(tasksSection(db));

  view.append(section('ov-hyp', 'Hypotheses',
    h('p', {class: 'small'}, 'The status follows from recorded findings. "Supported" never means "confirmed"; a hypothesis with no finding is open.'),
    h('ul', {class: 'plain'}, o.hypotheses.map(x => h('li', null, hashLink('hypothesis', x.id, x.id), ' ', x.title, ' ', chip(hypStatusWord(x.status), hypTone(x.status)))))));

  view.append(checksSection(db));
  return view;
}

const hypStatusWord = s => ({open: 'Open: no finding yet', supported: 'Supported (not confirmed)', refuted: 'Refuted within limits', contested: 'Contested', inconclusive: 'Inconclusive'}[s] || s);
const hypTone = s => ({supported: 'ok', refuted: 'bad', contested: 'warn'}[s] || 'neutral');

function tasksSection(db) {
  const tasks = taskView(db), statuses = db.raw.tasks.statuses || [...new Set(tasks.map(t => t.status))];
  const groups = [...new Set(tasks.map(t => t.group).filter(Boolean))];
  const group = h('select', {id: 'task-group'}, h('option', {value: ''}, 'All groups'), groups.map(g => h('option', {value: g}, g)));
  const status = h('select', {id: 'task-status'}, h('option', {value: ''}, 'All statuses'), statuses.map(s => h('option', {value: s}, s)));
  const count = h('p', {class: 'count', id: 'task-count', role: 'status'});
  const rows = tasks.map(t => h('tr', {id: anchor('task', t.id), 'data-group': t.group || '', 'data-status': t.status},
    h('th', {scope: 'row'}, code(t.id)),
    h('td', null, t.title, t.doneWithoutEvidence ? [' ', chip('Done without evidence', 'bad')] : null),
    h('td', null, t.group || ''), h('td', null, chip(t.status, t.status === 'blocked' ? 'bad' : t.status === 'done' ? 'ok' : 'neutral')),
    h('td', null, (t.dependsOn || []).length ? joined(t.dependsOn, d => code(d)) : ''),
    h('td', null, refList(db, t.evidence, false) || (t.status === 'done' ? 'none' : '')),
    h('td', null, t.note || '')));
  const apply = () => {
    let shown = 0;
    for (const r of rows) {
      const ok = (!group.value || r.dataset.group === group.value) && (!status.value || r.dataset.status === status.value);
      r.hidden = !ok; if (ok) shown++;
    }
    count.textContent = `Showing ${shown} of ${rows.length} tasks.`;
  };
  group.addEventListener('change', apply); status.addEventListener('change', apply);
  resetters.push(() => { group.value = ''; status.value = ''; apply(); });
  apply();
  const flagged = tasks.filter(t => t.doneWithoutEvidence);
  return section('ov-tasks', 'Tasks',
    h('p', {class: 'small'}, 'A task status is not evidence. A task marked done without a valid evidence reference or a note is flagged.', flagged.length ? ` Flagged now: ${flagged.map(t => t.id).join(', ')}.` : null),
    h('div', {class: 'filters'}, h('label', null, 'Group ', group), h('label', null, 'Status ', status)), count,
    tableWrap('Tasks', h('table', {class: 'data'},
      h('thead', null, h('tr', null, ['ID', 'Task', 'Group', 'Status', 'Depends on', 'Evidence', 'Note'].map(x => h('th', {scope: 'col'}, x)))),
      h('tbody', null, rows))));
}

function checksSection(db) {
  const latest = [...db.latestCheck.values()];
  return section('ov-checks', 'Recorded checks',
    h('p', {class: 'small'}, 'A check is an executed test command. It is a code check, not a research result.'),
    latest.length ? tableWrap('Checks', h('table', {class: 'data'},
      h('thead', null, h('tr', null, ['Check', 'Result', 'Code state', 'When', 'Command'].map(x => h('th', {scope: 'col'}, x)))),
      h('tbody', null, latest.map(c => h('tr', {id: anchor('check', c.id)},
        h('th', {scope: 'row'}, code(c.id), h('br'), c.title && c.title !== c.id ? c.title : null),
        h('td', null, chip(c.exitCode === 0 ? 'Passed' : `Failed (exit code ${c.exitCode})`, c.exitCode === 0 ? 'ok' : 'bad'), c.summary ? h('details', null, h('summary', null, 'Output'), h('pre', null, c.summary)) : null),
        h('td', null, c.commit ? code(c.commit) : 'unknown', c.dirty ? ' + uncommitted changes' : null),
        h('td', null, time(c.at)), h('td', null, c.command ? code(c.command) : '')))))) : none('No check has been recorded yet.'));
}

// ---- view: methods ----------------------------------------------------------------------------------------------------

function renderMethods(ctx) {
  const {db} = ctx, methods = [...db.methods.values()];
  const mqs = [...db.questions.values()].filter(q => q.kind === 'measurement-question');
  const view = h('section', {id: 'view-methods', class: 'view', 'aria-labelledby': 'h-methods', hidden: true}, h('h2', {id: 'h-methods', tabindex: '-1'}, VIEWS.methods));

  const terms = db.raw.methods.terms || {};
  view.append(section('m-terms', 'Three terms for evidence', dl(Object.entries(terms).map(([k, v]) => [k[0].toUpperCase() + k.slice(1), v]), 'facts terms')));

  const filter = h('select', {id: 'method-question'}, h('option', {value: ''}, 'All questions'), mqs.map(q => h('option', {value: q.id}, `${q.id}: ${q.title}`)));
  const count = h('p', {class: 'count', id: 'method-count', role: 'status'});
  const items = methods.map(m => h('li', {class: 'method', id: anchor('method', m.id), 'data-question': m.question, 'aria-labelledby': `${anchor('method', m.id)}-h`},
    h('h4', {id: `${anchor('method', m.id)}-h`}, code(m.id), ' ', m.title),
    h('p', {class: 'method-line'}, chip(`Decision: ${m.decision}`, m.decision === 'use-now' ? 'ok' : m.decision === 'pilot' ? 'accent' : 'neutral'), ' ', code(m.question),
      m.counterCheck ? [' Counter-check: ', hashLink('method', m.counterCheck.method, m.counterCheck.method)] : null),
    h('p', null, h('strong', null, 'Reason: '), m.decisionReason),
    h('details', null, h('summary', null, 'Quantity, procedure and limits'), dl([
      ['Quantity', `${m.quantity.name} (${m.quantity.kind})`], ['Unit', m.quantity.unit], ['Valid for', m.quantity.validity], ['Tool', m.procedure.tool], ['Needs', m.procedure.inputs],
      ['Effort', m.error.effort], ['Systematic error', m.error.systematic], ['Tolerance', m.tolerance], ['Implemented', m.implementation || 'not yet'],
      ['Control cases', (m.controlCases || []).length ? h('ul', null, m.controlCases.map(c => h('li', null, code(c.id), ': ', c.description))) : 'none defined']]))));
  const applyFilter = () => {
    let shown = 0;
    for (const li of items) { const ok = !filter.value || li.dataset.question === filter.value; li.hidden = !ok; if (ok) shown++; }
    count.textContent = `Showing ${shown} of ${items.length} methods.`;
  };
  filter.addEventListener('change', applyFilter);
  resetters.push(() => { filter.value = ''; applyFilter(); });
  applyFilter();
  view.append(section('m-list', 'Measurement catalogue',
    h('p', {class: 'small'}, 'Each method belongs to one measurement question. A decision says whether it is used now, piloted, kept as a supplement or deferred, with its reason.'),
    h('div', {class: 'filters'}, h('label', null, 'Measurement question ', filter)), count, h('ul', {class: 'cards'}, items)));

  const option = m => h('option', {value: m.id}, `${m.id}: ${m.title}`);
  const selA = h('select', {id: 'compare-a'}, h('option', {value: ''}, 'Choose a method'), methods.map(option));
  const selB = h('select', {id: 'compare-b'}, h('option', {value: ''}, 'Choose a method'), methods.map(option));
  const out = h('div', {id: 'comparison', 'aria-live': 'polite'});
  const compare = () => {
    out.replaceChildren();
    const a = db.methods.get(selA.value), b = db.methods.get(selB.value);
    if (!a || !b) { out.append(none('Choose two methods to see them side by side.')); return; }
    if (a === b) { out.append(none('Choose two different methods.')); return; }
    const rows = compareMethods(a, b), differing = rows.filter(r => !r.same).length;
    out.append(h('p', {class: 'count'}, `${differing} of ${rows.length} rows differ.`),
      tableWrap('Method comparison', h('table', {class: 'data compare', 'data-rows': rows.length},
        h('caption', null, `${a.id} compared with ${b.id}`),
        h('thead', null, h('tr', null, h('th', {scope: 'col'}, 'Aspect'), h('th', {scope: 'col'}, a.id), h('th', {scope: 'col'}, b.id), h('th', {scope: 'col'}, 'Result'))),
        h('tbody', null, rows.map(r => h('tr', {class: r.same ? 'same' : 'differs', 'data-same': String(r.same)},
          h('th', {scope: 'row'}, r.label), h('td', null, r.a), h('td', null, r.b), h('td', null, r.same ? chip('Same', 'neutral') : chip('Differs', 'accent'))))))));
  };
  selA.addEventListener('change', compare); selB.addEventListener('change', compare);
  compare();
  view.append(section('m-compare', 'Compare two methods',
    h('p', {class: 'small'}, 'Rows that differ are marked "Differs" and set in bold; rows that are equal are marked "Same".'),
    h('div', {class: 'filters'}, h('label', null, 'Method A ', selA), h('label', null, 'Method B ', selB)), out));
  return view;
}

// ---- view: experiments ----------------------------------------------------------------------------------------------

function protocolBody(db, p) {
  const methodLink = id => db.methods.has(id) ? hashLink('method', id, id) : code(id);
  const object = o => dl(Object.entries(o).map(([k, v]) => [humanize(k), v]), 'facts nested');
  const pm = p.primaryMeasure, cm = p.counterMeasurement;
  const pairs = [
    ['Purpose', p.purpose], ['Hypothesis', p.hypothesis], ['Counter-hypothesis', p.counterHypothesis],
    ['Variants', p.variants?.length ? h('ul', null, p.variants.map(v => h('li', null, code(v.id), ': ', v.what))) : null],
    ['Primary measure', pm ? h('span', null, methodLink(pm.method), ': ', pm.definition) : null],
    ['Supplementary measures', p.supplementaryMeasures?.length ? h('ul', null, p.supplementaryMeasures.map(x => h('li', null, x))) : null],
    ['Counter-measurement', cm ? h('span', null, methodLink(cm.method), ' (', cm.kind, '): ', cm.definition) : null],
    ['Tolerances', p.tolerances ? object(p.tolerances) : null],
    ['Decision rules', p.decisionRules?.length ? h('ol', null, p.decisionRules.map(x => h('li', null, x))) : null],
    ['Cases', p.cases ? object(p.cases) : null],
    ['Order', p.order], ['Repetition', p.repetition], ['Abort rule', p.abortRule], ['Outliers', p.outliers], ['Environment', p.environment], ['Sample size', p.sampleSizeNote],
    ['Measurement questions', p.questions?.length ? joined(p.questions, q => code(q)) : null],
    ['Hypotheses', p.hypotheses?.length ? joined(p.hypotheses, x => hashLink('hypothesis', x, x)) : null],
    ['Full text', p.doc ? h('a', {href: `/${p.doc}`, target: '_blank', rel: 'noopener noreferrer'}, code(p.doc)) : null],
  ];
  return dl(pairs, 'facts protocol');
}

function renderExperiments(ctx) {
  const {db} = ctx;
  const view = h('section', {id: 'view-experiments', class: 'view', 'aria-labelledby': 'h-experiments', hidden: true}, h('h2', {id: 'h-experiments', tabindex: '-1'}, VIEWS.experiments));
  const protocols = [...db.protocols.values()];

  const rq = [...db.questions.values()].find(q => q.kind === 'research-question');
  view.append(section('x-questions', 'Questions',
    rq ? h('p', {class: 'question', id: anchor('question', rq.id)}, h('strong', null, `Research question (${rq.id}): `), rq.text) : null,
    h('ul', {class: 'plain'}, [...db.questions.values()].filter(q => q.kind === 'measurement-question').map(q => h('li', {id: anchor('question', q.id)},
      code(q.id), ' ', h('strong', null, q.title), ' ', q.text, protocols.filter(p => (p.questions || []).includes(q.id)).length
        ? [' Protocols: ', protocols.filter(p => (p.questions || []).includes(q.id)).map((p, i) => [i ? ', ' : '', hashLink('protocol', p.id, p.id)])] : null)))));

  const hyps = [...db.questions.values()].filter(q => q.kind === 'hypothesis');
  view.append(section('x-hyp', 'Hypotheses',
    h('p', {class: 'small'}, 'Status is computed from findings from runs or human judgement. Synthetic control cases and code checks never change it.'),
    h('ul', {class: 'cards'}, hyps.map(q => {
      const st = hypothesisStatus(db, q.id), linked = [...new Set([...(q.protocols || []), ...protocols.filter(p => (p.hypotheses || []).includes(q.id)).map(p => p.id)])];
      return h('li', {class: 'hypothesis', id: anchor('hypothesis', q.id), 'data-status': st.status},
        h('h4', null, code(q.id), ' ', q.title, ' ', chip(hypStatusWord(st.status), hypTone(st.status))),
        dl([['Claim', q.claim], ['Prediction', q.prediction], ['Refuted if', q.refutedIf],
          ['Protocols', linked.length ? joined(linked, id => db.protocols.has(id) ? hashLink('protocol', id, id) : code(id)) : 'none yet'],
          ['Counted findings', st.findings.length ? joined(st.findings, id => hashLink('finding', id, id)) : 'none'],
          ['Findings not counted', st.notCounted.length ? joined(st.notCounted, id => hashLink('finding', id, id)) : null]]));
    }))));

  view.append(section('x-protocols', 'Protocols',
    h('p', {class: 'small'}, 'A protocol is fixed in a version before the runs it governs. The first comparison is shown in full.'),
    protocols.map((p, i) => h('details', {class: 'protocol', id: anchor('protocol', p.id), open: p.primaryMeasure ? true : null},
      h('summary', null, code(p.id), ' ', p.title, ' ', chip(`Version ${p.version}`, 'neutral'), ' fixed ', p.fixedOn || 'on an unknown date'),
      protocolBody(db, p)))));

  const terms = db.raw.methods.terms || {};
  const roleOf = r => r.checkKind && r.checkKind !== 'none' ? h('span', null, chip(r.checkKind, 'accent'), ' ', terms[r.checkKind] || '') : 'Not labelled as a cross-check';
  view.append(section('x-runs', 'Runs',
    db.runList.length ? tableWrap('Runs', h('table', {class: 'data'},
      h('thead', null, h('tr', null, ['Run', 'Protocol', 'When', 'Code state', 'Validity', 'Kind of evidence', 'Role as cross-check'].map(x => h('th', {scope: 'col'}, x)))),
      h('tbody', null, db.runList.map(r => h('tr', {id: anchor('run', r.id), 'data-validity': r.validity || ''},
        h('th', {scope: 'row'}, code(r.id), r.title ? [h('br'), r.title] : null),
        h('td', null, r.protocol ? [db.protocols.has(r.protocol) ? hashLink('protocol', r.protocol, r.protocol) : code(r.protocol), r.protocolVersion ? ` v${r.protocolVersion}` : ''] : ''),
        h('td', null, time(r.at)),
        h('td', null, r.commit ? code(r.commit) : 'unknown', r.dirty ? ' + uncommitted changes' : null),
        h('td', null, chip(r.validity || 'unknown', r.validity === 'valid' ? 'ok' : 'bad'), r.validityReason ? h('div', {class: 'small'}, r.validityReason) : null, r.failureCause ? h('div', {class: 'small'}, `Cause: ${r.failureCause}`) : null),
        h('td', null, r.evidenceKind === 'synthetic-control' ? [chip('synthetic control', 'warn'), h('div', {class: 'small'}, 'validates the measuring chain; no research result')] : r.evidenceKind === 'pilot' ? [chip('pilot', 'warn'), h('div', {class: 'small'}, 'checks the procedure; no research result')] : r.evidenceKind || ''),
        h('td', null, roleOf(r))))))) : none('No run yet.')));

  const verdicts = f => (f.hypotheses || []).map((x, i) => [i ? ', ' : '', hashLink('hypothesis', x.id, x.id), ' ', chip(x.verdict, x.verdict === 'supports' ? 'ok' : x.verdict === 'refutes' ? 'bad' : 'neutral')]);
  const current = new Set(db.findings.map(f => `${f.id}@${f.version || 1}`));
  view.append(section('x-findings', 'Findings',
    h('p', {class: 'small'}, 'A finding is bounded: it says what a run shows and what it does not. A later version names the earlier one; nothing is overwritten.'),
    db.allFindings.length ? h('ul', {class: 'cards'}, db.allFindings.map(f => {
      const isCurrent = current.has(`${f.id}@${f.version || 1}`), latest = db.findingById.get(f.id) === f;
      return h('li', {class: 'finding', id: latest ? anchor('finding', f.id) : `${anchor('finding', f.id)}-v${f.version || 1}`},
        h('h4', null, code(f.id), ' ', f.title, ' ', chip(f.withdrawn ? 'Withdrawn' : isCurrent ? 'Current' : 'Superseded', f.withdrawn || !isCurrent ? 'warn' : 'neutral')),
        dl([['Version and date', `Version ${f.version || 1}, ${f.date || 'undated'}`], ['Statement', f.statement], ['Limits', f.limits],
          ['Hypotheses', verdicts(f)], ['Kind of evidence', f.evidenceKind],
          ['Runs', (f.runs || []).length ? joined(f.runs, id => db.runs.has(id) ? hashLink('run', id, id) : code(id)) : 'none'],
          ['Cross-check', f.checkKind && f.checkKind !== 'none' ? h('span', null, chip(f.checkKind, 'accent'), f.independence ? ` Independent in: ${f.independence}` : '') : 'none'],
          ['Contradicts', (f.contradicts || []).length ? joined(f.contradicts, id => db.findingById.has(id) ? hashLink('finding', id, id) : code(id)) : 'no contradiction recorded'],
          ['Replaces', (f.supersedes || []).length ? f.supersedes.join(', ') : null]]));
    })) : none('No finding yet.')));
  return view;
}

// ---- view: chronicle ------------------------------------------------------------------------------------------------

function reportMarkdown(r) {
  return [`# ${r.id}: ${r.title}`, '', DEMO ? '> Demo mode: illustrative data, not project results.\n' : null, `- Time: ${r.at}`, `- Reason: ${r.reason}`, `- Covers: ${(r.covers || []).join(', ') || 'no events'}`, '', r.text, ''].filter(x => x !== null).join('\n');
}
function downloadReport(r) {
  const url = URL.createObjectURL(new Blob([reportMarkdown(r)], {type: 'text/markdown;charset=utf-8'}));
  const a = h('a', {href: url, download: `${r.id}.md`});
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function renderChronicle(ctx) {
  const {db} = ctx;
  const view = h('section', {id: 'view-chronicle', class: 'view', 'aria-labelledby': 'h-chronicle', hidden: true}, h('h2', {id: 'h-chronicle', tabindex: '-1'}, VIEWS.chronicle));
  const events = [...db.events].map((e, i) => ({e, i})).sort((a, b) => (Date.parse(b.e.at) - Date.parse(a.e.at)) || (b.i - a.i)).map(x => x.e);
  const types = db.raw.events.types || [...new Set(events.map(e => e.type))];
  const filter = h('select', {id: 'event-type'}, h('option', {value: ''}, 'All types'), types.map(t => h('option', {value: t}, t)));
  const count = h('p', {class: 'count', id: 'event-count', role: 'status'});
  const items = events.map(e => {
    const refs = resolveAll(db, e.evidence);
    return h('li', {class: `event ${e.derived ? 'event-derived' : 'event-hand'}`, id: anchor('event', e.id), 'data-type': e.type, 'data-derived': String(Boolean(e.derived))},
      h('h4', null, e.title),
      h('p', {class: 'event-line'}, code(e.id), ' ', time(e.at), ' ', chip(e.type, 'accent'), ' ', e.derived ? chip('Derived by evaluation', 'neutral') : chip('Recorded by hand', 'neutral')),
      dl([['Question', e.question], ['Change', e.change], ['Evidence', refs.length ? refList(db, refs, false) : 'none cited'],
        ['Uncertainty or counter-finding', e.uncertainty], ['Consequence', e.consequence], ['Next step', e.next]]));
  });
  const apply = () => {
    let shown = 0;
    for (const li of items) { const ok = !filter.value || li.dataset.type === filter.value; li.hidden = !ok; if (ok) shown++; }
    count.textContent = `Showing ${shown} of ${items.length} events.`;
  };
  filter.addEventListener('change', apply);
  resetters.push(() => { filter.value = ''; apply(); });
  apply();
  view.append(section('c-events', 'Events, newest first',
    h('p', {class: 'small'}, 'Progress, failures, limits, negative results and changes of direction in one list. Events marked "Derived by evaluation" were added by the evaluation; the others were recorded by hand.'),
    h('div', {class: 'filters'}, h('label', null, 'Type ', filter)), count, items.length ? h('ol', {class: 'cards timeline'}, items) : none('No event recorded yet.')));

  const open = unreportedEvents(db).length;
  view.append(section('c-reports', 'Reports',
    h('p', {class: 'small'}, `${open} of ${db.events.length} events are not covered by a report yet.`),
    db.reports.length ? h('ul', {class: 'cards'}, [...db.reports].reverse().map(r => h('li', {class: 'report', id: anchor('report', r.id)},
      h('h4', null, code(r.id), ' ', r.title),
      h('p', {class: 'small'}, time(r.at), ' - ', r.reason),
      h('p', null, h('strong', null, 'Covers: '), (r.covers || []).length ? joined(r.covers, id => db.events.some(e => e.id === id) ? hashLink('event', id, id) : code(id)) : 'no events'),
      h('pre', {class: 'report-text'}, r.text),
      h('button', {type: 'button', class: 'button', onclick: () => downloadReport(r)}, `Download ${r.id} as Markdown`)))) : none('No report has been written yet.')));

  const decisions = [...db.decisions.values()];
  view.append(section('c-decisions', 'Decisions',
    h('p', {class: 'small'}, 'Each decision records what, why and what would make it worth revisiting.'),
    decisions.length ? h('ul', {class: 'cards'}, [...decisions].reverse().map(d => h('li', {class: 'decision', id: anchor('decision', d.id)},
      h('h4', null, code(d.id), ' ', d.title), dl([['Date', d.date], ['Decision', d.text], ['Revisit', d.revisit], ['Based on', (d.basedOn || []).length ? refList(db, resolveAll(db, d.basedOn.map(ref => ({ref}))), false) : null]])))) : none('No decision recorded yet.')));
  return view;
}

// ---- view: presentation ------------------------------------------------------------------------------------------

async function loadLimits(db) {
  const path = db.project.limitsDoc;
  if (!path) return {path, items: [], failed: false};
  try {
    const response = await fetch(new URL(`/${path}`, location.origin), {cache: 'no-store'});
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return {path, items: numberedItems(await response.text()), failed: false};
  } catch { return {path, items: [], failed: true}; }
}

function renderPresent(ctx, limits) {
  const {db, evaluated} = ctx, o = overview(db), roadmap = o.roadmap;
  const rq = [...db.questions.values()].find(q => q.kind === 'research-question');
  const view = h('section', {id: 'view-present', class: 'view present', 'aria-labelledby': 'h-present', hidden: true}, h('h2', {id: 'h-present', tabindex: '-1'}, VIEWS.present));

  view.append(section('p-question', 'The question', h('p', {class: 'lead'}, db.project.name, db.project.tagline ? ` - ${db.project.tagline}` : null), rq ? h('p', {class: 'question'}, rq.text) : null, h('p', null, db.project.goal)));
  view.append(section('p-approach', 'The approach', (db.project.approach || []).length ? h('ol', null, db.project.approach.map(x => h('li', null, x))) : none('No approach recorded.')));

  view.append(section('p-state', 'Current state',
    h('ul', {class: 'plain milestone-summary'}, roadmap.milestones.map(m => h('li', {'data-reached': String(m.reached)}, hashLink('ms', m.id, m.id), ' ', m.title, ': ', chip(milestoneState(m).word, milestoneState(m).tone), ' ', criteriaSentence(m), '.'))),
    h('p', {class: 'small'}, 'Computed from evidence. A reached milestone says an investigation was done, not that a hypothesis holds.')));

  const counted = db.findings.filter(f => ['run', 'human-judgement'].includes(f.evidenceKind));
  const supported = counted.filter(f => (f.hypotheses || []).some(x => x.verdict === 'supports')), against = counted.filter(f => (f.hypotheses || []).some(x => x.verdict === 'refutes'));
  const findingItem = f => h('li', null, hashLink('finding', f.id, f.id), ' ', h('strong', null, f.title), ': ', f.statement, h('div', {class: 'small'}, 'Limits: ', f.limits));
  view.append(section('p-findings', 'Most important supported findings',
    supported.length ? h('ul', null, supported.map(findingItem)) : none('No supported finding yet.'),
    against.length ? [h('h4', null, 'Findings that contradict a hypothesis'), h('ul', null, against.map(findingItem))] : null));

  view.append(section('p-limits', 'Limits',
    limits.items.length ? h('ol', {class: 'limits'}, limits.items.map(x => h('li', null, inlineMd(x))))
      : none(limits.failed ? `The limits document could not be read: ${limits.path}.` : 'No limits document is named in the project data.'),
    limits.path ? h('p', {class: 'small'}, 'Source: ', h('a', {href: `/${limits.path}`, target: '_blank', rel: 'noopener noreferrer'}, code(limits.path))) : null));

  const current = roadmap.milestones.find(m => m.id === roadmap.current), open = current ? current.criteria.filter(c => !c.met) : [];
  view.append(section('p-next', 'Next steps',
    current ? [h('p', null, 'Current milestone: ', hashLink('ms', current.id, current.id), ' ', h('strong', null, current.title), '. Open criteria:'),
      open.length ? h('ul', null, open.map(c => h('li', null, hashLink('crit', c.id, c.id), ' ', c.text, c.evidence.length ? ` (evidence present but does not count: ${c.missing})` : ' (no evidence yet)')))
        : none('All criteria have evidence; the milestone waits for the milestones it depends on.')] : h('p', null, 'Every milestone is reached.'),
    h('p', null, h('strong', null, 'Next task: '), o.next ? [hashLink('task', o.next.id, o.next.id), ` ${o.next.title}`] : 'none is ready.')));

  view.append(section('p-data', 'Time of the data and code state', dataState(db, evaluated)));
  return view;
}

// ---- routing ----------------------------------------------------------------------------------------------------------

let current = null;
function showView(name, {focus}) {
  current = name;
  for (const el of document.querySelectorAll('.view')) el.hidden = el.id !== `view-${name}`;
  for (const a of document.querySelectorAll('.view-nav a')) {
    if (a.dataset.view === name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  }
  document.title = `${VIEWS[name]} - Kepler's Clockwork cockpit${DEMO ? ' (demo)' : ''}`;
  if (focus) document.getElementById(`h-${name}`)?.focus({preventScroll: true});
}

function route({initial = false} = {}) {
  const id = decodeURIComponent(location.hash.slice(1));
  if (VIEWS[id]) { showView(id, {focus: !initial}); window.scrollTo(0, 0); return; }
  let target = id ? document.getElementById(id) : null;
  if (target) {
    const wanted = target.closest('.view')?.id.replace('view-', '');
    if (wanted && wanted !== current) showView(wanted, {focus: false});
    if (target.closest('[hidden]')) { resetters.forEach(fn => fn()); target = document.getElementById(id); }
    target.scrollIntoView({block: 'start'});
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({preventScroll: true});
    return;
  }
  if (current === null) showView('overview', {focus: false});
}

// ---- start ------------------------------------------------------------------------------------------------------------

async function start() {
  const main = document.getElementById('main');
  if (DEMO) document.getElementById('demo-banner').hidden = false;
  try {
    const loaded = await loadAll();
    const ctx = {db: loaded.db, evaluated: loaded.evaluated, problems: loaded.problems};
    const limits = await loadLimits(ctx.db);
    document.getElementById('site-title').textContent = ctx.db.project.workingTitle || ctx.db.project.name || 'Research cockpit';
    resetters.length = 0;
    main.replaceChildren(renderOverview(ctx), renderMethods(ctx), renderExperiments(ctx), renderChronicle(ctx), renderPresent(ctx, limits));
    main.dataset.ready = 'true';
    window.addEventListener('hashchange', () => route());
    route({initial: true});
  } catch (error) {
    main.replaceChildren(h('div', {class: 'notice notice-bad', role: 'alert'}, h('p', null, h('strong', null, 'The project data could not be loaded.')), h('p', null, String(error.message || error)),
      h('p', null, 'Serve the repository root (for example ', code('node tools/serve.mjs 4173'), ') and open ', code('/cockpit/'), '. The page cannot read files from a file:// address.')));
  }
}
start();
