// The project data itself: every reference points to something that exists, ids are unique, vocabularies hold.
// This is a check of the bookkeeping, not a research result.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadRaw} from '../../tools/cockpit.mjs';
import {buildDb, compareMethods, allEvidenceRefs} from '../../cockpit/logic.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const raw = loadRaw(ROOT), db = buildDb(raw);
const unique = (list, what) => assert.equal(new Set(list).size, list.length, `${what}: duplicate id in ${list.filter((x, i) => list.indexOf(x) !== i)}`);

test('ids are unique', () => {
  for (const name of ['questions', 'methods', 'protocols', 'tasks', 'milestones', 'decisions', 'events', 'reports', 'standards', 'requirements', 'reviews']) unique(raw[name].items.map(x => x.id), name);
  unique(raw.standards.items.flatMap(s => s.requirements.map(r => r.id)), 'requirements of standards');
  unique([...raw.contributions.people, ...raw.contributions.aiAssistance].map(x => x.id), 'contributions');
  unique(raw.milestones.items.flatMap(m => m.criteria.map(c => c.id)), 'criteria');
  unique(raw.runs.map(r => r.id), 'runs');
});

test('references between records resolve', () => {
  const tasks = new Set(raw.tasks.items.map(t => t.id)), milestones = new Set(raw.milestones.items.map(m => m.id));
  for (const t of raw.tasks.items) for (const d of t.dependsOn || []) assert.ok(tasks.has(d), `${t.id} depends on unknown ${d}`);
  for (const t of raw.tasks.items) assert.ok(raw.tasks.statuses.includes(t.status), `${t.id} has unknown status ${t.status}`);
  for (const m of raw.milestones.items) for (const d of m.dependsOn || []) assert.ok(milestones.has(d), `${m.id} depends on unknown ${d}`);
  for (const q of raw.questions.items) for (const p of q.protocols || []) assert.ok(db.protocols.has(p), `${q.id} names unknown protocol ${p}`);
  for (const p of raw.protocols.items) {
    for (const q of [...(p.questions || []), ...(p.hypotheses || [])]) assert.ok(db.questions.has(q), `${p.id} names unknown question ${q}`);
    for (const m of [p.primaryMeasure?.method, p.counterMeasurement?.method].filter(Boolean)) assert.ok(db.methods.has(m), `${p.id} names unknown method ${m}`);
  }
  for (const m of raw.methods.items) {
    assert.ok(db.questions.has(m.question), `${m.id} answers unknown question ${m.question}`);
    assert.ok(db.methods.has(m.counterCheck.method), `${m.id} is checked against unknown method ${m.counterCheck.method}`);
    assert.ok(Object.keys(raw.methods.terms).includes(m.counterCheck.kind), `${m.id}: unknown kind of cross-check ${m.counterCheck.kind}`);
    assert.ok(['use-now', 'pilot', 'supplementary', 'deferred'].includes(m.decision), `${m.id}: unknown decision ${m.decision}`);
  }
  for (const r of raw.runs) assert.ok(db.protocols.has(r.protocol), `run ${r.id} names unknown protocol ${r.protocol}`);
  for (const f of raw.findings.items) {
    for (const r of f.runs || []) assert.ok(db.runs.has(r), `finding ${f.id} names unknown run ${r}`);
    for (const h of f.hypotheses || []) assert.ok(db.questions.has(h.id), `finding ${f.id} names unknown hypothesis ${h.id}`);
  }
});

test('evidence references have a known kind and point to existing records or files', () => {
  for (const ref of allEvidenceRefs(db)) {
    const [kind, ...rest] = ref.split(':'), id = rest.join(':');
    assert.ok(['file', 'commit', 'check', 'run', 'finding', 'decision', 'task', 'review'].includes(kind), `unknown kind in ${ref}`);
    if (kind === 'file') assert.ok(existsSync(join(ROOT, id)), `missing file ${id}`);
    if (kind === 'decision') assert.ok(db.decisions.has(id), `unknown decision ${id}`);
    if (kind === 'run') assert.ok(db.runs.has(id), `unknown run ${id}`);
    if (kind === 'finding') assert.ok(db.findingById.has(id), `unknown finding ${id}`);
    if (kind === 'task') assert.ok(db.taskById.has(id), `unknown task ${id}`);
    if (kind === 'review') assert.ok(db.reviews.has(id), `unknown review ${id}`);
  }
});

test('events use known types and carry the six fields of an update', () => {
  for (const e of raw.events.items) {
    assert.ok(raw.events.types.includes(e.type), `${e.id}: unknown type ${e.type}`);
    for (const field of ['title', 'question', 'change', 'uncertainty', 'consequence', 'next']) assert.ok(e[field], `${e.id} lacks ${field}`);
    assert.ok(!Number.isNaN(Date.parse(e.at)), `${e.id}: bad time`);
  }
});

test('every method can be compared with its counter-check', () => {
  for (const m of raw.methods.items) {
    const rows = compareMethods(m, db.methods.get(m.counterCheck.method));
    assert.ok(rows.length >= 15);
    for (const row of rows) assert.ok(row.a && row.b, `${m.id}: empty field ${row.label}`);
  }
});

test('generated documents are not hand-edited: they carry the generator mark', async () => {
  const {readFileSync} = await import('node:fs');
  for (const file of ['TASKS.md', 'PROJECT_STATE.md', 'HANDOVER.md', 'DECISION_LOG.md', 'research/RESULTS.md', 'research/EXPERIMENT_LOG.md', 'research/NEGATIVE_RESULTS.md', 'QUALITY.md']) {
    assert.match(readFileSync(join(ROOT, file), 'utf8'), /^<!-- Generated from data\//, file);
  }
});
