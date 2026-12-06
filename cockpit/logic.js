// Status logic of the research cockpit. Pure functions over the project data: used by the browser view and by
// the command-line tools, so both show the same truth.
//
// Principles:
//   - A milestone is reached by computation from evidence, never by a typed status.
//   - Evidence must resolve to a record that exists and is valid, and must be of a kind the criterion allows.
//   - A synthetic control case validates a measuring chain and a pilot checks a procedure; neither can satisfy a
//     research criterion or count as an experiment.
//   - A hypothesis has no stored status: it follows from findings, and "supported" never means "confirmed".
//   - Derived events have deterministic ids, so evaluating twice never reports twice.

export const DATA_FILES = Object.freeze(['project', 'questions', 'methods', 'protocols', 'tasks', 'milestones', 'decisions', 'findings', 'checks', 'events', 'reports', 'handover']);

const byId = list => new Map((list || []).map(x => [x.id, x]));

/** Kinds of evidence that validate the instrument or the procedure and are never a research result. */
export const NOT_RESEARCH = Object.freeze({'synthetic-control': 'a synthetic control case', pilot: 'a pilot run'});

/**
 * @param {Record<string, any>} raw  one entry per data file ({items: [...]}), plus `runs` (array) and `derived`
 *        ({meta, files: {path: boolean}, commits: {hash: boolean}, recheck: {ref: reason}})
 */
export function buildDb(raw) {
  const items = name => raw[name]?.items || [];
  const findings = items('findings');
  const latestFinding = new Map();
  for (const f of findings) { const old = latestFinding.get(f.id); if (!old || (f.version || 1) > (old.version || 1)) latestFinding.set(f.id, f); }
  const superseded = new Set(findings.flatMap(f => f.supersedes || []));
  const checks = items('checks'), latestCheck = new Map();
  for (const c of checks) latestCheck.set(c.id, c);   // file order is time order: the last record is the current one
  return {
    raw,
    questions: byId(items('questions')), methods: byId(items('methods')), protocols: byId(items('protocols')),
    tasks: items('tasks'), milestones: items('milestones'), decisions: byId(items('decisions')),
    findings: [...latestFinding.values()].filter(f => !superseded.has(f.id) && !f.withdrawn), allFindings: findings, findingById: latestFinding,
    checks, latestCheck, runs: byId(raw.runs || []), runList: raw.runs || [],
    events: items('events'), eventTypes: raw.events?.reportable || [], reports: items('reports'), reportSettings: raw.reports?.settings || {experimentsPerReport: 3, minutesPerReport: 60},
    handover: raw.handover || {}, project: raw.project || {}, derived: raw.derived || {},
  };
}

/** @returns {{ref: string, kind: string, id: string, ok: boolean, why: string, record?: any, recheck?: string}} */
export function resolveRef(db, ref) {
  const cut = String(ref).indexOf(':'), kind = cut < 0 ? '' : ref.slice(0, cut), id = cut < 0 ? ref : ref.slice(cut + 1);
  const out = (ok, why, record) => ({ref, kind, id, ok, why, record, recheck: db.derived.recheck?.[ref] || undefined});
  switch (kind) {
    case 'file': {
      const known = db.derived.files;
      if (!known || !(id in known)) return out(false, 'existence not evaluated yet (run the evaluation)');
      return known[id] ? out(true, 'file exists') : out(false, 'file is missing');
    }
    case 'commit': {
      const known = db.derived.commits;
      if (!known || !(id in known)) return out(false, 'commit not evaluated yet (run the evaluation)');
      return known[id] ? out(true, 'commit exists') : out(false, 'commit not found');
    }
    case 'check': {
      const c = db.latestCheck.get(id);
      if (!c) return out(false, 'this check has never been run');
      return c.exitCode === 0 ? out(true, `passed at ${c.commit || 'unknown commit'}`, c) : out(false, `last run failed (exit code ${c.exitCode})`, c);
    }
    case 'run': {
      const r = db.runs.get(id);
      if (!r) return out(false, 'no such run');
      return r.validity === 'valid' ? out(true, 'valid run', r) : out(false, `run is ${r.validity || 'of unknown validity'}`, r);
    }
    case 'finding': {
      const f = db.findingById.get(id);
      if (!f) return out(false, 'no such finding');
      if (f.withdrawn) return out(false, 'finding withdrawn', f);
      return out(true, 'finding recorded', f);
    }
    case 'decision': {
      const d = db.decisions.get(id);
      return d ? out(true, 'decision recorded', d) : out(false, 'no such decision');
    }
    default: return out(false, 'unknown kind of evidence');
  }
}

export function evaluateCriterion(db, criterion) {
  const evidence = (criterion.evidence || []).map(e => {
    const r = resolveRef(db, e.ref);
    if (r.ok && criterion.allowed && !criterion.allowed.includes(r.kind)) return {...r, ok: false, why: `evidence of kind '${r.kind}' does not count here (needed: ${criterion.allowed.join(' or ')})`};
    if (r.ok && r.kind === 'run') {
      if (r.record.evidenceKind === 'synthetic-control' && !criterion.acceptsSyntheticControl) return {...r, ok: false, why: 'a synthetic control case cannot satisfy this criterion'};
      if (r.record.evidenceKind === 'pilot' && !criterion.acceptsPilot) return {...r, ok: false, why: 'a pilot run checks the procedure; it cannot satisfy this criterion'};
      if (criterion.requiresCheckKind && r.record.checkKind !== criterion.requiresCheckKind) return {...r, ok: false, why: `needs a ${criterion.requiresCheckKind}; this run is labelled '${r.record.checkKind || 'none'}'`};
    }
    if (r.ok && r.kind === 'finding' && r.record.evidenceKind === 'synthetic-control' && !criterion.acceptsSyntheticControl) return {...r, ok: false, why: 'a finding from a synthetic control case cannot satisfy this criterion'};
    if (r.ok && r.kind === 'finding' && r.record.evidenceKind === 'pilot' && !criterion.acceptsPilot) return {...r, ok: false, why: 'a finding from a pilot run cannot satisfy this criterion'};
    return r;
  });
  const met = evidence.length > 0 && evidence.every(e => e.ok);
  return {id: criterion.id, text: criterion.text, allowed: criterion.allowed || [], evidence, met,
    missing: evidence.length === 0 ? 'no evidence yet' : met ? null : evidence.filter(e => !e.ok).map(e => `${e.ref}: ${e.why}`).join('; '),
    needsRecheck: evidence.some(e => e.recheck)};
}

export function evaluateRoadmap(db) {
  const reached = new Map(), out = [];
  for (const m of db.milestones) {
    const criteria = m.criteria.map(c => evaluateCriterion(db, c));
    const met = criteria.filter(c => c.met).length, allMet = met === criteria.length && criteria.length > 0;
    const waitingFor = (m.dependsOn || []).filter(d => !reached.get(d));
    const isReached = allMet && waitingFor.length === 0;
    reached.set(m.id, isReached);
    out.push({id: m.id, title: m.title, criteriaVersion: m.criteriaVersion, dependsOn: m.dependsOn || [], criteria, met, total: criteria.length, allMet, waitingFor, reached: isReached, needsRecheck: criteria.some(c => c.needsRecheck)});
  }
  return {milestones: out, current: out.find(m => !m.reached)?.id || null};
}

const COUNTS_AS_RESEARCH = new Set(['run', 'human-judgement']);

/** Status of a hypothesis from the findings that name it. */
export function hypothesisStatus(db, hypothesisId) {
  const relevant = db.findings.filter(f => (f.hypotheses || []).some(h => h.id === hypothesisId));
  const counted = relevant.filter(f => COUNTS_AS_RESEARCH.has(f.evidenceKind));
  const verdicts = counted.flatMap(f => f.hypotheses.filter(h => h.id === hypothesisId).map(h => h.verdict));
  const supports = verdicts.includes('supports'), refutes = verdicts.includes('refutes');
  const status = supports && refutes ? 'contested' : refutes ? 'refuted' : supports ? 'supported' : verdicts.length ? 'inconclusive' : 'open';
  return {status, findings: counted.map(f => f.id), notCounted: relevant.filter(f => !COUNTS_AS_RESEARCH.has(f.evidenceKind)).map(f => f.id)};
}

/** Tasks with their evidence resolved. A 'done' without valid evidence is flagged, not hidden. */
export function taskView(db) {
  return db.tasks.map(t => {
    const evidence = (t.evidence || []).map(e => resolveRef(db, e.ref));
    return {...t, evidence, doneWithoutEvidence: t.status === 'done' && !evidence.some(e => e.ok) && !t.note};
  });
}

/** The next executable task: the first one in progress, else the first ready one whose dependencies are done. */
export function nextTask(db) {
  const status = new Map(db.tasks.map(t => [t.id, t.status]));
  return db.tasks.find(t => t.status === 'in progress') || db.tasks.find(t => t.status === 'ready' && (t.dependsOn || []).every(d => ['done', 'dropped'].includes(status.get(d) ?? 'done'))) || null;
}

/** Rows for a side-by-side comparison of two methods. */
export function compareMethods(a, b) {
  const rows = [
    ['Question', m => m.question],
    ['Quantity', m => `${m.quantity.name} (${m.quantity.kind})`],
    ['Unit', m => m.quantity.unit],
    ['Calculation', m => m.quantity.calculation],
    ['Reading', m => m.quantity.direction],
    ['Valid for', m => m.quantity.validity],
    ['Tool', m => m.procedure.tool],
    ['Needs', m => m.procedure.inputs],
    ['Conditions', m => m.procedure.conditions],
    ['Resolution', m => m.error.resolution],
    ['Scatter', m => m.error.scatter],
    ['Confounders', m => m.error.confounders],
    ['Systematic error', m => m.error.systematic],
    ['Effort', m => m.error.effort],
    ['Tolerance', m => m.tolerance],
    ['Checked against', m => `${m.counterCheck.method} (${m.counterCheck.kind}): ${m.counterCheck.independence}`],
    ['Decision', m => `${m.decision}: ${m.decisionReason}`],
    ['Control cases', m => (m.controlCases || []).length ? m.controlCases.map(c => c.id).join(', ') : 'none defined'],
    ['Implemented', m => m.implementation || 'not yet'],
  ];
  return rows.map(([label, get]) => ({label, a: get(a), b: get(b), same: get(a) === get(b)}));
}

// ---- derived events ---------------------------------------------------------------------------------

const event = (id, at, type, title, fields) => ({id, at, type, title, derived: true, ...fields});

/**
 * Events that follow from the current data and are not in the chronicle yet.
 * @param {ReturnType<typeof buildDb>} db
 * @param {string} now ISO time
 */
export function deriveEvents(db, now) {
  const have = new Set(db.events.map(e => e.id)), fresh = [];
  const add = e => { if (!have.has(e.id)) { have.add(e.id); fresh.push(e); } };
  const roadmap = evaluateRoadmap(db);

  for (const m of roadmap.milestones) {
    const mine = db.events.filter(e => e.subject === m.id && e.derived), last = mine[mine.length - 1];
    const lastReachedVersion = [...mine].reverse().find(e => e.type === 'milestone-reached')?.criteriaVersion;
    if (lastReachedVersion != null && lastReachedVersion !== m.criteriaVersion) {
      add(event(`EV-${m.id}-revised-v${m.criteriaVersion}`, now, 'milestone-revised', `${m.id} criteria changed to version ${m.criteriaVersion}`, {subject: m.id, criteriaVersion: m.criteriaVersion,
        question: `Is ${m.id} (${m.title}) still reached under the changed criteria?`, change: `The criteria of ${m.id} changed from version ${lastReachedVersion} to ${m.criteriaVersion}.`,
        evidence: [{ref: 'file:data/milestones.json'}], uncertainty: 'The earlier result was judged by the earlier criteria and stays in the chronicle.', consequence: 'The milestone is evaluated again.', next: 'See the roadmap for the criteria that are open now.'}));
    }
    const wasReached = last && (last.type === 'milestone-reached') && last.criteriaVersion === m.criteriaVersion;
    const transitions = mine.filter(e => (e.type === 'milestone-reached' || e.type === 'regression') && e.criteriaVersion === m.criteriaVersion).length;
    if (m.reached && !wasReached) {
      add(event(`EV-${m.id}-reached-v${m.criteriaVersion}-${transitions}`, now, 'milestone-reached', `${m.id} reached: ${m.title}`, {subject: m.id, criteriaVersion: m.criteriaVersion,
        question: `Is ${m.id} (${m.title}) reached?`, change: `All ${m.total} criteria have valid evidence.`,
        evidence: m.criteria.flatMap(c => c.evidence.map(e => ({ref: e.ref}))), uncertainty: m.needsRecheck ? 'Some evidence predates later code changes and is marked for a re-check.' : 'A reached milestone says the investigation was done, not that a hypothesis holds.',
        consequence: 'The next milestone becomes the current one.', next: roadmap.current ? `Work on ${roadmap.current}.` : 'All milestones of the roadmap are reached.'}));
    }
    if (!m.reached && wasReached) {
      const open = m.criteria.filter(c => !c.met);
      add(event(`EV-${m.id}-regressed-v${m.criteriaVersion}-${transitions}`, now, 'regression', `${m.id} no longer reached`, {subject: m.id, criteriaVersion: m.criteriaVersion,
        question: `Why is ${m.id} no longer reached?`, change: `${open.length} of ${m.total} criteria lost their evidence: ${open.map(c => `${c.id} (${c.missing})`).join('; ') || 'a milestone it depends on regressed'}.`,
        evidence: open.flatMap(c => c.evidence.map(e => ({ref: e.ref}))), uncertainty: 'The earlier state stays in the chronicle; only the current state changed.', consequence: 'The milestone is open again.', next: 'Restore or redo the evidence.'}));
    }
  }

  for (const f of db.findings) {
    const version = f.version || 1;
    for (const h of f.hypotheses || []) {
      if (!COUNTS_AS_RESEARCH.has(f.evidenceKind) || !['supports', 'refutes'].includes(h.verdict)) continue;
      const type = h.verdict === 'refutes' ? 'hypothesis-refuted' : 'hypothesis-supported';
      add(event(`EV-${h.id}-${h.verdict}-${f.id}-v${version}`, f.date ? `${f.date}T00:00:00Z` : now, type, `${h.id} ${h.verdict === 'refutes' ? 'contradicted' : 'supported'} by ${f.id}`, {subject: h.id,
        question: db.questions.get(h.id)?.claim || h.id, change: f.statement, evidence: [{ref: `finding:${f.id}`}, ...(f.runs || []).map(r => ({ref: `run:${r}`}))],
        uncertainty: f.limits || 'see the finding', consequence: h.verdict === 'refutes' ? 'The hypothesis is contradicted within the limits of this finding.' : 'One finding supports the hypothesis; this is not a confirmation.', next: 'See the open questions of the finding.'}));
    }
    for (const other of f.contradicts || []) {
      add(event(`EV-${f.id}-v${version}-contradicts-${other}`, f.date ? `${f.date}T00:00:00Z` : now, 'counter-contradiction', `${f.id} contradicts ${other}`, {subject: f.id,
        question: 'Do two measurements of the same thing agree?', change: `${f.id} contradicts ${other}: ${f.statement}`, evidence: [{ref: `finding:${f.id}`}, {ref: `finding:${other}`}],
        uncertainty: 'Both results are kept. Definitions, conditions, versions and tolerances are checked first.', consequence: 'Neither result is averaged away.', next: 'Open a linked question that can separate the explanations.'}));
    }
  }

  for (const r of db.runList) {
    if (r.validity && r.validity !== 'valid') {
      add(event(`EV-${r.id}-${r.validity}`, r.at || now, 'run-invalid', `Run ${r.id} is ${r.validity}`, {subject: r.id,
        question: db.protocols.get(r.protocol)?.title || r.protocol || 'run', change: r.validityReason || `The run is ${r.validity}.`, evidence: [{ref: `run:${r.id}`}],
        uncertainty: `Cause: ${r.failureCause || 'not classified'} (measurement error, implementation error, ambiguous data or refuted hypothesis are kept apart).`, consequence: 'The run does not count as evidence.', next: 'Fix the cause and run again under the same protocol.'}));
    }
  }
  return fresh;
}

// ---- reports ----------------------------------------------------------------------------------------

export function unreportedEvents(db) {
  const covered = new Set(db.reports.flatMap(r => r.covers || []));
  return db.events.filter(e => !covered.has(e.id));
}

/**
 * @param {{now: string, sessionEnd?: boolean}} when
 * @returns {{due: boolean, reason: string, reportable: any[], other: any[]}}
 */
export function reportDue(db, when) {
  const pending = unreportedEvents(db), reportable = pending.filter(e => db.eventTypes.includes(e.type)), other = pending.filter(e => !db.eventTypes.includes(e.type));
  const last = db.reports[db.reports.length - 1], since = last ? Date.parse(last.at) : -Infinity;
  const experiments = db.runList.filter(r => r.validity === 'valid' && !(r.evidenceKind in NOT_RESEARCH) && Date.parse(r.at || 0) > since).length;
  const minutes = last ? (Date.parse(when.now) - since) / 60000 : Infinity;
  if (when.sessionEnd && pending.length) return {due: true, reason: 'end of session', reportable, other};
  if (!reportable.length) return {due: false, reason: 'no new reportable event', reportable, other};
  if (experiments >= db.reportSettings.experimentsPerReport) return {due: true, reason: `${experiments} experiments since the last report`, reportable, other};
  if (minutes >= db.reportSettings.minutesPerReport) return {due: true, reason: last ? `${Math.round(minutes)} minutes since the last report` : 'first report', reportable, other};
  return {due: false, reason: 'neither interval reached', reportable, other};
}

/** A report from the given events. Deterministic text; covers every event it was given. */
export function buildReport(db, events, now, reason) {
  const number = db.reports.length + 1, id = `REP-${String(number).padStart(3, '0')}`;
  const reportable = events.filter(e => db.eventTypes.includes(e.type)), other = events.filter(e => !db.eventTypes.includes(e.type));
  const lines = [];
  if (!reportable.length) lines.push('Activity without a new supported statement.');
  for (const e of reportable) {
    lines.push(`### ${e.title}`, '', `- Question: ${e.question}`, `- Change: ${e.change}`, `- Evidence: ${(e.evidence || []).map(x => x.ref).join(', ') || 'none'}`, `- Uncertainty or counter-finding: ${e.uncertainty}`, `- Consequence: ${e.consequence}`, `- Next: ${e.next}`, '');
  }
  if (other.length) lines.push('### Also recorded', '', ...other.map(e => `- ${e.title} (${e.type})`), '');
  return {id, at: now, reason, covers: events.map(e => e.id), title: reportable.length ? `${reportable.length} reportable event${reportable.length === 1 ? '' : 's'}` : 'No new supported statement', text: lines.join('\n').trim()};
}

// ---- summaries for the views ---------------------------------------------------------------------------

export function overview(db) {
  const roadmap = evaluateRoadmap(db), tasks = taskView(db);
  const count = s => tasks.filter(t => t.status === s).length;
  return {
    roadmap, next: nextTask(db), blockers: [...(db.handover.blockers || []), ...tasks.filter(t => t.status === 'blocked').map(t => `${t.id}: ${t.note || t.title}`)],
    tasks: {total: tasks.length, done: count('done'), inProgress: count('in progress'), ready: count('ready'), blocked: count('blocked'), flagged: tasks.filter(t => t.doneWithoutEvidence).map(t => t.id)},
    hypotheses: [...db.questions.values()].filter(q => q.kind === 'hypothesis').map(q => ({id: q.id, title: q.title, ...hypothesisStatus(db, q.id)})),
    runs: {total: db.runList.length, valid: db.runList.filter(r => r.validity === 'valid').length, research: db.runList.filter(r => r.validity === 'valid' && !(r.evidenceKind in NOT_RESEARCH)).length},
    findings: db.findings.length, meta: db.derived.meta || null,
  };
}
