'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const loadTs = require('./load-ts.cjs');

const {
  officeLookPatch,
  parseOfficeLook,
  resolveOfficeLook
} = loadTs('src/shared/officeLook.ts');

describe('officeLook', () => {
  it('parses known looks only', () => {
    assert.equal(parseOfficeLook('classic'), 'classic');
    assert.equal(parseOfficeLook('desk'), 'desk');
    assert.equal(parseOfficeLook('halloween'), 'halloween');
    assert.equal(parseOfficeLook('nope'), null);
    assert.equal(parseOfficeLook(undefined), null);
  });

  it('resolves officeLook over seasonalTheme', () => {
    assert.equal(resolveOfficeLook({ officeLook: 'desk', seasonalTheme: 'halloween' }), 'desk');
    assert.equal(resolveOfficeLook({ seasonalTheme: 'halloween' }), 'halloween');
    assert.equal(resolveOfficeLook({}), 'classic');
  });

  it('patches seasonalTheme with the look', () => {
    assert.deepEqual(officeLookPatch('halloween'), {
      officeLook: 'halloween',
      seasonalTheme: 'halloween'
    });
    assert.deepEqual(officeLookPatch('classic'), {
      officeLook: 'classic',
      seasonalTheme: 'none'
    });
  });
});
