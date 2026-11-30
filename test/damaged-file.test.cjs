'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const loadTs = require('./load-ts.cjs');

test('shapeProblem catches bad tasks/registry shapes', () => {
  const { shapeProblem } = loadTs('src/main/damagedFile.ts');
  assert.equal(shapeProblem(null, 'object'), 'the file does not hold an object');
  assert.match(shapeProblem({ tasks: {} }, 'tasks') || '', /tasks/);
  assert.equal(shapeProblem({ agents: {} }, 'registry'), null);
});

test('damagedCopyPath never overwrites', () => {
  const { damagedCopyPath } = loadTs('src/main/damagedFile.ts');
  const now = new Date('2026-11-30T14:05:00');
  const exists = (p) => p.endsWith('.damaged-2026-11-30-1405');
  const p = damagedCopyPath('/tmp/tasks.json', now, exists);
  assert.match(p, /1405/);
  assert.ok(!p.endsWith('.damaged-2026-11-30-1405') || !exists(p));
});