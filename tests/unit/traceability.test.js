// Traceability of the real project data: identifiers lead from requirements, questions and hypotheses to
// protocols, runs, raw data, counter-checks, findings, decisions, milestones and the standards register.
// A missing step is a gap and is shown; a reference to something that does not exist is an error and fails here.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadRaw} from '../../tools/cockpit.mjs';
import {buildDb, traceability, standardsView, requirementsView, STATUS_ORDER} from '../../cockpit/logic.js';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const raw = loadRaw(ROOT), db = buildDb(raw), trace = traceability(db);
const filled = (record, fields, where) => { for (const f of fields) assert.ok(record[f] !== undefined && record[f] !== null && record[f] !== '', `${where} lacks ${f}`); };

test('no reference points to a record that does not exist', () => {
  assert.deepEqual(trace.broken, []);
});

test('every hypothesis and measurement question has a chain; gaps are named, not hidden', () => {
  const ids = raw.questions.items.filter(q => q.kind !== 'research-question').map(q => q.id);
  assert.deepEqual(trace.chains.map(c => c.id), ids);
  for (const c of trace.chains) if (!c.protocols.length || !c.runs.length) assert.ok(trace.gaps.some(g => g.subject === c.id), `${c.id} has a missing step that is not listed as a gap`);
  for (const g of trace.gaps) filled(g, ['subject', 'kind', 'text'], 'gap');
});

test('a run names a protocol version that exists, the state of the code it ran on, and its raw data', () => {
  for (const r of raw.runs) {
    filled(r, ['id', 'protocol', 'protocolVersion', 'at', 'commit', 'command', 'environment', 'data', 'validity', 'evidenceKind', 'codePaths'], r.id);
    const p = db.protocols.get(r.protocol);
    assert.ok(Number.isInteger(r.protocolVersion) && r.protocolVersion >= 1 && r.protocolVersion <= p.version, `${r.id}: protocol version ${r.protocolVersion} is not a version of ${p.id}`);
    assert.ok(existsSync(join(ROOT, r.data, 'raw.json')), `${r.id}: raw data missing`);
    if (r.validity === 'valid') assert.equal(r.dirty, false, `${r.id}: a valid run must come from a committed state of the measured code`);
    if (r.checkKind) assert.ok(['repetition', 'counter-measurement', 'complementary'].includes(r.checkKind), `${r.id}: unknown kind of check ${r.checkKind}`);
    if (r.counterOf) assert.ok(db.runs.has(r.counterOf), `${r.id} checks ${r.counterOf}, which does not exist`);
  }
});

test('every run, valid or not, appears in the generated experiment log', () => {
  const log = readFileSync(join(ROOT, 'research', 'EXPERIMENT_LOG.md'), 'utf8');
  for (const r of raw.runs) assert.ok(log.includes(`## ${r.id} `), `${r.id} is missing from research/EXPERIMENT_LOG.md (run npm run docs)`);
});

test('a finding says what it rests on, how it was checked, what was independent and where it stops', () => {
  for (const f of raw.findings.items) {
    filled(f, ['id', 'version', 'date', 'title', 'statement', 'limits', 'evidenceKind', 'checkKind', 'independence'], f.id);
    assert.ok(['run', 'human-judgement', 'code-check', 'literature', 'synthetic-control', 'pilot'].includes(f.evidenceKind), `${f.id}: unknown kind of evidence`);
    assert.ok(['repetition', 'counter-measurement', 'complementary', 'none'].includes(f.checkKind), `${f.id}: unknown kind of check`);
    assert.ok((f.runs || []).length > 0, `${f.id} names no run`);
    for (const h of f.hypotheses || []) assert.ok(['supports', 'refutes', 'inconclusive'].includes(h.verdict), `${f.id}: unknown verdict`);
    if (f.exploratory) assert.match(f.limits, /[Ee]xploratory/, `${f.id}: an exploratory finding must say so in its limits`);
  }
});

test('a decision has a text and a condition for revisiting it; a check record says what ran on which commit', () => {
  for (const d of raw.decisions.items) filled(d, ['id', 'date', 'title', 'text', 'revisit'], d.id);
  for (const c of raw.checks.items) { filled(c, ['id', 'title', 'at', 'commit', 'command'], c.id); assert.ok(Number.isInteger(c.exitCode), `${c.id}: no exit code`); }
});

test('project requirements carry identifier, source, rationale and verification; an open one says why', () => {
  for (const r of raw.requirements.items) {
    filled(r, ['id', 'text', 'source', 'rationale'], r.id);
    assert.match(r.id, /^REQ-\d{3}$/); assert.ok(Array.isArray(r.verification), `${r.id}: no verification field`);
    assert.ok(r.quality === null || raw.requirements.qualities.includes(r.quality), `${r.id}: '${r.quality}' is not one of the verified characteristic names`);
    if (!r.verification.length) assert.ok(r.open, `${r.id} has no verification and does not say why`);
  }
  for (const r of requirementsView(db)) assert.ok(r.status === 'verified' || r.why, `${r.id} is open without a reason`);
});

test('the standards register is complete per entry and uses the fixed vocabulary', () => {
  const vocabulary = raw.standards.statuses.map(s => s.id);
  assert.deepEqual(vocabulary, [...STATUS_ORDER, 'not-applicable']);
  for (const s of raw.standards.items) {
    filled(s, ['id', 'name', 'title', 'version', 'issuer', 'access', 'readLevel', 'scope', 'limits', 'reason', 'applicability', 'lastChecked', 'checkedBy'], s.id);
    assert.equal(typeof s.wordingRead, 'boolean', `${s.id}: wordingRead must say whether the wording was read`);
    assert.ok(s.sources.length > 0 && s.sources.every(u => /^https:\/\//.test(u)), `${s.id}: sources must be https addresses`);
    assert.ok(!Number.isNaN(Date.parse(s.lastChecked)), `${s.id}: bad date`);
    assert.ok(s.requirements.length > 0, `${s.id} has no requirement`);
    for (const r of s.requirements) {
      filled(r, ['id', 'clause', 'text', 'implementation', 'acceptance', 'status'], r.id);
      assert.ok(r.id.startsWith(s.id + '.'), `${r.id} does not carry the id of its standard`);
      assert.ok(vocabulary.includes(r.status), `${r.id}: unknown status ${r.status}`);
      assert.ok(Array.isArray(r.evidence) && Array.isArray(r.deviations), `${r.id}: evidence and deviations must be lists`);
    }
  }
});

test('no status in the real register goes beyond its evidence, and nothing claims conformity', () => {
  const view = standardsView(db);
  assert.deepEqual(view.flatMap(s => s.requirements.filter(r => !r.supported).map(r => `${r.id}: ${r.reason}`)), []);
  for (const s of view) for (const r of s.requirements) {
    if (!s.wordingRead) assert.ok(STATUS_ORDER.indexOf(r.effective) < STATUS_ORDER.indexOf('requirement-met'), `${r.id}: met although the wording of ${s.name} was not read`);
    assert.notEqual(r.effective, 'independently-reviewed', `${r.id}: no review by an independent person is on record`);
  }
  const text = JSON.stringify(raw.standards) + readFileSync(join(ROOT, 'QUALITY.md'), 'utf8') + readFileSync(join(ROOT, 'README.md'), 'utf8');
  for (const phrase of [/\b(is|are) (fully )?(conformant|compliant|certified)\b/i, /\bconforms to (ISO|IEC|IEEE|WCAG)/i, /\bcertified (by|to|against)\b/i, /\bindependently validated\b/i])
    assert.ok(!phrase.test(text), `a statement of conformity or validation was found: ${phrase}`);
});

test('every reviewed status level has what it needs on record', () => {
  for (const r of raw.reviews.items) { filled(r, ['id', 'date', 'subject', 'reviewerKind', 'reviewer', 'independence', 'scope', 'outcome'], r.id); assert.equal(typeof r.independent, 'boolean'); if (r.independent) assert.equal(r.reviewerKind, 'person', `${r.id}: only a person can be an independent reviewer`); }
});
