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
      // Lone Download links (nav / footer) outside a split control.
      root.querySelectorAll('a[data-dl]').forEach(function (a) {
        if (a.closest && a.closest('[data-dl-split]')) return;
        a.setAttribute('href', href);
        var lab = a.querySelector('[data-dl-label]');
        if (lab) lab.textContent = label;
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