# Munder Parity Dark Site (Pass 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add Munder’s missing marketing-site pages and OS-aware download UX to The Swain Office while keeping the dark After Hours chapter landing.

**Architecture:** Keep `docs/index.html` as the chapter story. Add self-contained dark pages (`pricing.html`, `contact.html`, `pro/index.html`) that reuse shared tokens via `docs/assets/site-chrome.css`. Put OS/release resolution in `docs/assets/download.js` and wire it from the landing CTAs. Update the Eleventy sitemap source so new URLs survive blog rebuilds. No Electron/app changes in this pass.

**Tech Stack:** Static HTML/CSS/JS under `docs/`, Node `node --test` for pure JS + site guards, GitHub Releases API for asset URLs, Vercel static hosting of `docs/`.

## Global Constraints

- Dark After Hours tokens only (`--paper` `#2A2723`, `--accent` `#E0C06A`); no cream/light Munder theme.
- Brand strings: The Swain Office / SuchitraSwain only — never `The Swain Office`, `the-swain-office.vercel.app`, `github.com/SuchitraSwain/The-Swain-Office`, or their Ads IDs.
- Pricing: free-first tiers only (Free / The Desk / Voice at `$0`); no `$39` / `$138` / Teams seat Stripe copy.
- Download fallback: `https://github.com/SuchitraSwain/The-Swain-Office/releases` (never the-swain-office download).
- Contact primary: GitHub Issues `https://github.com/SuchitraSwain/The-Swain-Office/issues` (no invented email).
- Skip `refund.html` (no paid checkout).
- Do not rewrite the chapter-story structure of `docs/index.html` into Munder’s cream landing.
- Spec: `docs/superpowers/specs/2026-11-25-munder-parity-dark-site-design.md`

---

## File map

| File | Responsibility |
|---|---|
| `docs/assets/site-chrome.css` | Shared dark tokens, nav, footer, buttons for subpages |
| `docs/assets/download.js` | `detectOS`, release fetch, asset pick, CTA wiring |
| `docs/pricing.html` | Full free-first pricing page |
| `docs/contact.html` | Contact via GitHub Issues |
| `docs/pro/index.html` | Feature deep-dive; free today |
| `docs/index.html` | OS download split CTA, nav/footer links, FAQ/schema consistency, optional short beats |
| `blog/src/sitemap.njk` | Persist new marketing URLs across blog builds |
| `docs/sitemap.xml` | Immediate crawl list (also regenerated from njk) |
| `test/site-download.test.cjs` | Unit tests for OS + asset picker |
| `test/site-guard.test.cjs` | Forbidden-string / required-file guards |

---

### Task 1: Shared download helper + unit tests

**Files:**
- Create: `docs/assets/download.js`
- Create: `test/site-download.test.cjs`

**Interfaces:**
- Consumes: none
- Produces:
  - `detectOS(ua: string, platform: string, maxTouchPoints: number) → 'mac' | 'win' | 'linux' | 'phone'`
  - `pickAsset(assets: Array<{name:string, browser_download_url:string}>, os: string) → string | null`
  - `FALLBACK_RELEASES = 'https://github.com/SuchitraSwain/The-Swain-Office/releases'`
  - `wireDownload(root?: Document | Element) → void` (enhances `[data-dl-split]` nodes)

- [ ] **Step 1: Write the failing test**

Create `test/site-download.test.cjs`:

```js
'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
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
```

- [ ] **Step 2: Run test to verify it fails**

Run: `node --test test/site-download.test.cjs`  
Expected: FAIL (cannot read `docs/assets/download.js` or `SwainDownload` undefined)

- [ ] **Step 3: Write minimal implementation**

Create `docs/assets/download.js`:

```js
/* Shared OS-aware GitHub Releases download for The Swain Office site pages. */
(function (root) {
  'use strict';
  var FALLBACK_RELEASES = 'https://github.com/SuchitraSwain/The-Swain-Office/releases';
  var API = 'https://api.github.com/repos/SuchitraSwain/The-Swain-Office/releases/latest';
  var LABELS = {
    mac: 'Download for Mac',
    win: 'Download for Windows',
    linux: 'Download for Linux',
    phone: 'Download on GitHub'
  };

  function detectOS(ua, platform, maxTouchPoints) {
    ua = ua || '';
    platform = platform || '';
    var isIOS =
      /iPhone|iPad|iPod/.test(ua) ||
      (platform === 'MacIntel' && (maxTouchPoints || 0) > 1);
    if (isIOS || /Android/.test(ua)) return 'phone';
    if (/Win/.test(platform) || /Windows/.test(ua)) return 'win';
    if (/Linux|X11|CrOS/.test(ua) || /Linux/.test(platform)) return 'linux';
    return 'mac';
  }

  function pickAsset(assets, os) {
    if (!assets || !assets.length) return null;
    var re =
      os === 'mac'
        ? /\.dmg$/i
        : os === 'win'
          ? /\.exe$/i
          : os === 'linux'
            ? /\.(AppImage|deb|rpm)$/i
            : null;
    if (!re) return null;
    for (var i = 0; i < assets.length; i++) {
      if (re.test(assets[i].name || '')) return assets[i].browser_download_url;
    }
    return null;
  }

  function nav() {
    if (typeof navigator === 'undefined') {
      return { userAgent: '', platform: '', maxTouchPoints: 0 };
    }
    return navigator;
  }

  function wireDownload(root) {
    root = root || (typeof document !== 'undefined' ? document : null);
    if (!root || !root.querySelectorAll) return;
    var n = nav();
    var os = detectOS(n.userAgent, n.platform || '', n.maxTouchPoints || 0);
    var splits = root.querySelectorAll('[data-dl-split]');
    if (!splits.length) return;

    function apply(href, label) {
      splits.forEach(function (split) {
        var main = split.querySelector('[data-dl]');
        var labelEl = split.querySelector('[data-dl-label]');
        var more = split.querySelector('.dl-more');
        var menu = split.querySelector('.dl-menu');
        if (main) main.setAttribute('href', href);
        if (labelEl) labelEl.textContent = label;
        if (more) more.hidden = os === 'phone';
        if (menu && !menu.dataset.filled) {
          menu.innerHTML =
            '<a href="' + FALLBACK_RELEASES + '">All releases</a>' +
            '<a data-os="mac" href="' + FALLBACK_RELEASES + '">Mac (.dmg)</a>' +
            '<a data-os="win" href="' + FALLBACK_RELEASES + '">Windows (.exe)</a>' +
            '<a data-os="linux" href="' + FALLBACK_RELEASES + '">Linux</a>';
          menu.dataset.filled = '1';
          if (more && menu) {
            more.addEventListener('click', function () {
              var open = menu.hidden;
              menu.hidden = !open;
              more.setAttribute('aria-expanded', open ? 'true' : 'false');
            });
          }
        }
      });
    }

    apply(FALLBACK_RELEASES, LABELS[os] || LABELS.mac);

    if (typeof fetch !== 'function' || os === 'phone') return;
    fetch(API, { headers: { Accept: 'application/vnd.github+json' } })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !j.assets) return;
        var url = pickAsset(j.assets, os);
        if (url) apply(url, LABELS[os]);
        splits.forEach(function (split) {
          var menu = split.querySelector('.dl-menu');
          if (!menu) return;
          ['mac', 'win', 'linux'].forEach(function (k) {
            var a = menu.querySelector('[data-os="' + k + '"]');
            var u = pickAsset(j.assets, k);
            if (a && u) a.href = u;
          });
        });
      })
      .catch(function () {});
  }

  var api = {
    FALLBACK_RELEASES: FALLBACK_RELEASES,
    detectOS: detectOS,
    pickAsset: pickAsset,
    wireDownload: wireDownload
  };

  root.SwainDownload = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { wireDownload(document); });
    } else {
      wireDownload(document);
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `node --test test/site-download.test.cjs`  
Expected: PASS (all detectOS + pickAsset cases)

- [ ] **Step 5: Commit**

```bash
git add docs/assets/download.js test/site-download.test.cjs
git commit -m "$(cat <<'EOF'
Add OS-aware GitHub download helper for the marketing site.

EOF
)"
```

---

### Task 2: Shared dark chrome CSS

**Files:**
- Create: `docs/assets/site-chrome.css`
- Create: `test/site-guard.test.cjs` (start with chrome + forbidden-string checks; expand in later tasks)

**Interfaces:**
- Consumes: none
- Produces: CSS custom properties and classes `.nav`, `.btn`, `.wrap`, `.foot` matching landing dusk palette

- [ ] **Step 1: Write the failing guard test**

Create `test/site-guard.test.cjs`:

```js
'use strict';
const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const docs = path.join(__dirname, '../docs');
const FORBIDDEN = [
  'the-swain-office.vercel.app',
  'github.com/SuchitraSwain/The-Swain-Office',
  'The Swain Office',
  'AW-18388216863',
  '$39',
  '$138'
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
```

- [ ] **Step 2: Run test to verify chrome assertion fails**

Run: `node --test test/site-guard.test.cjs`  
Expected: FAIL on missing `docs/assets/site-chrome.css`

- [ ] **Step 3: Write `docs/assets/site-chrome.css`**

```css
:root {
  --paper: #2A2723;
  --paper-2: #322E2A;
  --card: #3A3530;
  --ink: #F3EEE6;
  --muted: #D2CBC0;
  --faint: #A89F92;
  --line: #4A453E;
  --line-strong: #5C564C;
  --accent: #E0C06A;
  --accent-hover: #E8CE86;
  --accent-ink: #1A1814;
  --accent-soft: rgba(224, 192, 106, 0.18);
  --radius: 14px;
  --radius-sm: 10px;
  --font: Inter, system-ui, -apple-system, sans-serif;
  --mono: "JetBrains Mono", ui-monospace, monospace;
  --gut: clamp(16px, 4vw, 32px);
}
* { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; }
body {
  margin: 0;
  font-family: var(--font);
  background: var(--paper);
  color: var(--ink);
  line-height: 1.6;
  font-size: 17px;
  -webkit-font-smoothing: antialiased;
  padding-top: 64px;
}
a { color: inherit; }
.wrap { width: min(1080px, 100% - 2 * var(--gut)); margin-inline: auto; }
.btn {
  display: inline-flex; align-items: center; gap: 9px;
  font-weight: 600; font-size: 1rem; text-decoration: none; cursor: pointer;
  border: 1px solid var(--line-strong); background: var(--card); color: var(--ink);
  padding: 12px 20px; border-radius: var(--radius-sm); white-space: nowrap;
}
.btn.primary { background: var(--accent); border-color: var(--accent); color: var(--accent-ink); }
.btn.primary:hover { background: var(--accent-hover); border-color: var(--accent-hover); }
.btn.sm { padding: 8px 14px; font-size: 0.92rem; }
.btn.lg { padding: 14px 22px; font-size: 1.05rem; }
nav {
  position: fixed; inset: 0 0 auto 0; z-index: 40;
  background: rgba(42, 39, 35, 0.92); backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--line);
}
.nav-in {
  width: min(1080px, 100% - 2 * var(--gut)); margin: 0 auto;
  height: 64px; display: flex; align-items: center; gap: 16px;
}
.brand { display: flex; align-items: center; gap: 10px; text-decoration: none; font-weight: 700; }
.brand img { width: 30px; height: 30px; border-radius: 8px; }
.nav-links { margin-left: auto; display: flex; align-items: center; gap: 8px; }
.nav-links .txt {
  text-decoration: none; color: var(--muted); padding: 8px 10px; border-radius: 8px; font-size: 0.95rem;
}
.nav-links .txt:hover { color: var(--ink); background: var(--paper-2); }
.page-hero { padding: 72px 0 40px; }
.page-hero h1 {
  font-size: clamp(2.2rem, 5vw, 3.4rem); line-height: 1.05;
  letter-spacing: -0.04em; margin: 0 0 14px;
}
.page-hero .lead { color: var(--muted); font-size: 1.15rem; max-width: 40rem; }
.tiers {
  display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin: 36px 0;
}
@media (max-width: 900px) { .tiers { grid-template-columns: 1fr; } }
.tier {
  background: var(--card); border: 1px solid var(--line-strong);
  border-radius: var(--radius); padding: 22px;
}
.tier.hot { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent-soft); }
.tier .tn { font-family: var(--mono); font-size: 0.72rem; letter-spacing: 0.12em; text-transform: uppercase; color: var(--faint); }
.tier .price { font-size: 2.4rem; font-weight: 800; margin: 10px 0 4px; letter-spacing: -0.03em; }
.tier .price-alt { color: var(--muted); margin-bottom: 14px; }
.tier ul { margin: 0 0 18px; padding-left: 1.1rem; color: var(--muted); }
.tier li { margin: 6px 0; }
footer {
  margin-top: 72px; border-top: 1px solid var(--line); padding: 28px 0 48px;
  color: var(--faint); font-size: 0.92rem;
}
.foot-row {
  width: min(1080px, 100% - 2 * var(--gut)); margin: 0 auto;
  display: flex; flex-wrap: wrap; gap: 12px 24px; justify-content: space-between; align-items: center;
}
.foot-links { display: flex; flex-wrap: wrap; gap: 12px 16px; }
.foot-links a { color: var(--muted); text-decoration: none; }
.foot-links a:hover { color: var(--ink); }
.contact-card {
  background: var(--card); border: 1px solid var(--line-strong);
  border-radius: var(--radius); padding: 28px; max-width: 40rem;
}
.pro-grid {
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin: 36px 0;
}
@media (max-width: 800px) { .pro-grid { grid-template-columns: 1fr; } }
.pro-card {
  background: var(--paper-2); border: 1px solid var(--line); border-radius: var(--radius-sm); padding: 20px;
}
.pro-card h3 { margin: 0 0 8px; font-size: 1.15rem; }
.pro-card p { margin: 0; color: var(--muted); }
```

- [ ] **Step 4: Run guard test**

Run: `node --test test/site-guard.test.cjs`  
Expected: PASS for chrome; missing pages skip forbidden checks

- [ ] **Step 5: Commit**

```bash
git add docs/assets/site-chrome.css test/site-guard.test.cjs
git commit -m "$(cat <<'EOF'
Add shared dark site chrome and marketing page guards.

EOF
)"
```

---

### Task 3: `docs/pricing.html`

**Files:**
- Create: `docs/pricing.html`
- Modify: `test/site-guard.test.cjs` (add required-file assertion for pricing)

**Interfaces:**
- Consumes: `docs/assets/site-chrome.css`, `docs/assets/download.js`, `docs/logo.png` (or `docs/logo.svg`)
- Produces: free-first pricing page at `/pricing.html`

- [ ] **Step 1: Extend guard for required pricing page**

In `test/site-guard.test.cjs`, add:

```js
describe('required marketing pages', () => {
  for (const p of ['pricing.html', 'contact.html', 'pro/index.html']) {
    it(`requires ${p}`, () => {
      assert.equal(fs.existsSync(path.join(docs, p)), true);
    });
  }
});
```

- [ ] **Step 2: Run to see pricing missing**

Run: `node --test test/site-guard.test.cjs`  
Expected: FAIL `requires pricing.html`

- [ ] **Step 3: Create `docs/pricing.html`**

Use dark chrome. Exact structure:

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pricing · The Swain Office</title>
<meta name="description" content="The Swain Office is free and open source. The Desk and Voice are included. You keep paying the CLIs you already use.">
<link rel="canonical" href="https://the-swain-office.vercel.app/pricing.html">
<link rel="icon" type="image/svg+xml" href="./logo.svg">
<link rel="stylesheet" href="./assets/site-chrome.css">
<script type="application/ld+json">{"@context":"https://schema.org","@type":"SoftwareApplication","name":"The Swain Office","offers":[{"@type":"Offer","name":"Free","price":"0","priceCurrency":"USD"}]}</script>
</head>
<body>
<nav><div class="nav-in">
  <a class="brand" href="./"><img src="./logo.png" alt="" width="30" height="30"><span>THE SWAIN OFFICE</span></a>
  <div class="nav-links">
    <a class="txt" href="./#stapler">Stapler</a>
    <a class="txt" href="./pricing.html">Pricing</a>
    <a class="txt" href="./pro/">Features</a>
    <a class="txt" href="./contact.html">Contact</a>
    <a class="txt" href="./blog/">Blog</a>
    <div class="dlsplit" data-dl-split style="display:inline-flex;gap:0">
      <a class="btn primary sm" data-dl href="https://github.com/SuchitraSwain/The-Swain-Office/releases"><span data-dl-label>Download</span></a>
      <button class="btn primary sm dl-more" type="button" aria-expanded="false" aria-controls="dlMenuPrice" hidden>▾</button>
      <div class="dl-menu" id="dlMenuPrice" hidden></div>
    </div>
  </div>
</div></nav>
<main class="wrap page-hero">
  <h1>One download.</h1>
  <p class="lead">Free and open source. The floor, the desk, and voice all ship in the same MIT download. You keep paying the CLIs you already use.</p>
  <div class="tiers">
    <section class="tier" aria-labelledby="tFree">
      <div class="tn" id="tFree">FREE</div>
      <div class="price">$0</div>
      <div class="price-alt">the office, on your machine</div>
      <ul>
        <li>The pixel floor, on your machine</li>
        <li>Unlimited local agents, twelve providers</li>
        <li>Free and open source, MIT licensed</li>
      </ul>
      <a class="btn" data-dl href="https://github.com/SuchitraSwain/The-Swain-Office/releases">Download free</a>
    </section>
    <section class="tier hot" aria-labelledby="tDesk">
      <div class="tn" id="tDesk">THE DESK</div>
      <div class="price">$0</div>
      <div class="price-alt">included</div>
      <ul>
        <li>Ask me above the composer</li>
        <li>A temp for one job, then it closes</li>
        <li>Command Center, skills, and the editor</li>
        <li>File, New Floor for a second project</li>
      </ul>
      <a class="btn primary" data-dl href="https://github.com/SuchitraSwain/The-Swain-Office/releases">Download free</a>
    </section>
    <section class="tier" aria-labelledby="tVoice">
      <div class="tn" id="tVoice">VOICE</div>
      <div class="price">$0</div>
      <div class="price-alt">your own keys</div>
      <ul>
        <li>Free Flow into the message box</li>
        <li>Talk with the orchestrator</li>
        <li>Groq for dictation, OpenAI for Talk</li>
      </ul>
      <a class="btn primary" href="./#stapler">See voice</a>
    </section>
  </div>
  <p class="lead">Stapler and desk features are part of the free download today. Coming later: hosted sandboxes so a job can keep running after the lid closes.</p>
</main>
<footer><div class="foot-row">
  <span>© 2026 The Swain Office. Free and open source.</span>
  <div class="foot-links">
    <a href="./">Home</a>
    <a href="./pricing.html">Pricing</a>
    <a href="./pro/">Features</a>
    <a href="./contact.html">Contact</a>
    <a href="./terms.html">Terms</a>
    <a href="./privacy.html">Privacy</a>
    <a href="https://github.com/SuchitraSwain/The-Swain-Office">GitHub</a>
  </div>
</div></footer>
<script src="./assets/download.js"></script>
</body>
</html>
```

- [ ] **Step 4: Run guards**

Run: `node --test test/site-guard.test.cjs`  
Expected: `pricing.html` required + forbidden checks PASS; contact/pro still fail required until next tasks

- [ ] **Step 5: Commit**

```bash
git add docs/pricing.html test/site-guard.test.cjs
git commit -m "$(cat <<'EOF'
Add dark free-first pricing page for the marketing site.

EOF
)"
```

---

### Task 4: `docs/contact.html`

**Files:**
- Create: `docs/contact.html`

**Interfaces:**
- Consumes: `site-chrome.css`
- Produces: contact page with GitHub Issues as primary CTA

- [ ] **Step 1: Create `docs/contact.html`**

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Contact · The Swain Office</title>
<meta name="description" content="Contact The Swain Office: open a GitHub issue on SuchitraSwain/The-Swain-Office.">
<link rel="canonical" href="https://the-swain-office.vercel.app/contact.html">
<link rel="icon" type="image/svg+xml" href="./logo.svg">
<link rel="stylesheet" href="./assets/site-chrome.css">
</head>
<body>
<nav><div class="nav-in">
  <a class="brand" href="./"><img src="./logo.png" alt="" width="30" height="30"><span>THE SWAIN OFFICE</span></a>
  <div class="nav-links">
    <a class="txt" href="./pricing.html">Pricing</a>
    <a class="txt" href="./pro/">Features</a>
    <a class="txt" href="./contact.html">Contact</a>
    <a class="btn primary sm" href="https://github.com/SuchitraSwain/The-Swain-Office/issues">Open an issue</a>
  </div>
</div></nav>
<main class="wrap page-hero">
  <h1>Contact</h1>
  <p class="lead">The Swain Office is maintained by Suchitra Swain. For bugs, ideas, and support, open a GitHub issue on the public repo.</p>
  <div class="contact-card">
    <p><strong>GitHub Issues</strong> — primary support channel.</p>
    <p><a class="btn primary" href="https://github.com/SuchitraSwain/The-Swain-Office/issues">Open an issue</a></p>
    <p style="margin-top:18px;color:var(--muted)">Repo: <a href="https://github.com/SuchitraSwain/The-Swain-Office">github.com/SuchitraSwain/The-Swain-Office</a></p>
  </div>
</main>
<footer><div class="foot-row">
  <span>© 2026 The Swain Office.</span>
  <div class="foot-links">
    <a href="./">Home</a>
    <a href="./pricing.html">Pricing</a>
    <a href="./pro/">Features</a>
    <a href="./privacy.html">Privacy</a>
  </div>
</div></footer>
</body>
</html>
```

- [ ] **Step 2: Run guards**

Run: `node --test test/site-guard.test.cjs`  
Expected: contact required PASS; pro still FAIL

- [ ] **Step 3: Commit**

```bash
git add docs/contact.html
git commit -m "$(cat <<'EOF'
Add dark contact page pointing at GitHub Issues.

EOF
)"
```

---

### Task 5: `docs/pro/index.html`

**Files:**
- Create: `docs/pro/index.html`

**Interfaces:**
- Consumes: `../assets/site-chrome.css`, `../assets/download.js`
- Produces: free feature deep-dive at `/pro/`

- [ ] **Step 1: Create the page**

```html
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Features · The Swain Office</title>
<meta name="description" content="Stapler, Command Center, temps, New Floor, and voice — included in the free The Swain Office download.">
<link rel="canonical" href="https://the-swain-office.vercel.app/pro/">
<link rel="icon" type="image/svg+xml" href="../logo.svg">
<link rel="stylesheet" href="../assets/site-chrome.css">
</head>
<body>
<nav><div class="nav-in">
  <a class="brand" href="../"><img src="../logo.png" alt="" width="30" height="30"><span>THE SWAIN OFFICE</span></a>
  <div class="nav-links">
    <a class="txt" href="../pricing.html">Pricing</a>
    <a class="txt" href="./">Features</a>
    <a class="txt" href="../contact.html">Contact</a>
    <div class="dlsplit" data-dl-split style="display:inline-flex">
      <a class="btn primary sm" data-dl href="https://github.com/SuchitraSwain/The-Swain-Office/releases"><span data-dl-label>Download</span></a>
      <button class="btn primary sm dl-more" type="button" aria-expanded="false" hidden>▾</button>
      <div class="dl-menu" hidden></div>
    </div>
  </div>
</div></nav>
<main class="wrap page-hero">
  <h1>Everything on the desk. Free today.</h1>
  <p class="lead">The Swain Office ships the floor, the Command Center, Stapler, temps, and voice in one MIT download. No paywall on these features.</p>
  <div class="pro-grid">
    <article class="pro-card"><h3>Stapler</h3><p>Dictation into the message box and Talk with the orchestrator, using keys you save.</p></article>
    <article class="pro-card"><h3>Command Center</h3><p>Kanban, heartbeat, memory search, skills, and the built-in editor beside the floor.</p></article>
    <article class="pro-card"><h3>Temps</h3><p>Spin a one-job worker with its own worktree, then it closes.</p></article>
    <article class="pro-card"><h3>New Floor</h3><p>Open a second project in its own window without colliding agents.</p></article>
  </div>
  <h2>Coming next</h2>
  <p class="lead">Hosted sandboxes so a job can keep running after the lid closes — already noted on the landing FAQ. No dates promised here.</p>
  <p style="margin-top:28px"><a class="btn primary lg" data-dl href="https://github.com/SuchitraSwain/The-Swain-Office/releases"><span data-dl-label>Download free</span></a></p>
</main>
<footer><div class="foot-row">
  <span>© 2026 The Swain Office.</span>
  <div class="foot-links">
    <a href="../">Home</a>
    <a href="../pricing.html">Pricing</a>
    <a href="../contact.html">Contact</a>
  </div>
</div></footer>
<script src="../assets/download.js"></script>
</body>
</html>
```

- [ ] **Step 2: Run all site tests**

Run: `node --test test/site-download.test.cjs test/site-guard.test.cjs`  
Expected: all PASS

- [ ] **Step 3: Commit**

```bash
git add docs/pro/index.html
git commit -m "$(cat <<'EOF'
Add dark /pro feature page framed as free today.

EOF
)"
```

---

### Task 6: Wire landing download menu + nav/footer + copy consistency

**Files:**
- Modify: `docs/index.html` (nav ~846–867, hero CTA ~884–887, FAQ ~1216, schema ~21, footer ~1247–1260, After Hours CTA ~1232–1234)
- Optionally add short skills / sandbox beats only if audit shows a real gap (do not duplicate agents chapter)

**Interfaces:**
- Consumes: `SwainDownload.wireDownload` from `./assets/download.js`
- Produces: OS-aware CTA; links to `./pricing.html`, `./contact.html`, `./pro/`

- [ ] **Step 1: Replace hero primary download with split control**

In `docs/index.html` hero `.btn-row`, replace the single Download free anchor with:

```html
<div class="dlsplit" data-dl-split>
  <a class="btn primary lg" data-dl href="https://github.com/SuchitraSwain/The-Swain-Office/releases"><span class="hw-n">⤓</span><svg class="hw-pk hw-x" viewBox="0 0 48 40" aria-hidden="true"><use href="#hw-pk"/></svg> <span data-dl-label>Download free</span></a>
  <button class="btn primary lg dl-more" type="button" aria-expanded="false" aria-controls="dlMenuHero" aria-label="Other downloads" hidden>▾</button>
  <div class="dl-menu" id="dlMenuHero" hidden></div>
</div>
```

Add minimal CSS near existing `.btn` rules:

```css
.dlsplit{position:relative;display:inline-flex;align-items:stretch}
.dlsplit .dl-more{border-left:1px solid rgba(26,24,20,.25);padding-inline:12px}
.dl-menu{position:absolute;top:calc(100% + 6px);left:0;min-width:220px;background:var(--card);border:1px solid var(--line-strong);border-radius:10px;padding:8px;display:flex;flex-direction:column;gap:4px;z-index:20}
.dl-menu[hidden]{display:none}
.dl-menu a{padding:8px 10px;border-radius:8px;text-decoration:none;color:var(--ink)}
.dl-menu a:hover{background:var(--paper-2)}
```

- [ ] **Step 2: Update nav, drawer, footer links**

Nav links: keep Stapler/Voice/Security; change Pricing href from `#pricing` to `./pricing.html`; add `./pro/` (Features) and `./contact.html`.  
Footer: same three links.  
After Hours CTA: same `data-dl-split` pattern as hero.  
Nav Download button: add `data-dl` + `data-dl-label`.

- [ ] **Step 3: Fix schema + FAQ consistency**

1. SoftwareApplication JSON-LD `offers`: only Free `$0` (remove Pro annual `$150`).
2. FAQ answer for “Is the Stapler free?” → Stapler is included in the free download; dictation/Talk use keys you save.
3. Landing pricing section: keep three `$0` tiers; add line “Full detail on the pricing page” linking to `./pricing.html`.

- [ ] **Step 4: Include download.js once before `</body>`**

```html
<script src="./assets/download.js"></script>
```

- [ ] **Step 5: Manual smoke + automated guards**

Run:

```bash
node --test test/site-download.test.cjs test/site-guard.test.cjs
rg -n "the-swain-office\.com|munderdiffl\.in|\\\$39|\\\$150" docs/index.html docs/pricing.html docs/contact.html docs/pro/index.html || true
```

Expected: tests PASS; rg finds no forbidden commercial strings (`$150` gone from schema).

Open `docs/index.html` in a browser (or `npx serve docs`) and confirm the download menu appears and nav links resolve.

- [ ] **Step 6: Commit**

```bash
git add docs/index.html
git commit -m "$(cat <<'EOF'
Wire OS download menu and new site pages into the landing.

EOF
)"
```

---

### Task 7: Sitemap + section gap audit

**Files:**
- Modify: `blog/src/sitemap.njk`
- Modify: `docs/sitemap.xml` (immediate; also regenerated by blog postbuild)
- Modify: `docs/index.html` only if audit finds a missing skills or sandbox beat

- [ ] **Step 1: Update `blog/src/sitemap.njk` marketing URLs**

After the `privacy.html` line, insert:

```njk
  <url><loc>{{ site.origin }}/pricing.html</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
  <url><loc>{{ site.origin }}/contact.html</loc><changefreq>yearly</changefreq><priority>0.5</priority></url>
  <url><loc>{{ site.origin }}/pro/</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>
```

- [ ] **Step 2: Mirror the same three URLs into `docs/sitemap.xml`** after `privacy.html` so production is correct before the next blog build.

- [ ] **Step 3: Section gap audit (no duplicate heroes)**

Check whether `docs/index.html` already covers:
- twelve engines (agents chapter) → if yes, skip
- skills/plug-in → if missing, add one short chapter or a single paragraph under Command Center copy
- laptop-on / sandboxes coming → FAQ already has this; only add a short beat if nowhere visible above the fold of FAQ

Do **not** paste Munder’s quote wall.

- [ ] **Step 4: Final verification**

```bash
node --test test/site-download.test.cjs test/site-guard.test.cjs
rg -n "pricing\.html|contact\.html|/pro/" docs/sitemap.xml blog/src/sitemap.njk
rg -n "the-swain-office\.com|munderdiffl\.in|The Swain Office|\\\$39|\\\$138" docs/index.html docs/pricing.html docs/contact.html docs/pro docs/assets || true
```

Expected: tests PASS; sitemap lists new pages; no forbidden strings.

- [ ] **Step 5: Commit**

```bash
git add blog/src/sitemap.njk docs/sitemap.xml docs/index.html
git commit -m "$(cat <<'EOF'
List new marketing pages in the sitemap and finish Pass 1 gaps.

EOF
)"
```

---

## Spec coverage checklist

| Spec requirement | Task |
|---|---|
| Keep chapter landing / dark tokens | 2, 6 (constraint) |
| OS-aware download | 1, 6 |
| `pricing.html` free-first | 3 |
| `contact.html` GitHub Issues | 4 |
| `/pro/` free feature deep-dive | 5 |
| Skip refund | Global constraint |
| Nav/footer links | 6 |
| Schema/FAQ consistency | 6 |
| Sitemap | 7 |
| No Munder prices/analytics | `site-guard` + Global |
| Pass 2 app deferred | Out of scope here |

## Placeholder / consistency self-review

- No TBD steps; download API signatures match Task 1 → Tasks 3/5/6.
- Forbidden-string list aligned with Global Constraints.
- Sitemap source of truth is `blog/src/sitemap.njk` (postbuild overwrites `docs/sitemap.xml`).
