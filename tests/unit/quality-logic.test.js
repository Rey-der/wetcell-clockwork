// The standards register must not be able to say more than its records support. Tested on small constructed data:
//   - a status above "implementation planned" needs evidence that resolves
//   - "met" needs an acceptance criterion, no open deviation, and a standard whose wording was read
//   - "independently reviewed" needs a review by a person who did not do the work
//   - a standard is only as far as its least advanced requirement
//   - a requirement of the project is verified only if every verification resolves
//   - references to records that do not exist are found; quality events are not reported twice
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildDb, requirementStatus, standardsView, requirementsView, traceability, deriveEvents, allEvidenceRefs, evaluateRoadmap, STATUS_ORDER} from '../../cockpit/logic.js';

const NOW = '2026-12-07T10:00:00Z';
const standard = (requirements, extra = {}) => ({id: 'STD-X', name: 'Standard X', applicability: 'applies to the test', wordingRead: true, requirements, ...extra});
const req = (status, extra = {}) => ({id: 'STD-X.r1', text: 'a requirement', acceptance: 'a criterion', status, evidence: [], deviations: [], ...extra});

function raw(over = {}) {
  return {
    questions: {items: [{id: 'H1', kind: 'hypothesis', title: 'Test hypothesis'}]}, methods: {items: []}, protocols: {items: [{id: 'P1', version: 1, hypotheses: ['H1']}]},
    tasks: {items: [{id: 'T1', title: 'a task', status: 'planned', evidence: []}]}, decisions: {items: [{id: 'D-1', title: 'a decision', basedOn: []}]}, milestones: {items: []},
    findings: {items: []}, checks: {items: [{id: 'CHK-ok', exitCode: 0, commit: 'abc'}, {id: 'CHK-bad', exitCode: 1, commit: 'abc'}]},
    events: {items: [], reportable: ['quality-deviation', 'quality-validation']}, reports: {items: []}, handover: {}, runs: [], derived: {files: {'a.md': true, 'gone.md': false}, commits: {}},
    standards: {items: []}, requirements: {items: []}, contributions: {people: [], aiAssistance: []},
    reviews: {items: [{id: 'RV-ai', reviewerKind: 'ai-assistant', independent: false}, {id: 'RV-person', reviewerKind: 'person', independent: true}, {id: 'RV-colleague', reviewerKind: 'person', independent: false}]},
    ...over,
  };
}
const status = (requirement, std = {}) => { const s = standard([requirement], std), db = buildDb(raw({standards: {items: [s]}})); return requirementStatus(db, s, requirement); };
const good = [{ref: 'check:CHK-ok'}];

test('a claim of "met" without evidence is not shown as met, and says why', () => {
  const r = status(req('requirement-met'));
  assert.equal(r.supported, false); assert.notEqual(r.effective, 'requirement-met'); assert.match(r.reason, /no evidence/);
});

test('evidence that does not resolve does not count: a failed check, a missing file, an unknown record', () => {
  for (const ref of ['check:CHK-bad', 'file:gone.md', 'file:never-evaluated.md', 'run:R-none', 'check:CHK-never-run']) {
    const r = status(req('requirement-met', {evidence: [{ref}]}));
    assert.equal(r.supported, false, ref); assert.match(r.reason, /does not count/, ref);
    assert.equal(status(req('partially-implemented', {evidence: [{ref}], deviations: ['x']})).supported, false, `partial with ${ref}`);
  }
});

test('"met" holds with a criterion, resolving evidence, no open deviation and wording that was read', () => {
  assert.deepEqual({...status(req('requirement-met', {evidence: good})), evidence: undefined, needsRecheck: undefined}, {claimed: 'requirement-met', effective: 'requirement-met', supported: true, reason: null, evidence: undefined, needsRecheck: undefined});
  assert.match(status(req('requirement-met', {evidence: good, acceptance: ''})).reason, /acceptance/);
  assert.match(status(req('requirement-met', {evidence: good, deviations: ['not validated externally']})).reason, /open deviation/);
});

test('a requirement of a standard whose wording was not read can never be shown as met', () => {
  const r = status(req('requirement-met', {evidence: good}), {wordingRead: false});
  assert.equal(r.supported, false); assert.match(r.reason, /not read/);
  assert.ok(STATUS_ORDER.indexOf(r.effective) < STATUS_ORDER.indexOf('requirement-met'));
});

test('"partially implemented" must say what is missing', () => {
  assert.equal(status(req('partially-implemented', {evidence: good, deviations: ['half is missing']})).supported, true);
  assert.match(status(req('partially-implemented', {evidence: good})).reason, /what is missing/);
});

test('"independently reviewed" needs a person who did not do the work', () => {
  const met = {evidence: good};
  assert.match(status(req('independently-reviewed', met)).reason, /no review/);
  for (const review of ['RV-ai', 'RV-colleague']) { const r = status(req('independently-reviewed', {...met, review})); assert.equal(r.effective, 'requirement-met', review); assert.match(r.reason, /not by an independent person/); }
  assert.equal(status(req('independently-reviewed', {...met, review: 'RV-person'})).supported, true);
  assert.equal(status(req('independently-reviewed', {review: 'RV-person'})).supported, false, 'a review does not replace the evidence');
});

test('"planned" needs a task that exists; "not applicable" needs a reason; an unknown status counts as nothing', () => {
  assert.equal(status(req('implementation-planned', {plan: 'T1'})).supported, true);
  assert.equal(status(req('implementation-planned', {plan: 'T-none'})).effective, 'applicability-checked');
  assert.equal(status(req('implementation-planned')).supported, false);
  assert.equal(status(req('not-applicable', {reason: 'no such part in the project'})).effective, 'not-applicable');
  assert.equal(status(req('not-applicable')).supported, false);
  assert.equal(status(req('certified')).effective, 'identified');
});

test('a lowered claim lands on the most advanced status the record does support', () => {
  assert.equal(status(req('requirement-met', {evidence: good, deviations: ['x']})).effective, 'partially-implemented');
  assert.equal(status(req('requirement-met', {plan: 'T1'})).effective, 'implementation-planned');
  assert.equal(status(req('requirement-met'), {applicability: ''}).effective, 'identified');
});

test('a standard is as far as its least advanced applicable requirement', () => {
  const s = standard([req('requirement-met', {id: 'a', evidence: good}), req('implementation-planned', {id: 'b', plan: 'T1'}), req('not-applicable', {id: 'c', reason: 'x'})]);
  const view = standardsView(buildDb(raw({standards: {items: [s]}})))[0];
  assert.equal(view.status, 'implementation-planned'); assert.deepEqual(view.unsupported, []);
  assert.deepEqual(view.counts, {'implementation-planned': 1, 'requirement-met': 1, 'not-applicable': 1});
  assert.equal(standardsView(buildDb(raw({standards: {items: [standard([req('not-applicable', {reason: 'x'})])]}})))[0].status, 'not-applicable');
  assert.equal(standardsView(buildDb(raw({standards: {items: [standard([])]}})))[0].status, 'identified');
  assert.deepEqual(standardsView(buildDb(raw({standards: {items: [standard([req('requirement-met')])]}})))[0].unsupported, ['STD-X.r1']);
});

test('a project requirement is verified only if every verification resolves', () => {
  const items = [{id: 'REQ-1', verification: [{ref: 'check:CHK-ok'}, {ref: 'file:a.md'}]}, {id: 'REQ-2', verification: [{ref: 'check:CHK-ok'}, {ref: 'check:CHK-bad'}]}, {id: 'REQ-3', verification: [], open: 'not built'}, {id: 'REQ-4'}];
  const view = requirementsView(buildDb(raw({requirements: {items}})));
  assert.deepEqual(view.map(r => r.status), ['verified', 'open', 'open', 'open']);
  assert.match(view[1].why, /CHK-bad/); assert.equal(view[2].why, 'not built'); assert.equal(view[3].why, 'no verification named');
});

test('traceability follows a hypothesis to its protocol and names what is missing', () => {
  const t = traceability(buildDb(raw({questions: {items: [{id: 'H1', kind: 'hypothesis', title: 'h'}, {id: 'H2', kind: 'hypothesis', title: 'h2'}]}})));
  assert.deepEqual(t.chains.find(c => c.id === 'H1').protocols, ['P1']);
  assert.deepEqual(t.gaps.map(g => `${g.subject}:${g.kind}`).sort(), ['H1:not-run', 'H2:no-protocol']);
  assert.deepEqual(t.broken, []);
});

test('a chain runs from the question through run, counter-check, finding and decision to the milestone', () => {
  const runs = [{id: 'R1', protocol: 'P1', validity: 'valid', evidenceKind: 'run'}, {id: 'R2', protocol: 'P1', validity: 'valid', evidenceKind: 'run', checkKind: 'counter-measurement'}, {id: 'R3', protocol: 'P1', validity: 'valid', evidenceKind: 'run'}, {id: 'R4', protocol: 'P1', validity: 'valid', evidenceKind: 'pilot'}];
  const findings = {items: [{id: 'F1', evidenceKind: 'run', checkKind: 'counter-measurement', hypotheses: [{id: 'H1', verdict: 'inconclusive'}], runs: ['R1', 'R2']}, {id: 'F2', evidenceKind: 'run', checkKind: 'none', hypotheses: [{id: 'H1', verdict: 'inconclusive'}], runs: ['R1']}]};
  const t = traceability(buildDb(raw({runs, findings, decisions: {items: [{id: 'D-1', basedOn: ['finding:F1']}]},
    milestones: {items: [{id: 'M0', criteria: [{id: 'M0.c1', evidence: [{ref: 'decision:D-1'}]}]}]}, requirements: {items: [{id: 'REQ-1', relates: ['H1'], verification: [{ref: 'check:CHK-ok'}]}]}})));
  const chain = t.chains[0];
  assert.deepEqual(chain.runs, ['R1', 'R2', 'R3', 'R4']); assert.deepEqual(chain.counterChecks, [{id: 'R2', kind: 'counter-measurement'}]);
  assert.deepEqual(chain.findings, ['F1', 'F2']); assert.deepEqual(chain.decisions, ['D-1']); assert.deepEqual(chain.milestones, ['M0']); assert.deepEqual(chain.requirements, ['REQ-1']);
  assert.deepEqual(t.gaps.map(g => `${g.subject}:${g.kind}`).sort(), ['F2:no-counter-check', 'R3:run-without-finding'], 'a pilot needs no finding; an unchecked finding and an unreported run are named');
});

test('a reference to a record that does not exist is an error, wherever it stands', () => {
  const t = traceability(buildDb(raw({
    tasks: {items: [{id: 'T1', evidence: [{ref: 'run:R-none'}]}]}, decisions: {items: [{id: 'D-1', basedOn: ['finding:F-none']}]},
    requirements: {items: [{id: 'REQ-1', relates: ['H9'], verification: [{ref: 'check:CHK-none'}]}]},
    standards: {items: [standard([req('implementation-planned', {plan: 'T-none', review: 'RV-none', evidence: [{ref: 'decision:D-none'}]})])]},
  })));
  assert.deepEqual(t.broken.map(b => `${b.from}>${b.ref}`).sort(), ['D-1>finding:F-none', 'REQ-1>H9', 'STD-X.r1>decision:D-none', 'STD-X.r1>review:RV-none', 'STD-X.r1>task:T-none', 'T1>run:R-none']);
});

test('every evidence reference is collected for the file and commit check', () => {
  const refs = allEvidenceRefs(buildDb(raw({decisions: {items: [{id: 'D-1', basedOn: ['file:a.md']}]}, requirements: {items: [{id: 'REQ-1', verification: [{ref: 'commit:abc'}]}]},
    standards: {items: [standard([req('partially-implemented', {evidence: [{ref: 'file:b.md'}]})])]}, contributions: {people: [{id: 'P', roles: [{role: 'Resources', evidence: [{ref: 'file:c.md'}]}]}]}})));
  assert.deepEqual(refs.sort(), ['commit:abc', 'file:a.md', 'file:b.md', 'file:c.md']);
});

test('quality events: an unsupported status and a met requirement are each reported once, however often it is evaluated', () => {
  const s = standard([req('requirement-met', {id: 'STD-X.r1'}), req('requirement-met', {id: 'STD-X.r2', evidence: good}), req('partially-implemented', {id: 'STD-X.r3', evidence: good, deviations: ['x']})]);
  const data = raw({standards: {items: [s]}});
  const first = deriveEvents(buildDb(data), NOW);
  assert.deepEqual(first.map(e => `${e.id}|${e.type}`), ['EV-STD-X.r1-unsupported-requirement-met|quality-deviation', 'EV-STD-X.r2-requirement-met|quality-validation']);
  for (const e of first) for (const field of ['question', 'change', 'evidence', 'uncertainty', 'consequence', 'next']) assert.ok(e[field] !== undefined && e[field] !== '', `${e.id} lacks ${field}`);
  data.events.items.push(...first);
  assert.deepEqual(deriveEvents(buildDb(data), NOW), [], 'a second evaluation adds nothing');
});

test('a milestone that asks for an independent review is not reached by the second check of an assistant', () => {
  const criteria = review => ({items: [{id: 'Q3', title: 'reviewed', criteriaVersion: 1, dependsOn: [], criteria: [{id: 'Q3.c1', text: 'reviewed by a person', allowed: ['review'], requiresIndependentReview: true, evidence: [{ref: `review:${review}`}]}]}]});
  for (const review of ['RV-ai', 'RV-colleague', 'RV-none']) assert.equal(evaluateRoadmap(buildDb(raw({milestones: criteria(review)}))).milestones[0].reached, false, review);
  assert.match(evaluateRoadmap(buildDb(raw({milestones: criteria('RV-ai')}))).milestones[0].criteria[0].missing, /person who did not do the work/);
  assert.equal(evaluateRoadmap(buildDb(raw({milestones: criteria('RV-person')}))).milestones[0].reached, true);
  const second = {items: [{id: 'Q2', title: 'checked', criteriaVersion: 1, dependsOn: [], criteria: [{id: 'Q2.c4', text: 'a second check is on record', allowed: ['review'], evidence: [{ref: 'review:RV-ai'}]}]}]};
  assert.equal(evaluateRoadmap(buildDb(raw({milestones: second}))).milestones[0].reached, true, 'a second check counts where only a second check is asked for');
});
