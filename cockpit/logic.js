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
//   - A status in the standards register is a claim: it is shown only as far as the record supports it.

export const DATA_FILES = Object.freeze(['project', 'questions', 'methods', 'protocols', 'tasks', 'milestones', 'decisions', 'findings', 'checks', 'events', 'reports', 'handover', 'standards', 'requirements', 'contributions', 'reviews']);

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
    taskById: byId(items('tasks')), standards: items('standards'), standardStatuses: raw.standards?.statuses || [], requirements: items('requirements'),
    people: raw.contributions?.people || [], aiAssistance: raw.contributions?.aiAssistance || [], classification: raw.contributions?.classification || [], reviews: byId(items('reviews')),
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
    case 'task': {
      const t = db.taskById.get(id);
      return t ? out(true, `task exists (${t.status})`, t) : out(false, 'no such task');
    }
    case 'review': {
      const r = db.reviews.get(id);
      return r ? out(true, 'review recorded', r) : out(false, 'no such review');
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
    if (r.ok && r.kind === 'review' && criterion.requiresIndependentReview && !(r.record.independent && r.record.reviewerKind === 'person')) return {...r, ok: false, why: 'needs a review by a person who did not do the work'};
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
    out.push({id: m.id, title: m.title, track: m.track || 'research', criteriaVersion: m.criteriaVersion, dependsOn: m.dependsOn || [], criteria, met, total: criteria.length, allMet, waitingFor, reached: isReached, needsRecheck: criteria.some(c => c.needsRecheck)});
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

// ---- quality: standards register, requirements, traceability ------------------------------------------

/** From least to most advanced. 'not-applicable' stands outside the order. */
export const STATUS_ORDER = Object.freeze(['identified', 'applicability-checked', 'implementation-planned', 'partially-implemented', 'requirement-met', 'independently-reviewed']);

/**
 * The status of one requirement of a standard: what the record claims, and how far the record supports it.
 * A claim that is not supported is lowered to the most advanced status that is, and the reason is kept.
 */
export function requirementStatus(db, standard, req) {
  const claimed = req.status || 'identified';
  const evidence = (req.evidence || []).map(e => resolveRef(db, e.ref)), failing = evidence.filter(e => !e.ok);
  const unresolved = failing.length ? `evidence does not count: ${failing.map(e => `${e.ref} (${e.why})`).join('; ')}` : null;
  const deviations = req.deviations || [];
  const review = req.review ? db.reviews.get(req.review) : null;
  const lacks = {
    'identified': () => null,
    'not-applicable': () => (req.reason || standard.notApplicableReason ? null : 'no reason given'),
    'applicability-checked': () => (standard.applicability ? null : 'the standard has no statement of applicability'),
    'implementation-planned': () => (req.plan && db.taskById.has(req.plan) ? null : 'no existing task is named as the plan'),
    'partially-implemented': () => (!evidence.length ? 'no evidence' : unresolved || (deviations.length ? null : 'it does not say what is missing')),
    'requirement-met': () => (!req.acceptance ? 'no acceptance criterion' : !evidence.length ? 'no evidence' : unresolved || (deviations.length ? `open deviation: ${deviations[0]}` : standard.wordingRead ? null : 'the wording of the standard was not read')),
    'independently-reviewed': () => lacks['requirement-met']() || (!review ? 'no review on record' : review.independent && review.reviewerKind === 'person' ? null : 'the review on record is not by an independent person'),
  };
  const out = (effective, reason) => ({claimed, effective, supported: effective === claimed, reason: reason || null, evidence, needsRecheck: evidence.some(e => e.recheck)});
  if (!(claimed in lacks)) return out('identified', `unknown status '${claimed}'`);
  const reason = lacks[claimed]();
  if (!reason) return out(claimed);
  if (claimed === 'not-applicable') return out('identified', reason);
  for (let i = STATUS_ORDER.indexOf(claimed) - 1; i >= 0; i--) if (!lacks[STATUS_ORDER[i]]()) return out(STATUS_ORDER[i], reason);
  return out('identified', reason);
}

/** The register as shown: every requirement with its supported status; a standard is as far as its least advanced requirement. */
export function standardsView(db) {
  return db.standards.map(s => {
    const requirements = (s.requirements || []).map(r => ({...r, ...requirementStatus(db, s, r)}));
    const applicable = requirements.filter(r => r.effective !== 'not-applicable');
    const status = s.notApplicable || (requirements.length && !applicable.length) ? 'not-applicable' : applicable.length ? STATUS_ORDER[Math.min(...applicable.map(r => STATUS_ORDER.indexOf(r.effective)))] : 'identified';
    return {...s, requirements, status, unsupported: requirements.filter(r => !r.supported).map(r => r.id),
      counts: Object.fromEntries([...STATUS_ORDER, 'not-applicable'].map(k => [k, requirements.filter(r => r.effective === k).length]).filter(([, n]) => n))};
  });
}

/** Project requirements: verified only if every verification reference resolves. */
export function requirementsView(db) {
  return db.requirements.map(r => {
    const verification = (r.verification || []).map(v => resolveRef(db, v.ref)), failing = verification.filter(v => !v.ok);
    const verified = verification.length > 0 && !failing.length;
    return {...r, verification, status: verified ? 'verified' : 'open', needsRecheck: verification.some(v => v.recheck),
      why: verified ? null : failing.length ? failing.map(v => `${v.ref}: ${v.why}`).join('; ') : r.open || 'no verification named'};
  });
}

/**
 * Follows the identifiers from each question and hypothesis to protocols, runs, counter-checks, findings, decisions
 * and milestones, and lists what is missing along the way. A gap is information, not an error; a reference to a
 * record that does not exist is an error and is returned separately.
 */
export function traceability(db) {
  const protocols = [...db.protocols.values()], decisions = [...db.decisions.values()], gaps = [], broken = [];
  const gap = (subject, kind, text) => gaps.push({subject, kind, text});
  const research = r => r.validity === 'valid' && !(r.evidenceKind in NOT_RESEARCH);
  const chains = [...db.questions.values()].filter(q => q.kind !== 'research-question').map(q => {
    const mine = protocols.filter(p => [...(p.questions || []), ...(p.hypotheses || [])].includes(q.id));
    const runs = db.runList.filter(r => mine.some(p => p.id === r.protocol));
    const findings = db.findings.filter(f => (f.questions || []).includes(q.id) || (f.hypotheses || []).some(h => h.id === q.id));
    const based = decisions.filter(d => (d.basedOn || []).some(b => findings.some(f => b === `finding:${f.id}`)));
    const cited = new Set([...findings.map(f => `finding:${f.id}`), ...runs.map(r => `run:${r.id}`), ...based.map(d => `decision:${d.id}`)]);
    const milestones = db.milestones.filter(m => m.criteria.some(c => (c.evidence || []).some(e => cited.has(e.ref)))).map(m => m.id);
    if (!mine.length) gap(q.id, 'no-protocol', 'no protocol names it');
    else if (!runs.some(research)) gap(q.id, 'not-run', `${mine.map(p => p.id).join(', ')}: no valid research run yet`);
    return {id: q.id, kind: q.kind, title: q.title, requirements: db.requirements.filter(r => (r.relates || []).includes(q.id)).map(r => r.id), protocols: mine.map(p => p.id),
      runs: runs.map(r => r.id), counterChecks: runs.filter(r => r.checkKind).map(r => ({id: r.id, kind: r.checkKind})), findings: findings.map(f => f.id), decisions: based.map(d => d.id), milestones};
  });
  const citedRuns = new Set(db.findings.flatMap(f => f.runs || []));
  for (const r of db.runList) if (research(r) && !citedRuns.has(r.id)) gap(r.id, 'run-without-finding', 'a valid research run that no finding reports');
  for (const f of db.findings) if (f.evidenceKind === 'run' && (!f.checkKind || f.checkKind === 'none')) gap(f.id, 'no-counter-check', 'a finding from a run without repetition, counter-measurement or complementary perspective');
  for (const m of db.methods.values()) if (m.decision === 'use-now' && !m.implementation) gap(m.id, 'method-not-implemented', 'a method marked for use without an implementation');
  for (const r of requirementsView(db)) if (r.status === 'open') gap(r.id, 'requirement-open', r.why);
  for (const s of standardsView(db)) for (const r of s.requirements) if (!r.supported) gap(r.id, 'status-not-supported', `claims '${r.claimed}': ${r.reason}`);
  // references to records: must exist whatever the state of the work
  // (a check has no register of its own: one that never ran simply does not count as evidence)
  const known = {run: db.runs, finding: db.findingById, decision: db.decisions, task: db.taskById, review: db.reviews};
  const look = (from, ref) => { const cut = String(ref).indexOf(':'), kind = ref.slice(0, cut), id = ref.slice(cut + 1); if (known[kind] && !known[kind].has(id)) broken.push({from, ref}); };
  const refs = list => (list || []).map(e => (typeof e === 'string' ? e : e.ref)).filter(Boolean);
  for (const m of db.milestones) for (const c of m.criteria) for (const r of refs(c.evidence)) look(c.id, r);
  for (const t of db.tasks) for (const r of refs(t.evidence)) look(t.id, r);
  for (const d of decisions) for (const r of refs(d.basedOn)) look(d.id, r);
  for (const e of db.events) for (const r of refs(e.evidence)) look(e.id, r);
  for (const q of db.requirements) { for (const r of refs(q.verification)) look(q.id, r); for (const id of q.relates || []) if (!db.questions.has(id) && !db.decisions.has(id)) broken.push({from: q.id, ref: id}); }
  for (const s of db.standards) for (const q of s.requirements || []) { for (const r of refs(q.evidence)) look(q.id, r); if (q.plan && !db.taskById.has(q.plan)) broken.push({from: q.id, ref: `task:${q.plan}`}); if (q.review && !db.reviews.has(q.review)) broken.push({from: q.id, ref: `review:${q.review}`}); }
  for (const p of db.people) for (const role of p.roles || []) for (const r of refs(role.evidence)) look(p.id, r);
  for (const f of db.findings) { for (const id of f.runs || []) if (!db.runs.has(id)) broken.push({from: f.id, ref: `run:${id}`}); if (f.protocol && !db.protocols.has(f.protocol)) broken.push({from: f.id, ref: `protocol:${f.protocol}`}); }
  for (const r of db.runList) if (!db.protocols.has(r.protocol)) broken.push({from: r.id, ref: `protocol:${r.protocol}`});
  return {chains, gaps, broken};
}

/** Every evidence reference in the data, for the tool that checks files and commits. */
export function allEvidenceRefs(db) {
  const refs = new Set(), take = list => { for (const e of list || []) { const r = typeof e === 'string' ? e : e?.ref; if (r) refs.add(r); } };
  for (const m of db.milestones) for (const c of m.criteria) take(c.evidence);
  for (const t of db.tasks) take(t.evidence);
  for (const e of db.events) take(e.evidence);
  for (const d of db.decisions.values()) take(d.basedOn);
  for (const q of db.requirements) take(q.verification);
  for (const s of db.standards) for (const q of s.requirements || []) take(q.evidence);
  for (const p of db.people) for (const role of p.roles || []) take(role.evidence);
  return [...refs];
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

  // quality: a status the record does not support is a deviation; a requirement shown as met is a validation
  for (const s of standardsView(db)) for (const r of s.requirements) {
    if (!r.supported) add(event(`EV-${r.id}-unsupported-${r.claimed}`, now, 'quality-deviation', `${r.id}: the status '${r.claimed}' is not supported`, {subject: r.id,
      question: `Does the record support the status of ${r.id} (${s.name})?`, change: `Claimed '${r.claimed}', shown as '${r.effective}': ${r.reason}.`, evidence: (r.evidence || []).map(e => ({ref: e.ref})),
      uncertainty: 'The requirement text is the project\'s own statement of what the standard asks for.', consequence: 'The register shows the supported status, not the claimed one.', next: 'Supply the evidence or lower the claim.'}));
    if (r.supported && (r.effective === 'requirement-met' || r.effective === 'independently-reviewed')) add(event(`EV-${r.id}-${r.effective}`, now, 'quality-validation', `${r.id} shown as ${r.effective === 'requirement-met' ? 'met' : 'independently reviewed'}`, {subject: r.id,
      question: `Is the requirement ${r.id} of ${s.name} met?`, change: `${r.text} Acceptance: ${r.acceptance}`, evidence: (r.evidence || []).map(e => ({ref: e.ref})),
      uncertainty: 'This is one requirement as the project states it. It is not conformity with the standard and was not checked by an independent person unless the status says so.', consequence: 'The requirement counts as met while its evidence holds.', next: 'An independent review would be the next level.'}));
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
    quality: {standards: db.standards.length, requirementsOfStandards: db.standards.reduce((n, s) => n + (s.requirements || []).length, 0), met: standardsView(db).reduce((n, s) => n + s.requirements.filter(r => r.effective === 'requirement-met' || r.effective === 'independently-reviewed').length, 0),
      unsupported: standardsView(db).flatMap(s => s.unsupported), projectRequirements: db.requirements.length, verified: requirementsView(db).filter(r => r.status === 'verified').length},
  };
}
