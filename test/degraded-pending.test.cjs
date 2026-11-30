'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const loadTs = require('./load-ts.cjs');

test('PendingNotices dedupes, caps, and take clears', () => {
  const { PendingNotices, MAX_PENDING } = loadTs('src/main/degradedPending.ts');
  const p = new PendingNotices();
  const n = { agentId: 'a', name: 'A', reason: 'proxy-bind', message: 'm' };
  p.add(n); p.add(n);
  assert.equal(p.take().length, 1);
  assert.equal(p.take().length, 0);
  for (let i = 0; i < MAX_PENDING + 5; i++) {
    p.add({ agentId: 'x'+i, name: 'X', reason: 'r', message: 'm'+i });
  }
  assert.equal(p.take().length, MAX_PENDING);
});