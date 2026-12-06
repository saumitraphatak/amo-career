# pages/polarimetry.html

**Purpose:** "Polarimetry Simulator" — interactive learning tool for optical polarimetry.

## Flow
1. Page hero — visualize any polarization state, simulate rotating-QWP measurement, extract Stokes params via Fourier analysis.
2. **5 numbered tabs**: 1. Polarization Basics → 2. Stokes Parameters → 3. Measurement Methods → 4. Interactive Simulator → 5. Reference & Matrices.
3. Sources.

## Review outcome: approved, no changes
Clean teach-then-use-then-reference progression: build concepts (1-3), hand over the simulator (4), matrices/reference appendix (5) for lookup afterward. Numbered tabs make the intended reading order explicit.


## Accessibility audit update (2026-09)
Converted the `.page-wrap` skip-link target to a real `<main>` landmark; added `scope="col"` to 13 table column headers; added `aria-label` to the 4 polarization sliders (ψ, χ, DOP, SNR), which previously had only a sibling `<span>` caption with no programmatic association. See docs/accessibility-audit-2026-09.md.


## Navigation/IA audit update (2026-09)
A JS bug (`initRelatedToolsPanel()`'s "already exists" guard checked for its own `.auto-related-tools` class instead of any existing `.see-also` section) was auto-injecting a second, often-contradictory "Related tools" panel right before this page's hand-written "See Also" section on every load. Fixed the guard so the auto-panel only fires when no related-tools section exists yet — this page's own hand-curated See Also block is unaffected and is now the only one shown. See docs/navigation-audit-2026-09.md.


## Performance audit update (2026-09)
Added a `<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>` hint next to the existing font preconnects — this page loads KaTeX and/or Chart.js from jsdelivr with no early connection hint before this fix. See docs/performance-audit-2026-09.md.


## Technical audit update (2026-09-16)
`og:title`, `twitter:title`, and the JSON-LD `headline` still said the page's old name, "Polarimetry Explorer" -- stale from whenever this page was renamed to "Polarimetry Simulator" in `<title>`, the on-page content, and `main.js`'s `NAV` entry/home-page card. Synced all three meta fields to the current name, plus the matching reference in `llms.txt`/`llms-full.txt` and `CLAUDE.md`'s per-page section header. See docs/technical-audit-2026-09-16.md.


## Content-flow & pedagogy audit update (2026-09-19)
Cross-reference naming drift: this page's own outgoing "See Also" card label(s), its page-footer signature line, and its BreadcrumbList JSON-LD leaf name used a stale, pre-rename name for one or more target/self pages (the site has renamed several pages more than once over its history; og/twitter/JSON-LD headline were already synced by the 2026-09-16 technical audit and the breadcrumb *category* name by the 2026-09-18 cross-page-consistency audit, but these three other copies of a page's name were not). Synced to each page's current `<title>`. See docs/flow-audit-2026-09-19.md.


## 3D survey (2026-09-28)
Reviewed during the sitewide 3D pass: the Poincaré spheres are already Plotly 3D plots (rotatable), so this page was deliberately left unchanged. See docs/3d-visualization-audit-2026-09-28.md.

## Transitions (2026-09-28)
The six section tabs (`polTab()`) now use the shared transitions: a sliding underline under `.pol-tab-nav`, and the new section eases in with a height morph (`AMOTransitions.swap` / `attachInk`). See docs/motion-and-transitions.md.

## 2026-09-28 (overnight): phone overflow fix
Part of the sitewide 390 px overflow fix (see `docs/overnight-log.md`). Checked with KaTeX rendered (a local copy routed in place of the CDN), at 390 and 360 px, both themes; desktop 1280 px screenshots are unchanged.
- `.pol-grid2`/`.pol-grid3` drop to one column at ≤600 px (they stayed two columns down to any width, which put the 270 px E-field canvas and the cards side by side at 685 px total); canvases in `.pol-canvas-wrap` scale down. The three Jones/Mueller tables are wrapped in `.table-scroll`.

## 2026-09-28 (overnight): symbols keep their case in uppercase labels
Sitewide fix in main.js/styles.css (see `docs/overnight-log.md` and CLAUDE.md "Case-safe symbols"). `text-transform: uppercase` had been turning symbols into different symbols. On this page 2 labels rendered differently after the fix, e.g. "ORIENTATION Ψ" → "ORIENTATION ψ"; "ELLIPTICITY Χ" → "ELLIPTICITY χ". No markup on the page changed apart from the cache version.

## 2026-09-29: E-field animations can be paused
The two rotating-E-field canvases (basics `efieldCanvas`, simulator `pol-sim-canvas`) ran forever loops, restarted on every state change. Each now has one `AMOMotion.loop` (`polLoop`); a new polarization state swaps the frame and draws at once, also while paused. The pause button goes below the `.pol-canvas-wrap` flex row (inside it, it overflowed 390 px screens by 3 px).

## 2026-09-29: chapter navigation (Saumitra: "not obvious that the page has more information")
The page's main tabs are now "chapters" (`data-chapters`, `AMOChapters` in main.js; see `docs/site-philosophy.md` §8):
- a chapter bar pinned under the site nav, with an n / N counter;
- a Previous/Next pager at the end of every chapter;
- deep links: `#ch-…`, or any `#id` inside a hidden chapter, opens that chapter.

The custom `.pol-tab-nav` opts in with `data-chapter-panels=".pol-section"`. There are no index cards, so an automatic "6 chapters on this page" chip strip appears. The Page Playbook above it is now a slim two-line note instead of a large card. Checked with Playwright in dark 1280 and light 390 px:
- the bar sticks at 64 px while scrolling a chapter;
- clicking a tab deep inside a chapter lands at the start of the new one;
- the pager, index cards, keyboard (Enter), deep links and hash updates all work.

`smoke.js` on all 34 pages: 0 new problems.

## 2026-11-13: physics audit (convention slips)
- RCP/LCP Jones vectors swapped to match the page's own S₃ = 2|Ex||Ey| sin δ convention (RCP has S₃ = +1); note on handedness conventions.
- Photon tomography: with μ₀ = both PBS ports summed (n₀ = N), Stokes are S₀ = n₀, Sᵢ = 2nᵢ − n₀ (James et al.'s 2(nᵢ − n₀) assumes a 50% filter).
- Fourier fit sampled 0–360° inclusive (duplicate endpoint biased S₀, S₁ by ~2%); now 0–359°.

## 2026-11-13 (later): print and load fixes
- Printing: the simulator chapter is set up on `amo:print` if it was never opened, and the E-field canvas draws a frame synchronously (it used to print empty).

## 2026-11-14: explainer sweep
Stokes chapter gained "Waveplates move points on the sphere" (`#pwCanvas`, orbit3d + canvas-ink): output Stokes vector of a linear retarder (λ/4, λ/2, λ/8) as its fast axis sweeps 0–180°, for H, +45° or RCP input; the full path, the rotation axis at longitude 2θ and ψ/χ readouts. Mueller matrix in the page's own convention (matches the Reference chapter's QWP matrix). Automatic 9 s sweep with the motion.js pause button.

## 2026-11-14: citation check + contrast pass
- Citations: Collett and Goldstein book links (Cambridge DOIs for SPIE/CRC books) removed; references kept as text.

## 2026-11-14: citation check 2 + contrast pass 2
- Collett (SPIE Field Guide) and Goldstein (CRC) DOIs restored, Crossref-verified.
- 2026-12-06: "Waveplates move points on the sphere" now has a retardance slider and a second view, after a reader's suggestion: fix the plate angle θ (which fixes the rotation axis and the circle the state can move on) and slide δ from 0 to 360°; the travelled arc, the full circle, λ/4 · λ/2 · 3λ/4 marks, and the circle's centre and spokes are drawn, and the readout gives the circle's angular radius. The old view (fix δ, turn θ) is the other mode. The text now presents λ/4 and λ/2 as a quarter and a half turn that happen to land on a pole or back on the equator. Default: H in, θ = 45°, δ sweeping. Checked: H, 45°: RCP at 90°, V at 180°, LCP at 270°; 22.5°, λ/4: elliptical (`test_waveplate_retardance_view`).
