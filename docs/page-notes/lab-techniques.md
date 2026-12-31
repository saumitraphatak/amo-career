# pages/lab-techniques.html

**Purpose:** "AMO Lab Operations Handbook" — an operations reference organized by lab task, not component name.

## Flow
1. Page hero.
2. Route panel — "Start from the lab problem, then open the matching drawer" + workflow cards (now 6, see below).
3. **6 tabs**: 🔦 Align Light, 🌀 Prepare Atomic States, 📡 Drive RF & Microwaves, 💻 Optimize & Simulate, 🔴 Lock & Route Lasers, ⚠️ Debugging & Pitfalls — each holding nested accordions (e.g. under Align Light: mode-matching + calculator, PM fiber alignment, cat's-eye retroreflector geometry, AOM types).
4. **References & Further Reading**.

## Review outcome: changed
Route panel originally had only 4 cards for 6 tabs — "Stabilize and optimize" tried to summarize *three* separate tabs (Optimize & Simulate, Lock & Route Lasers, Debugging & Pitfalls) at once. Expanded to 6 cards, one per tab, in the tab bar's exact left-to-right order (`.route-grid` uses `auto-fit`, so no CSS change was needed for the extra cards). This was the first instance of the "route-cards must match literal tabs" pattern — see `docs/site-philosophy.md` §2.

## Interactive correctness audit update (2026-09)
The loop-antenna radiation-resistance formula (`calcAntenna()` and its matching displayed KaTeX box) had a factor-of-4 error: used `20π²(2πA/λ²)²` instead of the standard Balanis small-loop result `20π²(4πA/λ²)²` (≡ `320π⁴(A/λ²)²`). Fixed in both the JS and the displayed formula, verified numerically (10cm loop @ 100MHz: 23.7mΩ correct vs 5.9mΩ old). See docs/interactive-audit-2026-09.md.

## Design audit update (2026-09)
`.route-card`'s `border-radius: var(--r-md)` referenced an undefined CSS variable (silently rendering square corners). Fixed to `var(--r)`, the correct/intended token. See docs/design-audit-2026-09.md.


## Accessibility audit update (2026-09)
Converted the `.page-wrap` skip-link target to a real `<main>` landmark; converted 9 `<div class="accordion-header">`s to real `<button>`s for keyboard access; added `scope="col"` to 14 table column headers; wired `for=`/`id` on 7 label/input pairs; added `aria-hidden="true"` to 17 decorative accordion-chevron icons. See docs/accessibility-audit-2026-09.md.


## Navigation/IA audit update (2026-09)
A JS bug (`initRelatedToolsPanel()`'s "already exists" guard checked for its own `.auto-related-tools` class instead of any existing `.see-also` section) was auto-injecting a second, often-contradictory "Related tools" panel right before this page's hand-written "See Also" section on every load. Fixed the guard so the auto-panel only fires when no related-tools section exists yet — this page's own hand-curated See Also block is unaffected and is now the only one shown. See docs/navigation-audit-2026-09.md.


## Performance audit update (2026-09)
Added a `<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>` hint next to the existing font preconnects — this page loads KaTeX and/or Chart.js from jsdelivr with no early connection hint before this fix. See docs/performance-audit-2026-09.md.


## Link audit update (2026-09-16)
Six dead/stale vendor links in the AOM/EOM/power-supply vendor cards, fixed with independently-verified replacements: Qubig EOM page (404 → `qubig.com/products/electro-optic-modulators_eom`), Jenoptik EOM page (404 → `jenoptik.com/products/optoelectronic-systems/light-modulation`), AMETEK Programmable Power (domain dead, company rebranded → `programmablepower.com`), MOGLabs CEL laser (MOGLabs acquired by Santec; followed to the correct product-matched page, not the naive redirect target, which pointed at a different MOGLabs product line → `inst.santec.com/products/quantum-instruments/quantum-lasers/cel`), and Laser Components laser-diodes page (404 → `lasercomponents.com/us/products/emitters/`, 2 occurrences). Also fixed a label/href mismatch in the "Bias coil drivers" card: the link text read "itech" (a different vendor) while the href pointed at B&K Precision's now-dead `categories/dc-power-supplies` path — updated the href to their current `products/power-supplies` page and relabeled the text to "B&K Precision" to match reality. Gooch & Housego's AOM page also 404'd, but no trustworthy replacement could be verified (site blocks automated fetchers on most paths) — de-linked to plain text per the site's established dead-link-with-no-replacement precedent, flagged for a manual re-link. See docs/link-audit-2026-09-16.md.


## Technical audit update (2026-09-16)
`og:title`, `twitter:title`, and the JSON-LD `headline` still said the page's old name, "Lab Techniques" -- stale from whenever this page was renamed to "AMO Lab Operations Handbook" in `<title>`, the on-page content, and `main.js`'s `NAV` entry/home-page card. Synced all three meta fields to the current name, plus the matching reference in `llms.txt`/`llms-full.txt` and `CLAUDE.md`'s per-page section header. See docs/technical-audit-2026-09-16.md.


## Content-flow & pedagogy audit update (2026-09-19)
Cross-reference naming drift: this page's own outgoing "See Also" card label(s), its page-footer signature line, and its BreadcrumbList JSON-LD leaf name used a stale, pre-rename name for one or more target/self pages (the site has renamed several pages more than once over its history; og/twitter/JSON-LD headline were already synced by the 2026-09-16 technical audit and the breadcrumb *category* name by the 2026-09-18 cross-page-consistency audit, but these three other copies of a page's name were not). Synced to each page's current `<title>`. See docs/flow-audit-2026-09-19.md.


## Link audit update (2026-09-27)
Rotation re-check turned up three more stale vendor links in the same vendor cards this earlier 09-16 pass touched. Gooch & Housego's AOM page (de-linked to plain text on 09-16 after the old `goochandhousego.com` path 404'd and no replacement could be verified) is now re-linked: the company rebranded to "G&H" on a new domain, `gandh.com` — verified live with matching AOM product content at `gandh.com/products/acousto-optics/modulators`. Mini-Circuits' `WebStore/RF-Amplifiers.html` now 404s (confirmed: empty response, unlike sibling Mini-Circuits pages) — replaced with their current `WebStore/Amplifiers.html` (verified, 600+ amplifier models). Kepco's BOP bipolar-supply link pointed at `kepco.com`, which fails with a TLS handshake error — turns out that's simply the wrong domain: the real manufacturer (Kepco, Inc., Flushing NY) operates at `kepcopower.com`; replaced with their verified-live `kepcopower.com/ecom.htm`, which explicitly lists the BOP/BOP-MG/BOP-GL bipolar line the card cites. See docs/link-audit-2026-09-27.md.

## 2026-09-28 (overnight): phone overflow fix
Part of the sitewide 390 px overflow fix (see `docs/overnight-log.md`). Checked with KaTeX rendered (a local copy routed in place of the CDN), at 390 and 360 px, both themes; desktop 1280 px screenshots are unchanged.
- All five tables without a scroll wrapper (lens, 2× AOM, 2× Stokes/interferometer) are wrapped in `.table-scroll`.

## 2026-09-28 (overnight): symbols keep their case in uppercase labels
Sitewide fix in main.js/styles.css (see `docs/overnight-log.md` and CLAUDE.md "Case-safe symbols"). `text-transform: uppercase` had been turning symbols into different symbols. On this page 10 labels rendered differently after the fix, e.g. "WAVELENGTH Λ (NM)" → "WAVELENGTH λ (nm)"; "INPUT BEAM W_IN (MM)" → "INPUT BEAM w_in (mm)". No markup on the page changed apart from the cache version.

## 2026-09-29: fiber-coupling and AOM double-pass animations follow the theme and can be paused
- Both canvases filled cream (`#f2ead9`) in the dark theme. Their contexts are wrapped with `js/canvas-ink.js?v=2`. The "lens" label was cream text (invisible in the light theme); it now uses `amoInk()`.
- Both forever `requestAnimationFrame` loops are now `AMOMotion.loop` (Pause button, offscreen stop, reduced-motion still frame); a theme toggle repaints while paused.

## 2026-09-29: chapter navigation (Saumitra: "not obvious that the page has more information")
The page's main tabs are now "chapters" (`data-chapters`, `AMOChapters` in main.js; see `docs/site-philosophy.md` §8):
- a chapter bar pinned under the site nav, with an n / N counter;
- a Previous/Next pager at the end of every chapter;
- deep links: `#ch-…`, or any `#id` inside a hidden chapter, opens that chapter.

The six route-cards open their chapters (`data-chapter` 1–6). The card copy "These tabs now map to common lab actions" became "The six chapters below follow those actions, in this order." The Page Playbook above it is now a slim two-line note instead of a large card. Checked with Playwright in dark 1280 and light 390 px:
- the bar sticks at 64 px while scrolling a chapter;
- clicking a tab deep inside a chapter lands at the start of the new one;
- the pager, index cards, keyboard (Enter), deep links and hash updates all work.

`smoke.js` on all 34 pages: 0 new problems.

## 2026-11-13: physics audit (convention slips)
- AOM rise time 10–90% = 0.64·d/v for a Gaussian of 1/e² diameter d (was d/v).
- Loop inductance now μ₀R[ln(8R/a) − 2] (1 mm wire); the old μ₀R gave ~3× too large a match capacitor (3 cm, 76 MHz: 233 → ~66 pF, near the measured 47 pF).
- Text fixes: diode current tuning GHz/mA; Zerodur 2 nm/K and 8 kHz/mK at 780 nm; Rb-87 SAS positions (F′=2, 3 at 156.9, 423.6 MHz above F′=1; crossovers 78.5, 211.8, 290.3); s = 10 → 100 gives ~9% more photons *and* heating; s = 2 for 1 ms is ~1.3×10⁴ scatters, not 8 kicks; AOM table had longitudinal/shear deflection reversed (θ = λf/v; tweezer AODs are slow-shear TeO₂); double-pass PBS wording made polarization-neutral.

## 2026-11-14: citation check + contrast pass
- Six route cards now 3 + 3 on wide screens.

- 2026-12-31: The closing "Hood Lab note" in Pitfalls ("discovered the hard way … three days") retitled "The common thread" and the anecdote dropped: many of the pitfalls are Rb-87 specific and the lab works with Li–Cs only, so they should not be presented as lab experience.
- 2026-12-31 (later): Lasers tab: Cs locking now says one SAS-locked laser plus a second offset-locked across 9.19 GHz; 685 nm cavity finesse 8000 measured (Peana 2024 §2.3.3; Phatak 2026 §5.1.4.3).
- 2026-12-31 (later): Pitfalls gained five "From the Hood Lab" callouts, each linking its thesis section: SAS set-point drift (Peana §2.3.3, Phatak §5.6.2), open BNC tee at GHz (Peana §2.3.3), depumping-ratio test (Phatak §5.2.1), tweezer double-pass AOM before the fiber (Peana §2.3.8), EMCCD fast-trigger burn-in (Peana §2.4.1). Rule kept site-wide: wherever a Hood Lab fact comes from the Peana (2024) or Phatak (2026) thesis, link the thesis and section inline.
- 2026-12-31 (audit): page-level note under the handbook intro says chapters 01–05 follow Phatak thesis Ch. 5; each main tab now starts with a Source line (beam §5.1.1–5.1.3; pumping §5.2; RF §5.3 + Peana §2.2.3; comp §5.4.1–5.4.2 + Peana §4.6; lasers §5.6 + Peana §2.3). Feshbach safety tab gained a cited "interlocks in numbers" box (Peana §2.2.3). The QAtomTweezer paragraph's "Li and Cs chapters" now links the thesis.
