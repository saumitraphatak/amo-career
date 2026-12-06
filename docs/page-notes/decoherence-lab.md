# pages/decoherence-lab.html

**Purpose:** Deep-dive companion to `learn-quantum.html#decoherence` — dissipation (T1), dephasing (T2*/Tφ), and combined decoherence (T2) for a laser-driven two-level atom, taught through live paired Bloch-sphere + detector-signal simulations rather than static diagrams or prose alone.

## Flow
1. Page hero — no route-panel (see below), small live Bloch-sphere preview in `.page-hero-anim` (same engine as §02, rendered small).
2. Sticky `.topic-nav` — 7 anchor links, 1:1 with the numbered sections (trivially, since it's just anchors, not conceptual workflow cards).
3. **7 numbered sections** (linear scroll): 01 Bloch sphere refresher (the shared OBE the whole page runs on) → 02 Coherent driving baseline → 03 Dissipation/T1 (Torrey's exact solution) → 04 Dephasing/T2*-Tφ (live 5-member ensemble average) → 05 Decoherence/T2 combined (same ensemble, both effects) → 06 How you'd measure each one (protocol table) → 07 Cheat sheet.

## Design decisions
- **No route-panel.** Per site-philosophy.md §2, a route-panel earns its place by describing a conceptual reasoning process or matching tabs 1:1. This page has neither tabs nor a natural 4-ish-step reasoning arc distinct from the numbered sections themselves — the sticky topic-nav already covers wayfinding without duplicating the section list as a second, harder-to-keep-in-sync index.
- **Physics engine, not canned animation:** all four dual-view panels (§02–§05) run one shared RK4 integrator over the exact boxed optical Bloch equations from §01 (Steck §5.5), with different (Γ, γ⊥, Δ) per panel. §05 (combined) is the same integrator with both Γ>0 and Δ≠0 at once — not a separately-derived formula. §04/§05's "ensemble average" vector is a live mean over 5 independently-integrated members, not a canned envelope curve.
- **Multiple oscillations before decay (user request):** Γ tuned to ≈0.12·Ω so panels 03/05 show ~5–6 full Rabi periods decaying before the sweep resets, rather than a near-instant collapse — the point is to let the damped oscillation itself be visible, not just the envelope.
- **Color mapping uses the site's existing 3-ink system** (`--ink-rust`/`--ink-blue`/`--ink-green`), not new hex values: rust = dissipation, blue = dephasing, green = coherent baseline (chosen for the "still fine, no decay" connotation), and the combined-decoherence trace blends rust→blue live via `getComputedStyle` (re-read on `data-theme` change via `MutationObserver`) — this is why it looks correct in both the light "Lab Notebook" and dark-toggle themes without any page-local dark override.
- **Sourcing:** every closed-form equation shown (Torrey's damped-resonance solution in §03, the undamped generalized-Rabi solution per ensemble member in §04) was checked against a full private read-through of Steck's *Quantum and Atom Optics* (the user's own annotated chapter notes), not derived fresh or approximated — cited inline by section number.
- **Second-source cross-check, §05 callout:** user supplied Fox's *Quantum Optics: An Introduction* Fig. 9.10 (Bloch-sphere T1/T2' damping figure, Ch. 9 per the user's recollection — not independently verified against a local copy the way Steck was, since no Fox source file exists in this environment; flagged as such to the user). Added a callout mapping Fox's $T_2'$ notation onto this page's $T_\phi$/$\gamma_c$ (same relation, $1/T_2=1/(2T_1)+1/T_2'$), plus Fox's caption point that the relaxed Bloch vector is only meaningful ensemble-averaged, not per-atom — generalizes the existing §04 callout to §03 as well and foreshadows a possible future "quantum trajectories vs. master equation" companion page.

## Nav / home integration
- Inserted as **first entry** in `NAV.quantum` (`js/main.js`) at the user's explicit request ("first page on Quantum computing tab") — key `decoherence-lab`, color `#a13c1c` (rust), icon 🌀.
- Added as tools-grid card **`QC 01`** on `home.html` — this slot was unclaimed (existing cards jumped straight to `QC 02`). Existing `QC 02/03/04` cards were left untouched rather than renumbered. (Update, later pass: `rb-explorer` and `dd-playground` — the two quantum-category pages that still had no tools-grid card — were given `QC 05`/`QC 06` cards; see their own page-notes. `learn-quantum` remains card-less by design, since it has its own dedicated teaser section instead.)
- Added footer link under "Measure & QC", added `PAGE_PLAYBOOKS` and `RELATED_TOOLS` entries in `main.js` so the auto-injected playbook/related-tools panels render on this page like every other tool page. No `REFERENCE_TRAILS` entry added — falls back to `defaultTool`, consistent with most other pages.
- `main.js` cache-bust bumped `v20`→`v21` site-wide (sed across `pages/*.html home.html 404.html`); `styles.css` left at `v18` since it wasn't touched.

## Cross-page consistency audit update (2026-09)
The page's `BreadcrumbList` JSON-LD named its category "Quantum Computing" while every sibling Quantum-category page's breadcrumb says "Quantum" — a leftover from the same insertion that produced the (already-fixed) "Quantum Computing 01" hero-eyebrow wording the technical audit caught. Corrected the breadcrumb name to "Quantum" to match. See docs/cross-page-consistency-audit-2026-09.md.


## Accessibility audit update (2026-09)
Added `scope="col"` to the 8 column headers of its two comparison tables (protocol/isolation table and mechanism/signature table), which used bare `<tr><th>` markup with no `<thead>` at all. See docs/accessibility-audit-2026-09.md.


## Navigation/IA audit update (2026-09)
Added missing global-search keywords — this page previously had none, relying on title-word matching only. See docs/navigation-audit-2026-09.md.


## Performance audit update (2026-09)
Added a `<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>` hint next to the existing font preconnects — this page loads KaTeX and/or Chart.js from jsdelivr with no early connection hint before this fix. See docs/performance-audit-2026-09.md.


## Accessibility re-audit update (2026-09-20)
This page had no `<footer>` element at all — went straight from `</main>` to its `<script>` tags, unlike every other page on the site. Added the standard sitewide footer block (`Decoherence Lab · AMO Toolkit · Saumitra Phatak · Purdue University`). See docs/accessibility-audit-2026-09-20.md.


## 3D visualization update (2026-09-28)
The four section spheres (`bloch-a`…`bloch-d`) are now rotatable in 3D via `js/orbit3d.js`. The sphere chrome is re-projected from 3D on view change (it used to be precomputed ellipses for one tilt), and the ensemble-average trail now stores 3D Bloch vectors and re-projects them every frame, so rotating carries the trail with it. The RK4 optical-Bloch integrator and all Γ/γ⊥/Δ parameters are untouched; default view (az 0, el = TILT) reproduces the original exactly. The small hero sphere stays fixed on purpose (it sits inside an aria-hidden decoration, where a focusable control would be an accessibility violation). Existing SVG aria-labels are kept, with rotate instructions appended.

## Pause control for looping animations (2026-09-28)
The one RK4 loop that drives all four sections and the hero sphere gets a pause button in the hero (next to the live-simulation badge) and one in each section header; all of them control the same loop. The existing reduced-motion branch (fixed still frames) is unchanged.

The loops now run through the shared `js/motion.js?v=1` (`AMOMotion.loop`), which does four things:
- **Pause and play.** A pause button (WCAG 2.2.2).
- **Offscreen.** The loop stops while its canvases are offscreen or the tab is hidden. They used to run forever.
- **Time.** Frames get a timestamp that doesn't advance while paused or offscreen, so simulations resume where they stopped.
- **Reduced motion.** Under `prefers-reduced-motion` the loop starts paused on a still frame, and the button can still play it.

The drawing code is unchanged. Only the self-scheduling `requestAnimationFrame` lines moved into the helper. This closes open item 3 of docs/3d-visualization-audit-2026-09-28.md.

## 2026-09-28 (overnight): symbols keep their case in uppercase labels
Sitewide fix in main.js/styles.css (see `docs/overnight-log.md` and CLAUDE.md "Case-safe symbols"). `text-transform: uppercase` had been turning symbols into different symbols. On this page 1 label rendered differently after the fix, e.g. "DETECTOR SIGNAL ΣZ(T) — OSCILLOSCOPE SWEEP" → "DETECTOR SIGNAL σz(t) — OSCILLOSCOPE SWEEP". No markup on the page changed apart from the cache version.

## 2026-11-14: citation check 2 + contrast pass 2
- Zurek 2003 now links the RMP DOI (the arXiv id pointed elsewhere).
- 2026-11-27: fixed a phone-width overflow (page was 493 px wide at 390 px): KaTeX's hidden MathML in scrolling tables escaped the scroller; `.katex { position: relative }` in styles.css v43. Found once the smoke test could render real KaTeX (vendored).
- 2026-12-06: controls added after an audit for missing "clarifying knobs": §03 Γ/Ω slider with the driven steady state marked on the sphere and a readout (underdamped Ω_Γ, or overdamped past Γ = 4Ω); §04 detuning-spread slider, Driven/Free-precession switch and a π-pulse echo at T that refocuses at 2T; §05 both knobs. Fixed two physics errors: the driven, damped vector settles at σz = −Γ²/(Γ²+2Ω²) (near the centre for Ω ≫ Γ), not "on the pole", and in §05 it spirals inward and up, not "down". Checked by simulation with the page's own equations (`test_clarifying_controls_2026_12_06`).
