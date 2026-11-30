'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const path = require('path');
const fs = require('node:fs');
const vm = require('node:vm');

function loadDownload() {
  const src = fs.readFileSync(
    path.join(__dirname, '../docs/assets/download.js'),
    'utf8'
  );
  const sandbox = {
    module: { exports: {} },
    exports: {},
    window: undefined,
    document: undefined,
    navigator: { userAgent: '', platform: '', maxTouchPoints: 0 },
    fetch: undefined,
    console
  };
  sandbox.module.exports = sandbox.exports;
  // Support both browser IIFE and node export pattern in the file
  vm.runInNewContext(
    src + '\n;if (typeof SwainDownload !== "undefined") module.exports = SwainDownload;',
    sandbox,
    { filename: 'download.js' }
  );
  return sandbox.module.exports;
}

describe('detectOS', () => {
  it('detects mac', () => {
    const { detectOS } = loadDownload();
    assert.equal(detectOS('Mozilla/5.0 Macintosh', 'MacIntel', 0), 'mac');
  });
  it('detects windows', () => {
    const { detectOS } = loadDownload();
    assert.equal(detectOS('Mozilla/5.0 Windows NT 10.0', 'Win32', 0), 'win');
  });
  it('detects linux', () => {
    const { detectOS } = loadDownload();
    assert.equal(detectOS('Mozilla/5.0 X11; Linux x86_64', 'Linux x86_64', 0), 'linux');
  });
  it('detects phone ios', () => {
    const { detectOS } = loadDownload();
    assert.equal(detectOS('iPhone', 'iPhone', 5), 'phone');
  });
});

describe('pickAsset', () => {
  const assets = [
    { name: 'The-Swain-Office-0.5.2-arm64.dmg', browser_download_url: 'https://example/mac.dmg' },
    { name: 'The-Swain-Office-Setup-0.5.2.exe', browser_download_url: 'https://example/win.exe' },
    { name: 'The-Swain-Office-0.5.2.AppImage', browser_download_url: 'https://example/linux.AppImage' }
  ];
  it('picks dmg for mac', () => {
    const { pickAsset } = loadDownload();
    assert.equal(pickAsset(assets, 'mac'), 'https://example/mac.dmg');
  });
  it('picks exe for win', () => {
    const { pickAsset } = loadDownload();
    assert.equal(pickAsset(assets, 'win'), 'https://example/win.exe');
  });
  it('picks AppImage for linux', () => {
    const { pickAsset } = loadDownload();
    assert.equal(pickAsset(assets, 'linux'), 'https://example/linux.AppImage');
  });
  it('returns null when missing', () => {
    const { pickAsset } = loadDownload();
    assert.equal(pickAsset([], 'mac'), null);
  });
});