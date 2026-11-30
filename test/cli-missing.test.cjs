'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const loadTs = require('./load-ts.cjs');

test('installerTail strips ANSI and keeps last lines', () => {
  const { installerTail } = loadTs('src/shared/cliMissing.ts');
  const esc = String.fromCharCode(27);
  const raw = `${esc}[31merr${esc}[0m\n\nok\nbye\n`;
  assert.equal(installerTail(raw, 2), 'ok\nbye');
});

test('describeMissingCli matches ladder command for npm', () => {
  const { describeMissingCli } = loadTs('src/main/cliInstall.ts');
  const s = describeMissingCli('claude', 'claude', true);
  assert.equal(s.rung, 'npm');
  assert.ok(s.command?.includes('npm'));
  assert.equal(s.label, 'Claude Code');
});

test('cliMissingAction: manual → check; failed → retry; else install', () => {
  const { cliMissingAction } = loadTs('src/shared/cliMissing.ts');
  const base = {
    provider: 'claude', label: 'Claude Code', bin: 'claude',
    command: 'npm i -g x', manualCommand: null, nodeMissing: false
  };
  assert.equal(cliMissingAction({ ...base, rung: 'manual', command: null }), 'check');
  assert.equal(cliMissingAction({ ...base, rung: 'npm', failed: { exitCode: 1, tail: 'x' } }), 'retry');
  assert.equal(cliMissingAction({ ...base, rung: 'npm' }), 'install');
});