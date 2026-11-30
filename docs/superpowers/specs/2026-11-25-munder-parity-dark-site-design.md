# Design: Munder parity for The Swain Office (dark site first)

Date: 2026-11-25  
Status: approved for spec review  
Source of truth for Pass 1 (marketing site). Pass 2 (app engine) is scoped but not implemented in this pass.

## Goal

Keep The Swain Office’s dark After Hours identity, and bring over the marketing-site capabilities that The Swain Office added after Swain forked, without becoming a cream/light clone of the-swain-office.vercel.app.

## Non-goals (Pass 1)

- Do not replace the chapter-story landing with Munder’s cream landing.
- Do not copy Munder’s Stripe / the-swain-office prices ($39 Pro, $138 Max, Teams seats).
- Do not copy Munder’s social-proof wall numbers, Google Ads, Razorpay review pages as their product.
- Do not port the Electron `src/core` / 0.6.0 app refactor in Pass 1.
- Do not drop Swain-only product surface (Conference Room, Stage, freeflow, OfficeThemePicker).

## Context

| Item | The Swain Office | The Swain Office |
|---|---|---|
| App version (package) | 0.6.0 | 0.5.2 |
| Landing | Cream redesign + `docs/assets/` kit | Dark After Hours chapter story |
| Extra site pages | `pricing.html`, `contact.html`, `refund.html`, `pro/` | Missing as separate pages |
| Download UX | One-click OS menu of builds | Flat GitHub Releases link |
| Pricing story | Free + paid Pro/Max/Teams | Free-first: Free / The Desk / Voice ($0); schema still mentions Pro annual $150 |

## Approach chosen

**Keep the chapter landing; graft missing pages and UX in dusk tokens.**

Rejected:

1. Full rebuild from Munder cream kit restyled dark — loses brand story.
2. Pixel-twin of Munder with only colors swapped — weak Swain identity.

## Visual system (site)

Reuse existing landing tokens from `docs/index.html`:

- Surfaces: `--paper` `#2A2723`, `--paper-2` `#322E2A`, `--card` `#3A3530`
- Ink: `--ink` `#F3EEE6`, `--muted` `#D2CBC0`, `--faint` `#A89F92`
- Accent: `--accent` `#E0C06A` (gold), not Munder cream/yellow light theme
- Type: existing MD Inter / Mono / Pixel embeds or the same families already on the landing
- Atmosphere: keep Halloween toggle and After Hours night floor; new pages share the same nav/footer chrome

New pages must look like the same site as `index.html` (shared header/footer patterns, same buttons, same link set). Prefer extracting a small shared CSS/JS include only if duplication becomes painful; a duplicated self-contained HTML page matching tokens is acceptable for Pass 1.

## Pass 1 — site deliverables

### 1. Landing (`docs/index.html`) upgrades

Keep the existing dayclock chapters. Add or strengthen:

- **One-click download control** in hero and After Hours CTA: detect OS (mac / win / linux / phone), primary button points at the matching GitHub release asset when resolvable, with a menu for the other builds. Fallback remains the releases page.
- **Nav / footer** links to new pages: Pricing (page), Contact, Pro (if Pro page ships), Blog, Download.
- **Section gaps vs Munder** (audit first; add only real gaps, in Swain voice):
  - Engines: ensure twelve CLIs are named once in a scannable strip (landing already has an agents chapter — extend, don’t duplicate a second hero)
  - Skills / plug-in: one short beat if missing
  - Sandbox / “keep working”: one short beat aligned with FAQ (“laptop stays on”; hosted sandboxes coming)
  - Do not paste Munder’s love/quote wall with their metrics

Pricing section on the landing stays a short summary that links to `pricing.html` for the full page.

### 2. `docs/pricing.html`

Dedicated dark pricing page.

- Tiers stay Swain free-first unless product owners change them later:
  - **Free** — floor, local agents, MIT
  - **The Desk** — Command Center, Ask Me, temps, New Floor (included)
  - **Voice** — Free Flow + Talk via user keys (included)
- No paid fourth tier in Pass 1. JSON-LD offers = Free only (price 0). Remove stale “Pro annual $150” from landing schema.
- FAQ and body copy that still say “Stapler is part of Pro” must be rewritten to match free-first tiers (Stapler / desk features are available in the free download; Voice uses the user’s own keys).

### 3. `docs/contact.html`

Dark contact page for The Swain Office / Suchitra Swain.

- Support email or GitHub issues as primary channels (use real Swain contacts already in the repo if present; otherwise GitHub Issues + README contact).
- No the-swain-office / Razorpay / founder-India copy from Munder.

### 4. `docs/pro/index.html`

Dark feature deep-dive at `/pro/` (URL kept for parity with Munder’s site map). Content: Stapler, Command Center, temps, New Floor, voice — framed as **included in the free download today**, not a paid paywall. Optional short “coming next” list only for items Swain already claims publicly (e.g. hosted sandboxes). No fake roadmap dates, no checkout CTA.

### 5. `docs/refund.html`

Ship only if Swain sells paid plans with a refund policy. If everything is free/MIT download for now, skip this file and omit nav links.

### 6. Site wiring

- `docs/sitemap.xml` — add new URLs
- `docs/robots.txt` — unchanged unless needed
- Footer / privacy / terms — link consistency; do not rewrite legal policy text unless contact details change
- Vercel static hosting already serves `docs/`; no architecture change required

## Pass 2 — app (deferred, listed for continuity)

After the site ships and is reviewed live:

- Port selected Munder 0.6.0 product UX into Swain’s renderer/main (CLI missing card, worktrees panel, history view, boot splash, integrity/degraded notices, etc.).
- Prefer feature-by-feature merges over wholesale `src/core` replacement so Swain-only modules (Conference Room, Stage, freeflow, hooks layout) survive.
- Separate implementation plan; not part of Pass 1 acceptance.

## Architecture (Pass 1)

```
docs/
  index.html          # existing chapter landing + download menu + nav links
  pricing.html        # new
  contact.html        # new
  pro/index.html      # new
  refund.html         # optional
  sitemap.xml         # updated
  media/…             # reuse existing assets; no cream assets kit required
```

No new build step. Pages are static HTML/CSS/JS like today.

## Data / download resolution

- Release assets: GitHub Releases API or a small static map in page JS pointing at known asset name patterns for the latest tag.
- If API fetch fails (CORS/rate), degrade to `https://github.com/SuchitraSwain/The-Swain-Office/releases`.
- Do not deep-link github.com/SuchitraSwain/The-Swain-Office download.

## Error handling

- Missing OS asset → show menu + “All releases” link.
- Reduced motion: respect `prefers-reduced-motion` for any new motion (download menu, section reveals).

## Testing (Pass 1)

- Open `docs/index.html`, `pricing.html`, `contact.html`, `pro/index.html` locally and on Vercel preview.
- Check desktop + mobile nav, download menu on mac/win/linux UA (or forced OS in JS).
- Confirm no cream backgrounds, no Munder brand strings, no the-swain-office CTAs.
- Confirm sitemap lists new pages.
- Spot-check FAQ vs pricing tier consistency.

## Success criteria

1. Swain site still reads as After Hours / dark-first.
2. Missing Munder *site* pages exist in Swain theme (pricing, contact, pro; refund only if paid).
3. Download UX offers OS-aware primary action.
4. No accidental adoption of Munder commercial pricing or analytics IDs.
5. Spec and plan ready before app Pass 2.

## Open product decisions (resolved for Pass 1 unless changed)

- **Pricing figures:** free-first tiers only; no Munder Stripe amounts; no paid SKU in Pass 1.
- **Refund page:** omit until paid checkout exists.
- **`/pro/` page:** feature deep-dive for desk/Stapler/voice capabilities, free today; Download CTA only.
- **Contact:** GitHub Issues for `SuchitraSwain/The-Swain-Office` as primary; add email only if one already appears in repo docs.
