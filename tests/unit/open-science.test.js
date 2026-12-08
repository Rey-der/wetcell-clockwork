// The open-science files and the contribution records: present, consistent with each other, and saying no more
// than is true (no DOI that does not exist, no AI tool as author, no confirmed role that nobody confirmed).
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync} from 'node:fs';
import {dirname, join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const text = path => readFileSync(join(ROOT, path), 'utf8'), json = path => JSON.parse(text(path));
const pkg = json('package.json'), contributions = json('data/contributions.json');
const AI_NAME = /claude|anthropic|gpt|openai|gemini|copilot|llama|mistral|\bai\b|assistant|language model/i;

/** Top-level keys of the citation file and the block under `authors:`; enough for the four required keys. */
function citation() {
  const lines = text('CITATION.cff').split('\n').filter(l => !l.startsWith('#'));
  const keys = lines.map(l => /^([a-z-]+):/.exec(l)?.[1]).filter(Boolean);
  const start = lines.findIndex(l => l.startsWith('authors:')), rest = lines.slice(start + 1), end = rest.findIndex(l => /^[a-z-]+:/.test(l));
  const value = key => /^["']?(.*?)["']?$/.exec((lines.find(l => l.startsWith(key + ':')) || '').slice(key.length + 1).trim())[1];
  return {keys, authors: rest.slice(0, end < 0 ? undefined : end).join('\n'), value};
}

test('CITATION.cff has the four required keys of format 1.2.0 and agrees with the package', () => {
  const c = citation();
  for (const key of ['cff-version', 'message', 'title', 'authors']) assert.ok(c.keys.includes(key), `CITATION.cff lacks ${key}`);
  assert.equal(c.value('cff-version'), '1.2.0'); assert.ok(!c.keys.includes('license'), 'a proprietary work names no SPDX licence'); assert.equal(c.value('version'), pkg.version);
  assert.match(c.authors, /^\s+- (name|family-names|given-names|alias):/m, 'at least one author entry');
  assert.equal(c.value('repository-code'), json('data/project.json').repository);
});

test('the licence is the same everywhere it is named', () => {
  assert.match(text('LICENSE'), /All rights reserved/); assert.equal(pkg.license, 'UNLICENSED');
  const crate = json('ro-crate-metadata.json'), root = crate['@graph'].find(e => e['@id'] === './');
  assert.equal(root.license['@id'], 'LICENSE');
});

test('no AI tool is an author or a contributor; AI assistance is a list of its own', () => {
  assert.ok(!AI_NAME.test(citation().authors), 'an AI tool appears among the authors of CITATION.cff');
  for (const p of contributions.people) assert.ok(!AI_NAME.test(`${p.name || ''} ${p.handle || ''}`), `${p.id} looks like an AI tool`);
  assert.ok(contributions.aiAssistance.length > 0);
  for (const a of contributions.aiAssistance) assert.equal(a.roles, undefined, `${a.id}: AI assistance carries no contributor role`);
  assert.ok(!AI_NAME.test(JSON.stringify(json('open-science/zenodo.draft.json').creators)), 'an AI tool appears among the draft creators');
});

test('human contributions use only roles of the taxonomy and are not shown as confirmed unless they are', () => {
  assert.equal(contributions.creditRoles.length, 14);
  for (const p of contributions.people) {
    assert.equal(typeof p.confirmedByContributor, 'boolean');
    for (const r of p.roles) { assert.ok(contributions.creditRoles.includes(r.role), `${p.id}: '${r.role}' is not a role of the taxonomy`); assert.ok(r.what && r.basis, `${p.id} ${r.role}: says neither what nor on what basis`); }
    if (p.orcid) assert.match(p.orcid, /^https:\/\/orcid\.org\/\d{4}-\d{4}-\d{4}-\d{3}[\dX]$/);
  }
});

/** Check digit of an ORCID iD (ISO 7064 MOD 11-2), computed here: no request leaves the machine. */
function orcidCheckDigit(first15) {
  let total = 0; for (const d of first15) total = (total + Number(d)) * 2;
  const result = (12 - total % 11) % 11; return result === 10 ? 'X' : String(result);
}

test('an ORCID iD has a correct check digit and is the same in every place that names it', () => {
  assert.equal(orcidCheckDigit('000000021825009'), '7', 'the example iD of the ORCID documentation, 0000-0002-1825-0097');
  const ids = contributions.people.map(p => p.orcid).filter(Boolean);
  for (const id of ids) { const digits = id.slice(-19).replaceAll('-', ''); assert.equal(orcidCheckDigit(digits.slice(0, 15)), digits[15], `${id}: check digit`); }
  const inCitation = [...citation().authors.matchAll(/orcid:\s*["']?(https:\/\/orcid\.org\/[\dX-]+)/g)].map(m => m[1]);
  assert.deepEqual(inCitation.sort(), [...ids].sort(), 'CITATION.cff and data/contributions.json name the same iDs');
  const crate = json('ro-crate-metadata.json'), root = crate['@graph'].find(e => e['@id'] === './');
  assert.deepEqual((root.author || []).map(a => a['@id']).sort(), [...ids].sort(), 'the research object names the same iDs (run npm run docs)');
  for (const a of root.author || []) assert.equal(crate['@graph'].find(e => e['@id'] === a['@id'])?.['@type'], 'Person');
  const draft = json('open-science/zenodo.draft.json').creators.map(c => c.orcid).filter(o => /^\d{4}-/.test(o));
  assert.deepEqual(draft.map(o => 'https://orcid.org/' + o).sort(), [...ids].sort(), 'the archive draft names the same iDs');
  // a name appears only where the person stated one
  for (const p of contributions.people) if (p.name === null) assert.ok(!/(family|given)-names:/.test(citation().authors), 'CITATION.cff carries a name that the contribution record does not');
});

test('every piece of AI assistance names model, tasks, inputs, outputs and the human decision about it', () => {
  for (const a of contributions.aiAssistance) {
    for (const field of ['id', 'date', 'tool', 'model', 'versionNote', 'mode', 'humanDecision']) assert.ok(a[field], `${a.id} lacks ${field}`);
    for (const field of ['tasks', 'inputs', 'outputs']) assert.ok(Array.isArray(a[field]) && a[field].length > 0, `${a.id} lacks ${field}`);
    assert.ok(a.modelId || /not logged|not recorded/.test(a.versionNote), `${a.id}: without a model identifier the record must say that the version was not logged`);
  }
  for (const c of contributions.classification) { assert.ok(['human conception', 'AI proposal within the owner\'s frame', 'implementation with AI assistance'].includes(c.kind) || /empirical validation|literature/.test(c.kind), `unknown kind: ${c.kind}`); assert.ok(c.validated, 'each part says whether a person validated it'); }
  assert.match(text('README.md'), /AI assistance/i, 'the README discloses the use of AI assistance');
});

test('ro-crate-metadata.json has the descriptor and the root dataset that RO-Crate 1.3 asks for', () => {
  const crate = json('ro-crate-metadata.json'), graph = crate['@graph'], byId = new Map(graph.map(e => [e['@id'], e]));
  assert.equal(crate['@context'], 'https://w3id.org/ro/crate/1.3/context');
  const descriptor = byId.get('ro-crate-metadata.json');
  assert.equal(descriptor['@type'], 'CreativeWork'); assert.deepEqual(descriptor.about, {'@id': './'}); assert.match(descriptor.conformsTo['@id'], /^https:\/\/w3id\.org\/ro\/crate\//);
  const root = byId.get('./');
  assert.equal(root['@type'], 'Dataset'); assert.match(root.datePublished, /^\d{4}-\d{2}-\d{2}/);
  for (const field of ['name', 'description', 'license']) assert.ok(root[field], `root dataset lacks ${field}`);
  assert.equal(new Set(graph.map(e => e['@id'])).size, graph.length, 'every entity once');
  for (const part of root.hasPart) { assert.ok(byId.has(part['@id']), `${part['@id']} is listed but not described`); assert.ok(existsSync(join(ROOT, part['@id'])), `${part['@id']} is described but does not exist`); }
  for (const run of json('data/derived/state.json').runFiles) assert.ok(byId.has(`experiments/data/${run.replace('.json', '')}/raw.json`), `the raw data of ${run} is not in the crate (run npm run docs)`);
});

test('nothing claims an identifier, a deposit or a registration that does not exist', () => {
  const c = text('CITATION.cff');
  assert.ok(!/^(doi|identifiers|date-released):/m.test(c), 'CITATION.cff names a DOI or a release date, but there is no release');
  assert.ok(!existsSync(join(ROOT, '.zenodo.json')), 'an active .zenodo.json would be read by Zenodo; the draft must keep its other name');
  assert.ok(!existsSync(join(ROOT, '.github', 'workflows')), 'a workflow folder exists although the access token may not push workflows');
  assert.match(text('open-science/README.md'), /Nothing in this folder has been registered, deposited or published/);
  assert.ok(!/zenodo\.org\/(records?|badge)\/\d|doi\.org\/10\.5281\/zenodo\.\d+/.test(text('README.md') + c), 'a Zenodo record of this project is named, but none exists');
});
