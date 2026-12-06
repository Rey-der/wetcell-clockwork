// The repository is public. These checks catch the mechanical kinds of leak and dependency before a commit:
// personal paths, e-mail addresses, key-like strings, runtime dependencies, imports that leave the repository.
// They cannot recognise confidential content as such (website texts, private pictures): that stays a manual
// look at every commit.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {readFileSync, existsSync} from 'node:fs';
import {dirname, join, resolve, relative, sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const TEXT = /\.(js|mjs|json|md|css|html|yml|yaml|cff|bib|txt|svg|gitignore|gitattributes)$|^(LICENSE|\.gitignore|\.gitattributes)$/;

function trackedFiles() {
  try {
    const out = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], {cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore']});
    return out.split('\n').filter(Boolean).filter(f => existsSync(join(ROOT, f)));
  } catch { return null; }
}
const files = trackedFiles();

const PATTERNS = [
  ['a personal Windows path', /[A-Za-z]:[\\/]+Users[\\/]+[^\\/\s"'<>|]+/],
  ['a personal macOS or Linux path', /(?:^|[\s"'(=])\/(?:Users|home)\/[A-Za-z0-9._-]+\//],
  ['a GitHub access token', /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}|\bgithub_pat_[A-Za-z0-9_]{30,}/],
  ['an API key', /\bsk-[A-Za-z0-9_-]{24,}|\bAKIA[0-9A-Z]{16}\b|\bAIza[0-9A-Za-z_-]{30,}/],
  ['a private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['a password or secret assignment', /\b(?:password|passwd|secret|api[_-]?key|token)\s*[:=]\s*["'][^"'\s]{8,}["']/i],
];
const MAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
const MAIL_ALLOWED = [/@users\.noreply\.github\.com$/, /^noreply@anthropic\.com$/, /@example\.(com|org)$/];
const NOT_MAIL = /^(?:npm|pkg|git)@|@(?:playwright|types)\b|\.(?:png|jpg|svg|js|css)$/;   // package specifiers and file names such as logo@2x.png

test('git lists the files to check', {skip: files === null && 'git is not available'}, () => {
  assert.ok(files.length > 20);
});

test('no tracked text file holds a personal path, a key-like string or a secret', {skip: files === null && 'git is not available'}, () => {
  const hits = [];
  for (const f of files.filter(f => TEXT.test(f) || TEXT.test(f.split('/').pop()))) {
    const lines = readFileSync(join(ROOT, f), 'utf8').split('\n');
    lines.forEach((line, i) => { for (const [what, pattern] of PATTERNS) if (pattern.test(line)) hits.push(`${f}:${i + 1}: ${what}`); });
  }
  assert.deepEqual(hits, []);
});

test('no tracked text file holds an e-mail address, except the no-reply addresses of commit trailers', {skip: files === null && 'git is not available'}, () => {
  const hits = [];
  for (const f of files.filter(f => TEXT.test(f) || TEXT.test(f.split('/').pop()))) {
    if (f === 'package-lock.json') continue;   // registry metadata of third parties
    const lines = readFileSync(join(ROOT, f), 'utf8').split('\n');
    lines.forEach((line, i) => { for (const m of line.match(MAIL) || []) if (!NOT_MAIL.test(m) && !MAIL_ALLOWED.some(a => a.test(m))) hits.push(`${f}:${i + 1}`); });
  }
  assert.deepEqual(hits, [], 'e-mail addresses found (addresses themselves are not printed)');
});

test('no picture or binary file is tracked that nobody reviewed by name', {skip: files === null && 'git is not available'}, () => {
  const allowed = new Set(['favicon.svg']);
  const binaries = files.filter(f => /\.(png|jpe?g|gif|webp|avif|pdf|zip|psd|mp4|mov|heic)$/i.test(f) && !allowed.has(f));
  assert.deepEqual(binaries, [], 'pictures and documents can carry private material; add each one deliberately to the allowed list');
});

test('there is no runtime dependency, and development needs only the browser test runner', () => {
  const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(pkg.dependencies || {}), []);
  assert.deepEqual(Object.keys(pkg.devDependencies || {}), ['@playwright/test']);
});

test('every import is a Node built-in, the browser test runner, or a file inside the repository', {skip: files === null && 'git is not available'}, () => {
  const problems = [];
  for (const f of files.filter(f => /\.(js|mjs)$/.test(f))) {
    const source = readFileSync(join(ROOT, f), 'utf8');
    const specifiers = [...source.matchAll(/(?:^|[\s;])(?:import|export)\s[^'"`;]*?from\s*['"]([^'"]+)['"]|(?:^|[\s;(])import\s*\(?\s*['"]([^'"]+)['"]/gm)].map(m => m[1] || m[2]);
    for (const spec of specifiers) {
      if (spec.startsWith('node:') || spec === '@playwright/test') continue;
      if (!spec.startsWith('.')) { problems.push(`${f}: imports '${spec}'`); continue; }
      const target = resolve(dirname(join(ROOT, f)), spec), inside = relative(ROOT, target);
      if (inside.startsWith('..') || inside.split(sep).includes('node_modules')) problems.push(`${f}: '${spec}' leaves the repository`);
      else if (!existsSync(target)) problems.push(`${f}: '${spec}' does not exist`);
    }
    // runtime code (engine, cockpit, demo) must not reach for Node or the test runner
    if (/^(src|cockpit|demo)\//.test(f) && specifiers.some(s => !s.startsWith('.'))) problems.push(`${f}: browser code imports a package or a Node module`);
  }
  assert.deepEqual(problems, []);
});

test('pages load nothing from another origin', {skip: files === null && 'git is not available'}, () => {
  const problems = [];
  for (const f of files.filter(f => /\.(html|css)$/.test(f))) {
    const source = readFileSync(join(ROOT, f), 'utf8');
    for (const m of source.matchAll(/(?:src|href)\s*=\s*["'](https?:)?\/\/[^"']+["']|url\(\s*["']?(?:https?:)?\/\/|@import\s+["'](?:https?:)?\/\//g))
      if (!/<a\s[^>]*$/.test(source.slice(Math.max(0, m.index - 200), m.index))) problems.push(`${f}: ${m[0].slice(0, 60)}`);
  }
  assert.deepEqual(problems, []);
});
