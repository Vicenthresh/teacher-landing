import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { root } from './dist.mjs';

const realDist = resolve(root, 'dist');

function copy(t, mutate) {
  const dir = mkdtempSync(join(tmpdir(), 'tl-gates-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const dist = join(dir, 'dist');
  cpSync(realDist, dist, { recursive: true });
  mutate?.(dist);
  return { dist, out: join(dir, 'weight.json') };
}

function run(script, { dist, out }) {
  const r = spawnSync(process.execPath, [resolve(root, 'scripts', script)], {
    env: { ...process.env, DIST_DIR: dist, WEIGHT_OUT: out },
    encoding: 'utf8',
  });
  return { code: r.status, text: r.stdout + r.stderr };
}

const edit = (file, fn) => writeFileSync(file, fn(readFileSync(file, 'utf8')));

test('weight passes on the real build', (t) => {
  const r = run('weight.mjs', copy(t));
  assert.equal(r.code, 0, r.text);
  assert.doesNotMatch(r.text, /NaN/);
});

test('weight fails and names a missing asset', (t) => {
  let gone;
  const r = run('weight.mjs', copy(t, (dist) => {
    const js = readdirSync(join(dist, '_astro')).filter((f) => f.endsWith('.js'));
    assert.ok(js.length, 'build has no _astro/*.js');
    gone = js[0];
    for (const f of js) rmSync(join(dist, '_astro', f));
  }));
  assert.equal(r.code, 1, r.text);
  assert.match(r.text, new RegExp(`missing.*${gone.replace(/\./g, '\\.')}`));
  assert.doesNotMatch(r.text, /NaN/);
});

test('weight follows asset URLs with a query or hash', (t) => {
  const ctx = copy(t, (dist) => edit(join(dist, 'index.html'), (html) =>
    html.replace(/(<link[^>]+rel="stylesheet"[^>]+href="[^"?#]+)"/, '$1?v=1#x"')));
  const r = run('weight.mjs', ctx);
  assert.equal(r.code, 0, r.text);
  const home = JSON.parse(readFileSync(ctx.out, 'utf8')).rows.find((row) => row.item === '/ · CSS');
  assert.notEqual(home.gzip, '0.0 KB');
});

test('desk check passes on the real build', (t) => {
  const r = run('desk-check.mjs', copy(t));
  assert.equal(r.code, 0, r.text);
});

test('desk check catches an unguarded animation in an inline <style>', (t) => {
  const r = run('desk-check.mjs', copy(t, (dist) => edit(join(dist, 'index.html'), (html) =>
    html.replace('</head>', '<style>.desk-icon{animation:spin 1s infinite}</style></head>'))));
  assert.equal(r.code, 1, r.text);
  assert.match(r.text, /animation: spin 1s infinite/);
});

test('desk check catches an animation in a style attribute', (t) => {
  const r = run('desk-check.mjs', copy(t, (dist) => edit(join(dist, 'index.html'), (html) =>
    html.replace('<body', '<body style="transition: opacity 1s"'))));
  assert.equal(r.code, 1, r.text);
  assert.match(r.text, /transition: opacity 1s/);
});

test('desk check fails on a missing stylesheet', (t) => {
  const r = run('desk-check.mjs', copy(t, (dist) => {
    for (const f of readdirSync(join(dist, '_astro')).filter((f) => f.endsWith('.css'))) rmSync(join(dist, '_astro', f));
  }));
  assert.equal(r.code, 1, r.text);
  assert.match(r.text, /missing/);
});
