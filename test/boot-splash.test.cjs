'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const loadTs = require('./load-ts.cjs');

function fakeDoc() {
  const splash = {
    id: 'cth-splash', style: {}, parentNode: null,
    remove() { if (this.parentNode) this.parentNode = null; },
    ownerDocument: null,
  };
  const body = { children: [], appendChild(el) { this.children.push(el); el.parentNode = this; } };
  const doc = {
    body,
    getElementById(id) { return id === 'cth-splash' ? splash : null; },
    _splash: splash,
    defaultView: {
      requestAnimationFrame(fn) { setTimeout(fn, 0); },
      matchMedia() { return { matches: true }; },
    },
  };
  splash.ownerDocument = doc;
  return doc;
}

test('holdBootSplash lifts splash and ceiling releases it', async () => {
  const mod = loadTs('src/renderer/src/components/bootSplash.ts');
  if (mod.__resetBootSplashForTests) mod.__resetBootSplashForTests();
  const doc = fakeDoc();
  mod.holdBootSplash(doc, 30);
  assert.equal(doc.body.children[0], doc._splash);
  await new Promise((r) => setTimeout(r, 50));
  assert.ok(
    mod.isBootSplashReleased?.()
    || doc._splash.style.opacity === '0'
    || !doc.body.children.includes(doc._splash)
  );
});