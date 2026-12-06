# pages/dd-playground.html

**Purpose:** "Qubit Coherence & Decoupling" — how π-pulse sequences extend coherence by engineering the noise filter function.

## Flow
1. Page hero — Quantum 05.
2. **11 sections, no route-panel**: T₂* vs T₂: Why Coherence Decays (concept) → Ramsey Spectroscopy (basic technique) → Hahn Echo (1 pulse) → CPMG (N pulses) → XY-4/8/16 (pulse-error-cancelling refinements) → Filter Function Formalism (unifying theory) → Filter Function Viewer (interactive tool) → T₂ vs N Enhancement Factor Calculator (interactive tool) → Noise Spectroscopy via DD (application) → Connection to Neutral Atom Experiments (real results, Manetsch 2025) → Sources.

## Review outcome: approved, no changes (autonomous pass)
Concept → increasingly sophisticated pulse sequences → unifying theory → interactive tools applying that theory → application → real experiments → sources. Already follows the theory-before-interactive-tool ordering established elsewhere (see `docs/site-philosophy.md` §4) without needing a fix — Filter Function Formalism sits directly before the Filter Function Viewer.


## Home integration (later pass)
Added a `QC 06` tools-grid card on `home.html` (icon 🛡️, color `#4ade80`), matching the treatment `remote-entanglement.html` already had. Same rationale as `rb-explorer.html` — see its page-note and `docs/technical-audit-2026-09.md`.

## Accessibility audit update (2026-09)
Fixed a genuine skip-link bug: `id="main-content"` was on an empty placeholder `<div>` sitting above the real content instead of on the actual page wrapper. Moved the id onto the wrapper (now a real `<main>`) and removed the empty div; also moved the wrapper's closing tag to before `<footer>` (it was previously nested inside, which would have stripped the footer's landmark role once the wrapper became `<main>`). Added `scope="col"` to 5 table column headers; wired `for=`/`id` on 4 label/input pairs. See docs/accessibility-audit-2026-09.md.


## Navigation/IA audit update (2026-09)
A JS bug (`initRelatedToolsPanel()`'s "already exists" guard checked for its own `.auto-related-tools` class instead of any existing `.see-also` section) was auto-injecting a second, often-contradictory "Related tools" panel right before this page's hand-written "See Also" section on every load. Fixed the guard so the auto-panel only fires when no related-tools section exists yet — this page's own hand-curated See Also block is unaffected and is now the only one shown. See docs/navigation-audit-2026-09.md.


## Performance audit update (2026-09)
Added a `<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>` hint next to the existing font preconnects — this page loads KaTeX and/or Chart.js from jsdelivr with no early connection hint before this fix. See docs/performance-audit-2026-09.md.


## Technical audit update (2026-09-16)
`og:title`, `twitter:title`, and the JSON-LD `headline` still said the page's old name, "Dynamical Decoupling & T2 Playground" -- stale from whenever this page was renamed to "Dynamical Decoupling" in `<title>`, the on-page content, and `main.js`'s `NAV` entry/home-page card. Synced all three meta fields to the current name, plus the matching reference in `llms.txt`/`llms-full.txt` and `CLAUDE.md`'s per-page section header. See docs/technical-audit-2026-09-16.md.


## Design/visual-consistency audit update (2026-09-17)
This page's `<style>` block used `var(--mono)` for 4 monospace-styled rules — `--mono` was never defined anywhere in the codebase (only `--font-mono` exists in `css/styles.css`), so with no fallback these elements silently inherited the page's body font instead of rendering in the mono typeface. Replaced all 4 with `var(--font-mono)`. See docs/design-audit-2026-09-17.md.

## Cross-page consistency re-audit (2026-09-18)
Home page's tools-grid badge for this page said "QC 06", disagreeing with this page's own hero eyebrow ("Quantum 05") — left behind by the original audit's 2026-09-08 renumbering, which updated the eyebrow but not the home-card badge. Fixed the home badge to "QC 05" to match. See docs/cross-page-consistency-audit-2026-09-18.md.


## Content-flow & pedagogy audit update (2026-09-19)
Cross-reference naming drift: this page's own outgoing "See Also" card label(s), its page-footer signature line, and its BreadcrumbList JSON-LD leaf name used a stale, pre-rename name for one or more target/self pages (the site has renamed several pages more than once over its history; og/twitter/JSON-LD headline were already synced by the 2026-09-16 technical audit and the breadcrumb *category* name by the 2026-09-18 cross-page-consistency audit, but these three other copies of a page's name were not). Synced to each page's current `<title>`. See docs/flow-audit-2026-09-19.md.


## 3D visualization update (2026-09-28)
The FID and CPMG Bloch spheres are now rotatable in 3D via `js/orbit3d.js`, sharing one linked view (drag either, both rotate) so dephasing and refocusing are always compared from the same angle — the top-down view makes the equatorial spin fan-out much clearer than the old fixed side view. Default view equals the old fixed projection; equator back half drawn fainter as a depth cue.

## Pause control for looping animations (2026-09-28)
The FID / CPMG-4 spin-fan animation gets a "❚❚ Pause animation" button next to ↺ Restart.

The loops now run through the shared `js/motion.js?v=1` (`AMOMotion.loop`), which does four things:
- **Pause and play.** A pause button (WCAG 2.2.2).
- **Offscreen.** The loop stops while its canvases are offscreen or the tab is hidden. They used to run forever.
- **Time.** Frames get a timestamp that doesn't advance while paused or offscreen, so simulations resume where they stopped.
- **Reduced motion.** Under `prefers-reduced-motion` the loop starts paused on a still frame, and the button can still play it.

The drawing code is unchanged. Only the self-scheduling `requestAnimationFrame` lines moved into the helper. This closes open item 3 of docs/3d-visualization-audit-2026-09-28.md.

## 2026-09-28 (overnight): phone overflow fix
Part of the sitewide 390 px overflow fix (see `docs/overnight-log.md`). Checked with KaTeX rendered (a local copy routed in place of the CDN), at 390 and 360 px, both themes; desktop 1280 px screenshots are unchanged.
- `.two-col` now collapses properly: its children get `min-width:0` (styles.css), and display equations scroll inside `.katex-display` instead of widening the column.
- The FID/CPMG Bloch canvases (190 px bitmaps) scale down with `max-width:100%; height:auto`; the two titles share a baseline when one wraps, and the Restart / Pause row wraps with the caption on its own line at ≤600 px (the Pause button used to be squeezed into a circle).

## 2026-09-28 (overnight): symbols keep their case in uppercase labels
Sitewide fix in main.js/styles.css (see `docs/overnight-log.md` and CLAUDE.md "Case-safe symbols"). `text-transform: uppercase` had been turning symbols into different symbols. On this page 2 labels rendered differently after the fix, e.g. "CS-133 T₂*" → "Cs-133 T₂*"; "T₁ (CS-133)" → "T₁ (Cs-133)". No markup on the page changed apart from the cache version.

## 2026-09-28 (overnight): FID/CPMG spheres follow the theme
- The two Bloch-sphere canvases (`#fidCanvas`, `#cpmgCanvas`) painted a cream `#faf5e9` background, navy sphere lines and brown labels in both themes, so in dark theme they were two bright cream boxes.
- A small palette in the animation IIFE (`PAL.light` = the old colours, unchanged; `PAL.dark` = `#0c1526` paper, slate lines and labels, amber π-pulse flash) is picked each frame. The canvas CSS background is now `var(--bg-card)`.
- The frame is repainted on a theme toggle (MutationObserver on `data-theme`), so it also updates while paused or under reduced motion. "Reset" now repaints too.
- Physics and spin colours untouched. Checked: dark/light 1280, dark 390 with reduced motion, and toggling the theme on a paused frame (corner pixel switches 12,21,38 ↔ 250,245,233).

## 2026-09-29 (overnight): hero icon matches the rest of the site
- Hero pill icon 💡 (the Laser System Planner's icon) → 🛡️, the icon NAV, the home card and start-here use.
- Why now: the new shared-element transition flies a clicked card's icon into the hero icon, and only when both show the same glyph. A scan of all 32 pages found 7 heroes whose icon disagreed with NAV/home/start-here; all now agree.

## 2026-11-13: physics audit (convention slips)
- **N = 256 enhancement was a numerical artefact** (600 log points undersampled the CPMG filter; showed 199× instead of 44.8× at α = 1, and 9.7× instead of 1.0× for white noise). `computeChi` now uses ≥ 60·N points and the closed-form CPMG filter (Cywiński et al. 2008), which matches the explicit sum to 1e-10 and keeps it fast.
- Displayed CPMG filter formula corrected; Hahn peak at ωT ≈ 4.7; α = 2 gives T₂ ∝ N^{2/3}; noise spectroscopy has a 2π; XY-8 = XYXYYXYX, XY-16 adds the phase-inverted copy; Biercuk 2009 (Nature 458, 996, DOI fixed).

## 2026-11-14: citation check + contrast pass
- Citations: "Viola & Knill review" linked Degen, Reinhard & Cappellaro, RMP 89, 035002 (quantum sensing), relabelled to that; Álvarez & Suter now PRL 107, 230501 (was a wrong RMP DOI); Du et al. 2009 DOI nature08470 and "diamond" → irradiated malonic acid (solids). Light theme: bright-green accent replaced by #15803d (was 1.6:1).

## 2026-11-14: citation check 2 + contrast pass 2
- Light-theme accent darkened again to #166534.

## 2026-11-21: standard hero
- The boxed, page-local hero is gone: standard `.page-hero` (eyebrow pill, h1 with a `.grad-text` word, `.page-hero-desc`) outside the content container, content wrapped in `.page-content > .container`, so the "how to use this page" note now sits below the hero. The hero figure was a Rydberg dipole-dipole sketch; it now shows free decay versus CPMG refocusing with π pulses.
- 2026-12-06: Ramsey section gets an interactive fringe plot of its boxed formula: δ/2π, T₂* and n (2 = static spread, 1 = dynamic noise) on controls, envelope and T₂* marked, readout of fringes per T₂* and what the envelope shape says about DD.
