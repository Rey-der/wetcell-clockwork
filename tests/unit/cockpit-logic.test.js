// The cockpit's own risks, tested on small constructed data:
//   1. a claimed success without the required evidence is not shown as reached
//   2. a synthetic control case cannot trigger a research success
//   3. a valid negative finding can close an investigation milestone
//   4. regressions and changed criteria stay traceable
//   5. evaluating again, or resuming, does not duplicate events or reports
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildDb, evaluateRoadmap, evaluateCriterion, hypothesisStatus, deriveEvents, reportDue, buildReport, unreportedEvents, nextTask, taskView, overview} from '../../cockpit/logic.js';

const NOW = '2026-12-07T10:00:00Z';

function raw(over = {}) {
  return {
    questions: {items: [{id: 'H1', kind: 'hypothesis', title: 'Test hypothesis', claim: 'a claim'}]},
    methods: {items: []}, protocols: {items: [{id: 'P1', version: 1, title: 'Test protocol'}]},
    tasks: {items: []}, decisions: {items: [{id: 'D-1', title: 'a decision'}]},
    milestones: {items: [{id: 'M0', title: 'First', criteriaVersion: 1, dependsOn: [], criteria: [{id: 'M0.c1', text: 'a run exists', allowed: ['run'], evidence: []}]}]},
    findings: {items: []}, checks: {items: []},
    events: {items: [], reportable: ['milestone-reached', 'regression', 'hypothesis-refuted', 'hypothesis-supported', 'milestone-revised', 'run-invalid', 'counter-contradiction']},
    reports: {items: [], settings: {experimentsPerReport: 3, minutesPerReport: 60}},
    handover: {}, runs: [], derived: {files: {}, commits: {}},
    ...over,
  };
}
const milestone = (criteria, extra = {}) => ({items: [{id: 'M0', title: 'First', criteriaVersion: 1, dependsOn: [], criteria, ...extra}]});
const run = (id, extra = {}) => ({id, protocol: 'P1', protocolVersion: 1, at: '2026-12-07T09:00:00Z', validity: 'valid', evidenceKind: 'run', ...extra});

test('1: a milestone without evidence is not reached, whatever a task status says', () => {
  const db = buildDb(raw({tasks: {items: [{id: 'T1', title: 'do it', status: 'done', evidence: []}]}}));
  const roadmap = evaluateRoadmap(db);
  assert.equal(roadmap.milestones[0].reached, false);
  assert.equal(roadmap.milestones[0].criteria[0].missing, 'no evidence yet');
  assert.equal(taskView(db)[0].doneWithoutEvidence, true, 'a done task without evidence is flagged');
});

test('1: evidence that does not resolve does not count, and says why', () => {
  const db = buildDb(raw({milestones: milestone([{id: 'c', text: 'x', allowed: ['run'], evidence: [{ref: 'run:R-missing'}]}])}));
  const c = evaluateRoadmap(db).milestones[0].criteria[0];
  assert.equal(c.met, false);
  assert.match(c.missing, /no such run/);
});

test('1: evidence of a kind the criterion does not allow does not count', () => {
  const db = buildDb(raw({milestones: milestone([{id: 'c', text: 'x', allowed: ['run'], evidence: [{ref: 'decision:D-1'}]}])}));
  assert.equal(evaluateRoadmap(db).milestones[0].reached, false);
});

test('1: an invalid or aborted run does not count', () => {
  for (const validity of ['invalid', 'aborted', 'incomplete']) {
    const db = buildDb(raw({runs: [run('R1', {validity})], milestones: milestone([{id: 'c', text: 'x', allowed: ['run'], evidence: [{ref: 'run:R1'}]}])}));
    assert.equal(evaluateRoadmap(db).milestones[0].reached, false, validity);
  }
});

test('1: a file or commit that was not evaluated or is missing does not count', () => {
  const criteria = [{id: 'c', text: 'x', allowed: ['file'], evidence: [{ref: 'file:a.md'}]}];
  assert.equal(evaluateRoadmap(buildDb(raw({milestones: milestone(criteria)}))).milestones[0].reached, false, 'not evaluated');
  assert.equal(evaluateRoadmap(buildDb(raw({milestones: milestone(criteria), derived: {files: {'a.md': false}}}))).milestones[0].reached, false, 'missing');
  assert.equal(evaluateRoadmap(buildDb(raw({milestones: milestone(criteria), derived: {files: {'a.md': true}}}))).milestones[0].reached, true, 'exists');
});

test('2: a synthetic control run cannot satisfy a research criterion', () => {
  const runs = [run('R-control', {evidenceKind: 'synthetic-control'})], evidence = [{ref: 'run:R-control'}];
  const research = buildDb(raw({runs, milestones: milestone([{id: 'c', text: 'x', allowed: ['run'], evidence}])}));
  assert.equal(evaluateRoadmap(research).milestones[0].reached, false);
  assert.match(evaluateRoadmap(research).milestones[0].criteria[0].missing, /synthetic control/);
  const validation = buildDb(raw({runs, milestones: milestone([{id: 'c', text: 'x', allowed: ['run'], acceptsSyntheticControl: true, evidence}])}));
  assert.equal(evaluateRoadmap(validation).milestones[0].reached, true, 'it may validate a measuring chain where the criterion says so');
});

test('2: a pilot run cannot satisfy a research criterion and does not count as an experiment', () => {
  const runs = [run('R-pilot', {evidenceKind: 'pilot'})], evidence = [{ref: 'run:R-pilot'}];
  const db = buildDb(raw({runs, milestones: milestone([{id: 'c', text: 'x', allowed: ['run'], evidence}])}));
  assert.equal(evaluateRoadmap(db).milestones[0].reached, false);
  assert.match(evaluateRoadmap(db).milestones[0].criteria[0].missing, /pilot/);
  assert.equal(overview(db).runs.research, 0, 'a pilot is not counted among the research runs');
});

test('2: a finding from synthetic data changes no hypothesis and derives no hypothesis event', () => {
  const findings = {items: [{id: 'F1', version: 1, date: '2026-12-07', title: 't', statement: 's', evidenceKind: 'synthetic-control', hypotheses: [{id: 'H1', verdict: 'supports'}], runs: []}]};
  const db = buildDb(raw({findings}));
  const status = hypothesisStatus(db, 'H1');
  assert.equal(status.status, 'open');
  assert.deepEqual(status.notCounted, ['F1']);
  assert.equal(deriveEvents(db, NOW).filter(e => e.type.startsWith('hypothesis')).length, 0);
});

test('3: a valid refuting finding closes the investigation and refutes the hypothesis', () => {
  const findings = {items: [{id: 'F1', version: 1, date: '2026-12-07', title: 't', statement: 'the prediction failed', limits: 'one section', evidenceKind: 'run', hypotheses: [{id: 'H1', verdict: 'refutes'}], runs: ['R1']}]};
  const db = buildDb(raw({runs: [run('R1')], findings, milestones: milestone([{id: 'c1', text: 'run', allowed: ['run'], evidence: [{ref: 'run:R1'}]}, {id: 'c2', text: 'bounded finding', allowed: ['finding'], evidence: [{ref: 'finding:F1'}]}])}));
  assert.equal(evaluateRoadmap(db).milestones[0].reached, true, 'the milestone is about the investigation, not about the hypothesis being right');
  assert.equal(hypothesisStatus(db, 'H1').status, 'refuted');
  const events = deriveEvents(db, NOW);
  assert.ok(events.some(e => e.type === 'hypothesis-refuted' && e.subject === 'H1'));
  assert.ok(events.some(e => e.type === 'milestone-reached' && e.subject === 'M0'));
});

test('3: supporting and refuting findings together are contested, not averaged', () => {
  const f = (id, verdict) => ({id, version: 1, date: '2026-12-07', title: id, statement: id, evidenceKind: 'run', hypotheses: [{id: 'H1', verdict}], runs: []});
  assert.equal(hypothesisStatus(buildDb(raw({findings: {items: [f('F1', 'supports'), f('F2', 'refutes')]}})), 'H1').status, 'contested');
  assert.equal(hypothesisStatus(buildDb(raw({findings: {items: [f('F1', 'supports')]}})), 'H1').status, 'supported');
  assert.equal(hypothesisStatus(buildDb(raw({findings: {items: [f('F1', 'inconclusive')]}})), 'H1').status, 'inconclusive');
});

test('4: a regression changes the current state and keeps the history', () => {
  const criteria = [{id: 'c', text: 'check passes', allowed: ['check'], evidence: [{ref: 'check:CHK'}]}];
  const pass = {id: 'CHK', at: '2026-12-07T08:00:00Z', commit: 'aaa', exitCode: 0}, fail = {id: 'CHK', at: '2026-12-07T09:00:00Z', commit: 'bbb', exitCode: 1};
  const data = raw({milestones: milestone(criteria), checks: {items: [pass]}});
  const first = deriveEvents(buildDb(data), NOW);
  assert.equal(first.length, 1); assert.equal(first[0].type, 'milestone-reached');
  data.events.items.push(...first);

  data.checks.items.push(fail);
  assert.equal(evaluateRoadmap(buildDb(data)).milestones[0].reached, false);
  const second = deriveEvents(buildDb(data), NOW);
  assert.equal(second.length, 1); assert.equal(second[0].type, 'regression');
  data.events.items.push(...second);
  assert.ok(data.events.items.some(e => e.type === 'milestone-reached'), 'the earlier event is still there');
  assert.equal(data.checks.items.length, 2, 'the check history is kept');

  data.checks.items.push({...pass, at: '2026-12-07T09:30:00Z', commit: 'ccc'});
  const third = deriveEvents(buildDb(data), NOW);
  assert.equal(third.length, 1); assert.equal(third[0].type, 'milestone-reached');
  assert.notEqual(third[0].id, first[0].id, 'reaching it again is a new event');
});

test('4: changed criteria are announced and the milestone is judged again', () => {
  const criteria = [{id: 'c', text: 'x', allowed: ['decision'], evidence: [{ref: 'decision:D-1'}]}];
  const data = raw({milestones: milestone(criteria)});
  data.events.items.push(...deriveEvents(buildDb(data), NOW));
  data.milestones = milestone([...criteria, {id: 'c2', text: 'new requirement', allowed: ['run'], evidence: []}], {criteriaVersion: 2});
  const events = deriveEvents(buildDb(data), NOW);
  assert.ok(events.some(e => e.type === 'milestone-revised' && e.criteriaVersion === 2));
  assert.equal(evaluateRoadmap(buildDb(data)).milestones[0].reached, false);
  assert.ok(data.events.items.some(e => e.type === 'milestone-reached' && e.criteriaVersion === 1), 'the result under the old criteria stays recorded');
});

test('4: a later milestone waits for the one it depends on', () => {
  const ok = [{id: 'c', text: 'x', allowed: ['decision'], evidence: [{ref: 'decision:D-1'}]}];
  const data = raw({milestones: {items: [{id: 'M0', title: 'a', criteriaVersion: 1, dependsOn: [], criteria: [{id: 'm0', text: 'x', allowed: ['run'], evidence: []}]}, {id: 'M1', title: 'b', criteriaVersion: 1, dependsOn: ['M0'], criteria: ok}]}});
  const m1 = evaluateRoadmap(buildDb(data)).milestones[1];
  assert.equal(m1.allMet, true); assert.equal(m1.reached, false); assert.deepEqual(m1.waitingFor, ['M0']);
});

test('5: evaluating twice derives nothing new', () => {
  const data = raw({runs: [run('R1'), run('R2', {validity: 'invalid', validityReason: 'page error'})], milestones: milestone([{id: 'c', text: 'x', allowed: ['run'], evidence: [{ref: 'run:R1'}]}])});
  const first = deriveEvents(buildDb(data), NOW);
  assert.ok(first.length >= 2, 'a reached milestone and an invalid run');
  data.events.items.push(...first);
  assert.deepEqual(deriveEvents(buildDb(data), '2026-12-08T00:00:00Z'), []);
});

test('5: a report covers its events once', () => {
  const data = raw({runs: [run('R1')], milestones: milestone([{id: 'c', text: 'x', allowed: ['run'], evidence: [{ref: 'run:R1'}]}])});
  data.events.items.push(...deriveEvents(buildDb(data), NOW));
  let db = buildDb(data);
  const due = reportDue(db, {now: NOW});
  assert.equal(due.due, true);
  const report = buildReport(db, unreportedEvents(db), NOW, due.reason);
  assert.deepEqual(report.covers, data.events.items.map(e => e.id));
  for (const field of ['Question', 'Change', 'Evidence', 'Uncertainty', 'Consequence', 'Next']) assert.match(report.text, new RegExp(field));
  data.reports.items.push(report);
  db = buildDb(data);
  assert.equal(unreportedEvents(db).length, 0);
  assert.equal(reportDue(db, {now: '2026-12-08T00:00:00Z', sessionEnd: true}).due, false, 'nothing new, nothing to report, even at the end of a session');
});

test('5: activity without a reportable event is reported as exactly that, and only at the end of a session', () => {
  const data = raw();
  data.events.items.push({id: 'EV-0001', at: NOW, type: 'progress', title: 'worked on something'});
  const db = buildDb(data);
  assert.equal(reportDue(db, {now: NOW}).due, false);
  const due = reportDue(db, {now: NOW, sessionEnd: true});
  assert.equal(due.due, true);
  assert.match(buildReport(db, unreportedEvents(db), NOW, due.reason).text, /without a new supported statement/);
});

test('a counter-check criterion needs a run labelled as counter-measurement', () => {
  const criteria = [{id: 'c', text: 'x', allowed: ['run'], requiresCheckKind: 'counter-measurement', evidence: [{ref: 'run:R1'}]}];
  assert.equal(evaluateRoadmap(buildDb(raw({runs: [run('R1', {checkKind: 'repetition'})], milestones: milestone(criteria)}))).milestones[0].reached, false, 'a repetition is not a counter-measurement');
  assert.equal(evaluateRoadmap(buildDb(raw({runs: [run('R1', {checkKind: 'complementary'})], milestones: milestone(criteria)}))).milestones[0].reached, false, 'a complementary view is not one either');
  assert.equal(evaluateRoadmap(buildDb(raw({runs: [run('R1', {checkKind: 'counter-measurement'})], milestones: milestone(criteria)}))).milestones[0].reached, true);
});

test('a contradiction between findings becomes an event and both findings stay', () => {
  const f = (id, extra) => ({id, version: 1, date: '2026-12-07', title: id, statement: id, evidenceKind: 'run', hypotheses: [], runs: [], ...extra});
  const db = buildDb(raw({findings: {items: [f('F1'), f('F2', {contradicts: ['F1']})]}}));
  assert.ok(deriveEvents(db, NOW).some(e => e.type === 'counter-contradiction'));
  assert.equal(db.findings.length, 2);
});

test('a superseded finding no longer counts, and a new version replaces the old one', () => {
  const f = (id, version, extra = {}) => ({id, version, date: '2026-12-07', title: id, statement: id, evidenceKind: 'run', hypotheses: [{id: 'H1', verdict: 'supports'}], runs: [], ...extra});
  const db = buildDb(raw({findings: {items: [f('F1', 1), f('F2', 1, {supersedes: ['F1'], hypotheses: [{id: 'H1', verdict: 'refutes'}]})]}}));
  assert.equal(hypothesisStatus(db, 'H1').status, 'refuted');
  assert.equal(db.allFindings.length, 2, 'history is kept');
});

test('evidence recorded before later code changes is marked for a re-check', () => {
  const data = raw({checks: {items: [{id: 'CHK', exitCode: 0, commit: 'aaa'}]}, milestones: milestone([{id: 'c', text: 'x', allowed: ['check'], evidence: [{ref: 'check:CHK'}]}]), derived: {recheck: {'check:CHK': '2 later commit(s) touch src/core'}}});
  const m = evaluateRoadmap(buildDb(data)).milestones[0];
  assert.equal(m.reached, true); assert.equal(m.needsRecheck, true);
});

test('the next task is the one in progress, else the first ready one whose dependencies are done', () => {
  const t = (id, status, dependsOn = []) => ({id, title: id, status, dependsOn, evidence: []});
  assert.equal(nextTask(buildDb(raw({tasks: {items: [t('A', 'done'), t('B', 'ready', ['A']), t('C', 'in progress')]}}))).id, 'C');
  assert.equal(nextTask(buildDb(raw({tasks: {items: [t('A', 'planned'), t('B', 'ready', ['A']), t('C', 'ready')]}}))).id, 'C');
  assert.equal(nextTask(buildDb(raw({tasks: {items: [t('A', 'blocked')]}}))), null);
});
