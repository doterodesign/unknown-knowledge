// Every folder's README index matches the folder, and every entry describes itself.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { END, START, loadConfig, plan } from '../scripts/folder-index.js';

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
