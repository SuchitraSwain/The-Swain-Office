#!/usr/bin/env node
'use strict';
/**
 * One-shot: take upstream docs/index.html structure and emit a Swain landing
 * that keeps dark After Hours tokens + free-first claims (no Ads, Sign-in, Stripe).
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, '..', 'the-swain-office', 'docs', 'index.html');
const OUT = path.join(ROOT, 'docs', 'index.html');

let html = fs.readFileSync(SRC, 'utf8');

// --- strip Google Ads ---
html = html.replace(/<!-- Google tag[\s\S]*?<\/script>\n?/i, '');

// --- force dark theme as default (After Hours) ---
html = html.replace(
  /<script>try\{if\(localStorage\.getItem\("md-dark"\)==="1"\)document\.documentElement\.setAttribute\("data-theme","dark"\)\}catch\(e\)\{\}<\/script>/,
  '<script>document.documentElement.setAttribute("data-theme","dark");try{localStorage.setItem("md-dark","1")}catch(e){}</script>'
);

// Map cream :root accents toward Swain dusk while dark theme rules still apply
html = html.replace(
  /--acc:#FFC94F;--acc-h:#FFD87A;--acc-ink:#17150E;--acc-text:#8A5A00;--acc-soft:#FFF3D2;--acc-line:#F0CF7A;/,
  '--acc:#E0C06A;--acc-h:#E8CE86;--acc-ink:#1A1814;--acc-text:#E0C06A;--acc-soft:rgba(224,192,106,.18);--acc-line:#6E5A26;'
);
html = html.replace(/content="#F5F4EF"/, 'content="#2A2723"');

// --- brand / URL rewrites ---
const pairs = [
  [/The Swain Office/g, 'The Swain Office'],
  [/The Swain Office/gi, 'The Swain Office'],
  [/https:\/\/munderdiffl\.in\/blog\//g, './blog/'],
  [/https:\/\/munderdiffl\.in\/pricing\.html/g, './pricing.html'],
  [/https:\/\/munderdiffl\.in\/contact\.html/g, './contact.html'],
  [/https:\/\/munderdiffl\.in\/privacy\.html/g, './privacy.html'],
  [/https:\/\/munderdiffl\.in\/terms\.html/g, './terms.html'],
  [/https:\/\/munderdiffl\.in\/wall\.html/g, './blog/'],
  [/https:\/\/munderdiffl\.in\/?/g, 'https://the-swain-office.vercel.app/'],
  [/https:\/\/the-swain-office\.com\/download/g, 'https://github.com/SuchitraSwain/The-Swain-Office/releases'],
  [/https:\/\/the-swain-office\.com\/signin/g, 'https://github.com/SuchitraSwain/The-Swain-Office/releases'],
  [/https:\/\/the-swain-office\.com\/pricing/g, './pricing.html'],
  [/https:\/\/the-swain-office\.com\/pro/g, './pro/'],
  [/https:\/\/the-swain-office\.com\/?/g, 'https://github.com/SuchitraSwain/The-Swain-Office'],
  [/https:\/\/github\.com\/chaitanyagiri\/the-swain-office/g, 'https://github.com/SuchitraSwain/The-Swain-Office'],
  [/chaitanyagiri\/the-swain-office/g, 'SuchitraSwain/The-Swain-Office'],
  [/https:\/\/cal\.com\/chaitanya-giri-dk45ov\/30min/g, './contact.html'],
  [/https:\/\/the-swain-office\.ai\/?/g, 'https://the-swain-office.vercel.app/'],
  [/media\/og-landing\.png/g, 'media/og.png'],
  [/media\/office-real-poster\.jpg/g, 'media/office-halloween-poster.jpg'],
  [/AW-18388216863[^\s"']*/g, ''],
];
for (const [re, to] of pairs) html = html.replace(re, to);

// Remove Sign in CTAs (nav + hero + get + buddy + send)
html = html.replace(/<a class="btn btn-line btn-sm nav-signin"[^>]*>Sign in<\/a>\s*/g, '');
html = html.replace(/<a class="btn btn-line hero-signin"[^>]*>Sign in<\/a>\s*/g, '');
html = html.replace(/<a class="nm-signin"[^>]*>Sign in<\/a>/g, '');
html = html.replace(/<a class="btn btn-line" data-mag href="https:\/\/github\.com\/SuchitraSwain\/The-Swain-Office\/releases">Sign in<\/a>\s*/g, '');
html = html.replace(/<a href="https:\/\/github\.com\/SuchitraSwain\/The-Swain-Office\/releases" style="--i:2"[^>]*>[\s\S]*?Sign in to your account<\/a>\s*/g, '');
html = html.replace(/Download now\. Try PRO free, no card/g, 'Download free from GitHub');

// Hero lede: drop "rent one from us"
html = html.replace(
  /Give your agents your computer or rent one from us\./g,
  'Give your agents your computer.'
);
html = html.replace(
  /Your own office of AI agents\. Any model, your subscriptions, your computer\./g,
  'Free, open source multi-agent harness. Your subscriptions, your computer.'
);

// Product Hunt badge: keep structure but neutralize upstream product slug if still present
html = html.replace(/products\/the-swain-office/g, 'products');
html = html.replace(/badge-the-swain-office/g, 'badge-the-swain-office');
html = html.replace(/alt="The Swain Office, number 5 Product of the Day on Product Hunt"/g,
  'alt="Product Hunt badge"');

// Stapler PRO chip → FREE (Swain free-first)
html = html.replace(
  /<span class="kicker" data-r><b>07<\/b>Stapler <span class="pro">PRO<\/span><\/span>/,
  '<span class="kicker" data-r><b>07</b>Stapler <span class="pro">FREE</span></span>'
);

// Always / Cloud Office copy
html = html.replace(
  /Close your laptop and a Cloud Office keeps going, with agents that message the ones on your computer\./g,
  'Your laptop must stay on today. Hosted sandboxes so a job can keep running after the lid closes are coming.'
);

// Teams section — free-first reframes
html = html.replace(
  /Everything in Pro for every seat, and three things made for working together\./g,
  'Share an office with teammates. Contact us if you want to try it together — no paid seats checkout on this site.'
);
html = html.replace(
  /Build one central agent in the cloud with all your shared context, and give the whole team access\. Each person can also keep a Cloud Office of their own that works while they sleep\./g,
  'Shared context and agent hand-offs across teammates. Hosted sandboxes for always-on work are on the roadmap.'
);

// Film section: halloween video
html = html.replace(
  /The whole app, recorded on our computer: agents at their desks, then the same office as Star Hike and One Fragment, picked from the Simulation menu\./g,
  'A real session on The Swain Office: clones at their desks, Halloween theme on the floor.'
);
html = html.replace(
  /<video id="vid"([^>]*)><\/video>/,
  '<video id="vid"$1><source src="media/office-halloween.mp4" type="video/mp4"></video>'
);

// FAQ free/Pro question → free-first
html = html.replace(
  /<summary><span>What is free, and what does Pro add\?<\/span>/g,
  '<summary><span>What does it cost?</span>'
);
html = html.replace(
  /The app is free, with as many agents as you like in the Classic office\. Pro adds the Pro workspace: an orchestrator that runs your other agents, a task board, an inbox, automations, memory, Stapler, temps and the capabilities catalog\. The free plan lets you use Pro features up to a monthly allowance of work tokens\. Plans and prices are on the <a href="\.\/pricing\.html">pricing page<\/a>\./g,
  'The download is free and open source (MIT). You keep paying the CLI subscriptions you already use. Stapler, the desk, temps and New Floor are included. Full detail is on the <a href="./pricing.html">pricing page</a>.'
);

html = html.replace(
  /The free app is: MIT licensed, on <a href="https:\/\/github\.com\/SuchitraSwain\/The-Swain-Office" target="_blank" rel="noopener">GitHub<\/a>, so you can read it, build it and change it\. Pro is not open source\./g,
  'Yes — MIT licensed on <a href="https://github.com/SuchitraSwain/The-Swain-Office" target="_blank" rel="noopener">GitHub</a>. You can read it, build it and change it.'
);

html = html.replace(
  /Two ways\. With Pro, set token limits for the whole office and for each agent, every 5 hours, day, week or month\. In every version, a circuit breaker watches every agent for loops, error storms and runaway spend\. It first tells the agent to sum up and change approach, then cuts its budget, and stops it if you allow that\./g,
  'A circuit breaker watches every agent for loops, error storms and runaway spend. It first tells the agent to sum up and change approach, then cuts its budget, and can stop it if you allow that. Set budgets in Settings.'
);

html = html.replace(
  /A second office on a computer we run for you, so agents keep working while your laptop sleeps\. It is separate from your computer and nothing syncs\. Its agents can message the ones on your computer, and you share a project through git\. It runs as many agents as your machine fits\. It comes with Max, and we are opening it one account at a time\./g,
  'Today the clone runs on your machine and stops when the machine does. Hosted sandboxes so a job keeps running after the lid closes are coming — already noted on the FAQ and /pro/.'
);

html = html.replace(
  /Yes\. Send work from a Slack thread and the answer comes back in the same thread\. Webhooks from GitHub, Linear, Telegram or your own service can start work on their own\. Agents can plug into over 2,000 MCP servers, skills, plugins and tools, or anything with an API\. Some of this needs Pro; the <a href="\.\/pricing\.html">pricing page<\/a> says which\./g,
  'Yes. Slack threads, webhooks from GitHub, Linear, Telegram or your own service, and MCP servers / API keys in Settings. See the <a href="./pricing.html">pricing page</a> and <a href="./pro/">/pro/</a>.'
);

html = html.replace(
  /Yes\. Pick a simulation: The Swain Office, Star Hike, One Fragment, Toy Tale, Cyber Dunk, Off-white House, South of Market or Hurry Porter, or Minimal when you only want the work and the spend\. With Pro, say what you want and an agent builds it, or import a theme someone shared as a zip\./g,
  'Yes. Pick an office look in the app (including the Halloween After Hours theme). More simulation looks are shown on this page; the in-app theme picker is the source of truth for what ships today.'
);

html = html.replace(
  /Yes, with Teams\. Every seat gets Pro, teammates join with an invite code from the admin, and their agents talk to each other, share files and pass work\. <a href="\.\/contact\.html"[^>]*>Talk to us about Teams<\/a>\./g,
  'Yes — teammates can share an office. <a href="./contact.html">Contact us</a> if you want to try it together.'
);

// Themes / simulations FAQ already handled; also themes section Pro marketplace claim
html = html.replace(
  /With Pro, say what you want and an agent builds it, or import a theme someone shared as a zip\./g,
  'In the app, pick a look from the theme picker. Custom simulation packs are exploratory on this page.'
);

// Closing CTA
html = html.replace(
  /Download The Swain Office, hire your first agent and give it something to do\. It will be at its desk when you come back\./g,
  'Download The Swain Office, hire your first clone and give it something to do. It will be at its desk when you come back.'
);
html = html.replace(
  /The Swain Office core is free and open source, drop a star/g,
  'The Swain Office is free and open source — drop a star'
);

// Footer cleanup
html = html.replace(
  /<div><h6>Product<\/h6><a href="https:\/\/github\.com\/SuchitraSwain\/The-Swain-Office\/releases" data-dl>Download<\/a><a href="https:\/\/github\.com\/SuchitraSwain\/The-Swain-Office\/releases">Sign in<\/a><a href="\.\/pricing\.html">Pricing<\/a>/,
  '<div><h6>Product</h6><a href="https://github.com/SuchitraSwain/The-Swain-Office/releases" data-dl>Download</a><a href="./pricing.html">Pricing</a><a href="./pro/">Pro</a>'
);
html = html.replace(
  /<div><h6>Legal<\/h6><a href="\.\/privacy\.html">Privacy<\/a><a href="\.\/terms\.html">Terms<\/a><a href="https:\/\/the-swain-office\.vercel\.app\/refund\.html">Refunds<\/a><\/div>/,
  '<div><h6>Legal</h6><a href="./privacy.html">Privacy</a><a href="./terms.html">Terms</a><a href="https://github.com/SuchitraSwain/The-Swain-Office/blob/main/LICENSE">License</a></div>'
);
html = html.replace(
  /<div class="foot-b"><p>Official domains:[\s\S]*?<\/p><p>The Swain Office is a parody and is not affiliated with NBC&#39;s The Office or Dunder Mifflin\. Product names and logos belong to their owners\.<\/p><\/div>/,
  '<div class="foot-b"><p><a href="https://github.com/SuchitraSwain/The-Swain-Office">GitHub</a> · <a href="https://the-swain-office.vercel.app/">the-swain-office.vercel.app</a></p><p>The Swain Office is not affiliated with NBC\'s The Office or Dunder Mifflin. Product names and logos belong to their owners.</p></div>'
);

// Schema: free only
html = html.replace(
  /"offers":\[[\s\S]*?\]\}<\/script>/,
  '"offers":[{"@type":"Offer","name":"Free","price":"0","priceCurrency":"USD"}]}</script>'
);

// Title / meta
html = html.replace(
  /<title>The Swain Office · Coolest app to use agents<\/title>/,
  '<title>The Swain Office · Coolest app to use agents</title>'
);
html = html.replace(
  /<link rel="canonical" href="[^"]*">/,
  '<link rel="canonical" href="https://the-swain-office.vercel.app/">'
);

// Soften social-proof quotes that still say wrong brand (already replaced upstream→Swain)
// Replace the heavy quote treadmill with a compact proof strip only: drop .quotes block
html = html.replace(
  /<div class="quotes" data-r style="--d:4">[\s\S]*?<\/div>\s*<\/div>\s*<\/section>\s*\n\n<!-- ===== TEAM ===== -->/,
  `</div>
</section>

<!-- ===== TEAM ===== -->`
);

// Aria labels
html = html.replace(
  /The The Swain Office Pro app on Home/g,
  'The Swain Office app on Home'
);

// Comment header
html = html.replace(
  /Landing page, built from scratch on 6 Nov 2026 from the founder's brief\./,
  'Landing section map for The Swain Office (dark After Hours + free-first).'
);
html = html.replace(
  /Local files only: nothing here goes to the-swain-office\.com until the founder says so\./g,
  'Local files only. Download buttons resolve via GitHub Releases (assets/download.js).'
);

// Guard leftovers
const forbidden = ['the-swain-office.vercel.app', 'github.com/SuchitraSwain/The-Swain-Office', 'The Swain Office', 'AW-18388216863', '$39', '$138'];
for (const bad of forbidden) {
  if (html.includes(bad)) {
    console.warn('WARN still contains:', bad);
  }
}

fs.writeFileSync(OUT, html);
console.log('Wrote', OUT, 'bytes', html.length);

// Rebrand site.js GitHub fetch + share strings
const siteJsPath = path.join(ROOT, 'docs', 'assets', 'site.js');
let site = fs.readFileSync(siteJsPath, 'utf8');
site = site
  .replace(/chaitanyagiri\/the-swain-office/g, 'SuchitraSwain/The-Swain-Office')
  .replace(/The Swain Office/g, 'The Swain Office')
  .replace(/https:\/\/the-swain-office\.com\/download/g, 'https://github.com/SuchitraSwain/The-Swain-Office/releases')
  .replace(/https:\/\/munderdiffl\.in/g, 'https://the-swain-office.vercel.app')
  .replace(/https:\/\/the-swain-office\.com/g, 'https://github.com/SuchitraSwain/The-Swain-Office');
fs.writeFileSync(siteJsPath, site);
console.log('Patched site.js');
