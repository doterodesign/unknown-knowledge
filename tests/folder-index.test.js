// Every folder's README index matches the folder, and every entry describes itself.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { scratchRepository } from './helpers/canonical.js';
import { END, START, destination, loadConfig, plan } from '../scripts/folder-index.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const config = loadConfig(root);
const { outputs, problems } = plan(root, config);

test('every listed file and folder has a description', () => {
  assert.deepEqual(problems, []);
});

test('every folder index is current (run node scripts/folder-index.js)', () => {
  assert.ok(outputs.length > 10, 'the plan covers the repository');
  assert.deepEqual(outputs.filter(({ existing, next }) => existing !== next).map(({ path }) => path), []);
  for (const { next } of outputs) assert.ok(next.includes(START) && next.includes(END));
});

test('configuration names only paths that exist', () => {
  const stale = [...Object.keys(config.unindexed).map((key) => key.replace(/\/\*$/, '')),
    ...Object.keys(config.titles), ...Object.keys(config.descriptions)].filter((path) => !existsSync(join(root, path)));
  assert.deepEqual(stale, []);
});

const EMPTY = { unindexed: {}, titles: {}, descriptions: {} };

test('a README with unpaired or repeated markers is reported and left unchanged', (t) => {
  const block = `${START}\nold\n${END}`;
  for (const readme of [
    `# Top\n\n${START}\nold rows\n\n## Manual notes\n\nkeep me\n`,
    `# Top\n\n${END}\n\n${START}\n`,
    `# Top\n\n${block}\n\n## Manual notes\n\n${block}\n`,
  ]) {
    const result = plan(scratchRepository(t, { 'README.md': readme, 'a.md': '# A file\n' }), EMPTY);
    assert.equal(result.outputs[0].next, readme);
    assert.match(result.problems.join('\n'), /README\.md: index markers/);
  }
});

test('link destinations encode characters that would end or split the link', (t) => {
  assert.equal(destination('notes#draft (1).md'), 'notes%23draft%20%281%29.md');
  assert.equal(destination('a b/c?d'), 'a%20b/c%3Fd');
  const dir = scratchRepository(t, { 'README.md': '# Top\n', 'notes#draft.md': '# Notes\n', 'draft notes/README.md': '# Drafts\n' });
  const { next } = plan(dir, EMPTY).outputs.find(({ path }) => path === 'README.md');
  assert.ok(next.includes('[`draft notes/`](draft%20notes/README.md)'));
  assert.ok(next.includes('[`notes#draft.md`](notes%23draft.md)'));
});
