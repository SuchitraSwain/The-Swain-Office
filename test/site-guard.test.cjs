'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const docs = path.join(__dirname, '../docs');
const FORBIDDEN = [
  'munderdiffl.in',
  'harnessmd.com',
  'Munder Difflin',
  'Munder%20Difflin',
  'AW-18388216863',
  '$39',
  '$138',
  'Sign in</a>',
  'work tokens'
];

function read(rel) {
  return fs.readFileSync(path.join(docs, rel), 'utf8');
}

describe('site chrome', () => {
  it('ships site-chrome.css with dark paper token', () => {
    const css = read('assets/site-chrome.css');
    assert.match(css, /--paper:\s*#2A2723/i);
    assert.match(css, /--accent:\s*#E0C06A/i);
  });
});

describe('required marketing pages', () => {
  for (const p of ['pricing.html', 'contact.html', 'pro/index.html']) {
    it(`requires ${p}`, () => {
      assert.equal(fs.existsSync(path.join(docs, p)), true);
    });
  }
});

describe('forbidden brand/pricing strings', () => {
  const pages = [
    'index.html',
    'pricing.html',
    'contact.html',
    'pro/index.html'
  ];
  for (const p of pages) {
    it(`${p} has no forbidden strings (when present)`, () => {
      const full = path.join(docs, p);
      if (!fs.existsSync(full)) return; // later tasks create these
      const html = fs.readFileSync(full, 'utf8');
      for (const bad of FORBIDDEN) {
        assert.equal(html.includes(bad), false, `${p} contains ${bad}`);
      }
    });
  }
});

describe('landing content anchors (product section map)', () => {
  it('index.html exposes the product section anchors', () => {
    const html = read('index.html');
    for (const id of ['top', 'team', 'engines', 'themes', 'stapler', 'always', 'teams', 'film', 'faq']) {
      assert.match(html, new RegExp(`id="${id}"`));
    }
    assert.match(html, /id="stagewrap"|id="heroMap"|id="app"/);
    assert.match(html, /Coolest app/);
    assert.match(html, /assets\/office\.js/);
  });
});