# pages/laser-cooling.html

**Purpose:** "Single-atom Cooling" — narrative/derivation companion to cooling-simulator.html. No route-panel; a long-form deep dive.

## Flow
1. Page hero.
2. Why Cool to Ground State? → The Lamb-Dicke Regime → **Resolved Sideband Cooling** (in-trap) → **Unresolved Sideband Cooling** (in-trap) → **Dark-State Sideband Cooling** (in-trap) → **Polarization Gradient Cooling** (free-space) → **Gray Molasses Cooling** (free-space) → **EIT and Λ-Enhanced Gray Molasses** (free-space) → **Raman Sideband Cooling** (in-trap) → Technique Comparison → Papers/Textbooks/Videos.

## Review outcome: flagged, left as-is (user's call)
The technique order interleaves free-space (pre-trap) and sideband (in-trap, Lamb-Dicke-regime) methods rather than grouping them in real cooling-cascade order — 3 sideband sections, then 3 free-space sections, then a 4th sideband section (Raman) stranded at the end. Proposed regrouping into two coherent blocks (free-space first, then all sideband techniques together) matching mot-designer's own cooling-cascade diagram. **User chose to leave the order as-is.** Don't re-raise this unless asked — it was a deliberate decision, not an oversight we missed.

## Cross-page consistency audit update (2026-09)
Hero eyebrow read "Trap, Image & Cool 05" — a duplicate of absorption-imaging.html's badge number, breaking the otherwise-clean 01-07 sequence across the category. Bumped to "06" (its correct position in `NAV.trapImageCool` order, right after absorption-imaging). See docs/cross-page-consistency-audit-2026-09.md.


## Accessibility audit update (2026-09)
Converted the `.page-wrap` skip-link target to a real `<main>` landmark (same stray-comment correction as cooling-simulator.html — verified the div's true close point via nesting-depth trace rather than trusting the misplaced `<!-- /page-wrap -->` comment); added `scope="col"` to 7 table column headers; wired `for=`/`id` on 12 label/input pairs. See docs/accessibility-audit-2026-09.md.


## Navigation/IA audit update (2026-09)
A JS bug (`initRelatedToolsPanel()`'s "already exists" guard checked for its own `.auto-related-tools` class instead of any existing `.see-also` section) was auto-injecting a second, often-contradictory "Related tools" panel right before this page's hand-written "See Also" section on every load. Fixed the guard so the auto-panel only fires when no related-tools section exists yet — this page's own hand-curated See Also block is unaffected and is now the only one shown. See docs/navigation-audit-2026-09.md.


## Performance audit update (2026-09)
Added a `<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>` hint next to the existing font preconnects — this page loads KaTeX and/or Chart.js from jsdelivr with no early connection hint before this fix. See docs/performance-audit-2026-09.md.


## Link audit update (2026-09-16)
The Ye Lab (JILA) resource-card link (`jila.colorado.edu/yelabs/research/laser-cooling-and-trapping`) now 302-redirects to a generic top-level JILA page, losing the specific gray-molasses/EIT-cooling research context the card promises. Repointed to `colorado.edu/jila/ye-group-research`, the current Ye-group research landing page. See docs/link-audit-2026-09-16.md.

## Cross-page consistency re-audit (2026-09-18)
`BreadcrumbList` JSON-LD named this page's category "Measure & Cool" (the category's pre-rename name), while the hero eyebrow and NAV dropdown already said "Trap, Image & Cool." Corrected the breadcrumb to match. See docs/cross-page-consistency-audit-2026-09-18.md.


## Content-flow & pedagogy audit update (2026-09-19)
Cross-reference naming drift: this page's own outgoing "See Also" card label(s) and its page-footer signature line used a stale, pre-rename name for one or more target/self pages (the site has renamed several pages more than once over its history; og/twitter/JSON-LD headline were already synced by the 2026-09-16 technical audit and the breadcrumb *category* name by the 2026-09-18 cross-page-consistency audit, but these three other copies of a page's name were not). Synced to each page's current `<title>`. See docs/flow-audit-2026-09-19.md.


## Interactive-correctness audit update (2026-09-22)
This page was never actually covered by the original interactive-correctness audit (2026-09-08) despite having three real physics calculators (Lamb-Dicke, Sideband Cooling Limit, Gray Molasses) — a coverage gap discovered during this audit's rotation re-check. The Lamb-Dicke Parameter Calculator (`calcLD()`) had a real bug: it plugged the user-entered "trap frequency ν (kHz)" (ordinary/measured frequency, as used everywhere else on this page and site-wide) directly into `x0 = √(ħ/2mν)`, which is only valid for angular frequency ω=2πν — missing that conversion overstated η by √(2π)≈2.51× and the recoil-energy ratio by 2π (self-inconsistent with the page's own stated typical η≈0.05–0.15 range, and with the *correctly*-implemented identical formula already on `tweezer-designer.html`/`cooling-simulator.html`). Fixed `calcLD()` to convert ν→ω before use, and updated the three adjacent KaTeX formula boxes (Trap Hamiltonian, zero-point motion, Lamb-Dicke parameter) plus one prose sentence to match. The other two calculators on this page (Sideband Cooling, Gray Molasses) were checked and are correct. See docs/interactive-audit-2026-09-22.md.

## 2026-09-28 (overnight): phone overflow fix
Part of the sitewide 390 px overflow fix (see `docs/overnight-log.md`). Checked with KaTeX rendered (a local copy routed in place of the CDN), at 390 and 360 px, both themes; desktop 1280 px screenshots are unchanged.
- `.two-col` children get `min-width:0` (display maths scroll in place). The Hood Lab simulation-repo card (`.repo-card`) wraps on phones: icon + text on one row, the "Purdue GitHub" badge below, and the long repo URL breaks anywhere.

## 2026-09-28 (overnight): symbols keep their case in uppercase labels
Sitewide fix in main.js/styles.css (see `docs/overnight-log.md` and CLAUDE.md "Case-safe symbols"). `text-transform: uppercase` had been turning symbols into different symbols. On this page 2 labels rendered differently after the fix, e.g. "⟨N⟩ LIMIT" → "⟨n⟩ LIMIT"; "TYPICAL ⟨N⟩ (RB, 100 KHZ)" → "TYPICAL ⟨n⟩ (Rb, 100 kHz)". KaTeX maths inside uppercase labels was uppercased too (1 formula); `.katex` now has `text-transform:none`. No markup on the page changed apart from the cache version.

## 2026-09-29: phonon-ladder and Sisyphus animations follow the theme and can be paused
- Both canvases filled cream (`#f2ead9`) in the dark theme; their contexts are now wrapped with `js/canvas-ink.js?v=2`.
- Their forever loops are now `AMOMotion.loop` (Pause button, offscreen stop, reduced-motion still frame); a theme toggle repaints while paused.
- The `sbCoolCanvas` and `gmAnimCanvas` scripts have no canvas in the page and return early; they were left as they were.

## 2026-09-29 (overnight): hero icon matches the rest of the site
- Hero icon ❄️ → 🧊, matching the home card and start-here; NAV's icon changed the same way. ❄️ now belongs only to cooling-simulator.
- Why now: the new shared-element transition flies a clicked card's icon into the hero icon, and only when both show the same glyph. A scan of all 32 pages found 7 heroes whose icon disagreed with NAV/home/start-here; all now agree.

## 2026-11-13: physics audit (convention slips)
- **Resolved-sideband and Doppler limits now include the emission factor α** (Phatak et al. Eq. 38: ⟨n⟩ = ¼(Γ/ν)²(α + ¼)); the page showed the α = 0 case (Γ/4ν)². Doppler (ν ≪ Γ, Δ = −Γ/2): ⟨n⟩ = (1+α)Γ/(4ν) − ½, i.e. k_BT_D/hν for α = 1 (Rb, 100 kHz: ~30, was 15). Calculator gained an α selector (1 = 1D as in the paper's simulations, 1/3 = 3D average).
- **Needs Saumitra:** arXiv HTML of Eq. 39 reads ⟨n⟩ = (1+α)/8·(Γ/2Δ + 2Δ/Γ) − ½ with no Γ/ν factor and a sign that goes negative at Δ = −Γ/2; the weak-binding expansion gives (1+α)/8·(Γ/ν)(Γ/2|Δ| + 2|Δ|/Γ) − ½. Possibly an extraction artefact or a typo in the paper.
- Text: η for Rb at 780 nm is 0.14–0.27 over 200–50 kHz (0.19 at 100 kHz); sidebands are η²-suppressed relative to the carrier (red/blue ratio n/(n+1)); decay mostly preserves n in the LD regime; carrier Rabi frequency is Ω_R; GM table s ≈ 4η²γ_h/γ₊; Sisyphus belongs to lin⊥lin (σ⁺σ⁻ cools by motion-induced orientation); Blodgett et al. 2023 used ⁶Li (F = 1/2, 3/2 → F′ = 3/2), not ⁸⁷Rb.

## 2026-11-14: explainer sweep 2
- **Resolved sideband section: sideband thermometry card.** Weak-probe spectrum from η and ν of the Lamb-Dicke calculator; red/blue ratio ⟨n⟩/(⟨n⟩+1); a button pulls the resolved-sideband limit from the calculator (explains when it is unresolved). Lines are display Gaussians of FWHM ν/6.

## 2026-11-14: citation check + contrast pass
- Citation: Morigi, Eschner & Keitel 2000 is the EIT-cooling proposal (title corrected); the experiment is Roos et al., PRL 85, 5547.

## 2026-11-14: citation check 2 + contrast pass 2
- Stenholm 1986 title is "The semiclassical theory of laser cooling"; Brown et al. 2019 is ⁸⁷Rb gray-molasses tweezer loading (89%), not ³⁹K (title and description fixed).
- 2026-11-27: fixed a phone-width overflow (525 px at 390 px), same KaTeX MathML cause and fix as decoherence-lab (styles.css v43).
- 2026-12-06: Polarization-gradient section: intensity and detuning controls set the Sisyphus hill height in the animation and give U₀ for ⁸⁷Rb (two-level light shift ħΩ²/4|Δ|, stated as an estimate) next to the Doppler-theory temperature at the same settings, to show T ∝ I/|Δ| and the breakdown at a few tens of recoil energies. Corrected the mechanism sentence (pumped into the sublevel whose potential is lowest there, not "higher-m_F to lower-m_F"; the energy leaves with the bluer spontaneous photon).
