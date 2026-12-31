# Overnight log

Newest entries at the bottom. Each overnight run appends one entry covering: date/time (UTC), items worked, commits, sources used, tests run, and anything left in progress or needing Saumitra.

---

## 2026-09-28 04:20 UTC — setup (interactive session, not an overnight run)
- **Created the overnight system:** `docs/overnight-runbook.md` (rules), `docs/overnight-backlog.md` (queue) and this log.
- **Added `tests/browser/smoke.js` + `tests/browser/chartstub.js`.** This is a reusable rendered-page smoke test: every page, dark/light at 1280 px, dark at 390 px, page and console errors, horizontal overflow, and an optional baseline comparison.
- **First smoke run against the current site.** It found no page or console errors on any of the 34 pages, but **12 pages overflow horizontally at 390 px**. That is now the top P0 item in the backlog.
- **Pushing.** Pushing from the Mac VM fails (the proxy returns 403 for github.com), so overnight commits stay local until Saumitra pushes.

## 2026-09-28 05:49–06:55 UTC — overnight run 1
- **Item: P0 horizontal overflow on phones.** Done: all 34 pages now fit at 390 px and 360 px, with KaTeX rendered and without. `smoke.js` against the HEAD baseline: 34 pages × 3 configs, new problems 0 (and 0 remaining overall).
  - **Method.** Rendered each page in the cloud with a local KaTeX copy routed in place of the CDN, because several overflows only appear once maths renders (lab-calculators, and most of the width on rydberg-calculator, dd-playground, polarimetry). Clipped candidate elements one at a time to find the real cause instead of guessing.
  - **Causes and fixes** (details in each page note):
    - 31 tables with no scroll wrapper on 11 pages: now in `<div class="table-scroll">`, which only scrolls below 900 px so desktop spacing is unchanged.
    - Grid columns stretched by wide content: `min-width:0` on `.two-col`/`.three-col`/`.side-by-side` children, `.katex-display` scrolls sideways.
    - Hidden `.tip` tooltips widening the page (cavity-qed): only laid out when shown, edge-aware, and no longer uppercased ("κ" had shown as "K").
    - Page-local layout: fixed-size Bloch canvases (dd-playground, rb87-vs-yb171), inline 2- and 3-column grids that never collapsed (rydberg-calculator, imaging-calculator), polarimetry grids, the laser-cooling repo card, a remote-entanglement slider.
  - **Found on the way, fixed: prices rendered as maths.** On psiquantum-vs-xanadu, qc-landscape and quantinuum-vs-ionq, KaTeX paired dollar signs ("$1B raise, … $7B") into italic maths, which also made psiquantum and qc-landscape wider than the screen at 1280 px. 95 amounts are now in `<span class="money">`; the auto-render call ignores `.money`/`.no-math`, and versus.js widgets are `no-math`.
  - **Checks.**
    - Formula tests OK 11; `node --check` on main.js/versus.js and every inline script; tag balance unchanged on all pages.
    - The Mac working tree was tarred and diffed against the tested cloud tree (identical).
    - 1280 px full-page screenshots of all 21 edited pages were compared with HEAD: only animation frames differ, except the 3 price pages, which got narrower/shorter as intended.
    - 390 px element screenshots (dark and light) of every fixed spot were reviewed.
  - **Cache.** main.js v=33, styles.css v=23 (all pages + 404), versus.js v=2.
- **New backlog items:**
  - Greek letters and units mangled by uppercase labels (P0, sitewide, e.g. γ/2π shown as Γ/2Π).
  - Keyboard access for `.tip` tooltips (P1).
- **Left alone.** paper-syllabus is briefly wider than the screen during the tab-switch animation (gone after it settles). It is transient and pre-existing, so no action was taken.


## 2026-09-28 08:48–09:40 UTC — overnight run 2
- **Lock.** Found `running 2026-09-28T05:48:55Z` (3 h old, so stale) and took it. No `.git/index.lock`. Working tree had only Saumitra's untracked `Claude outputs/*.png`, left alone.
- **Item: P0 Greek letters and units mangled by uppercase labels.** Done.
  - **Cause.** `text-transform: uppercase` on labels, `th`, `h5`, chip and card labels uppercases every character, so κ/2π showed as Κ/2Π, g₀ as G₀, mW/cm² as MW/CM² (megawatts), ms as MS, μK as ΜK, Cs-133 as CS-133, ⟨n⟩ as ⟨N⟩. KaTeX inside such labels was uppercased as well (rb-explorer's r_C and ε_gate headers, one formula on laser-cooling).
  - **Fix.** A block at the end of `js/main.js` (after the KaTeX render) wraps the tokens that must keep their case in `<span class="case-keep">`, only inside text whose computed style is uppercase; a MutationObserver handles text added later. Rules are in CLAUDE.md ("Case-safe symbols"). `styles.css`: `.case-keep, .katex { text-transform:none }`. Labels keep their look; the symbols are right.
  - **Result.** Rendered scan of every page (KaTeX served locally): 136 labels on 25 pages now display differently, all intended (before/after examples in each page note). Every token the pass kept, across all pages with tabs/accordions opened, was listed and reviewed: 115 distinct tokens, all symbols/units/elements, no ordinary words.
  - **Checks.** Formula tests OK 11; `node --check js/main.js`; HTML changed only in the cache version, so tag balance is unchanged. `smoke.js` against the HEAD baseline: 34 pages × 3 configs, new problems 0. Targeted Playwright run on 12 pages: no page errors, and zero mutations touching `.case-keep` over 1.5 s after load (no observer feedback loop, including animated pages). Screenshots reviewed: cavity-qed parameter table, tweezer-designer output cards, rb-explorer chips, mot-designer cards, rydberg cards, decoherence-lab panel label; dark and light at 1280 px and light at 390 px.
  - **Cache.** main.js v=34, styles.css v=24 (all pages + 404).
- **Noticed, not changed.** decoherence-lab: the oscilloscope panel is as tall as the Bloch sphere panel, leaving a large empty area under the trace at 1280 px (pre-existing layout).
- **Stranded git files after the commit.** `git commit` (d3f4bb4) succeeded but could not unlink `.git/HEAD.lock`, `.git/objects/maintenance.lock` or 71 `tmp_obj_*` files (the VM can't delete). A leftover `HEAD.lock` would block the next commit. Moved them into `.git/_to_delete/` as run 1 had done (names end `.run2` / `.git_objects_…`); `git fsck --connectivity-only` is clean. Added this step to the runbook (§4). Saumitra can empty `.git/_to_delete/` whenever convenient.
- **Item: P0 imaging-calculator η wording.** Done. The tooltip and alkali card now say their η ≈ 8% / 5% are totals (η_geo × QE × T), giving η_geo = 10.0% / 6.7% from the page's own formula (checked with a script). The tooltip anchor no longer wraps at 390 px (the bubble had been cut off at the right edge).
  - **Also fixed, same page (histogram preset notes).** Rb87 said EMCCD and then "sCMOS read noise": it now shows σ_bright = √(2·800 + 12²) ≈ 42 e⁻, which matches the preset. Yb171 called 556 nm the clock line with a higher scatter rate: corrected to the ¹S₀→³P₁ intercombination line (Γ/2π ≈ 182 kHz; 399 nm ≈ 29 MHz; clock 578 nm), source "¹⁷¹Yb Reference Data", arXiv:2509.04416 (preprint), Tables 8–10. Sr88's uncited "Ericsson/Ye-group" attribution became "Illustrative parameters".
  - **Checks.** Formula tests OK 11; inline scripts parse (the two JSON-LD blocks aren't JS); tag counts unchanged. `smoke.js --pages imaging-calculator` vs HEAD: 0 new problems. Playwright: all three presets load and show the new notes, no page errors; tooltip screenshots dark 1280 and light 390 reviewed.
  - **New backlog items.** P0: check the presets' "SNR~N → F>…" figures against the page's own fidelity code. Needs Saumitra: the Hood Lab callout's ~600 photons in 2 ms don't fit an 8% total η under a two-level scattering estimate (details in the backlog).
- **Item: P0 Oxford Ionics → IonQ.** Done. qc-landscape's Oxford Ionics card rewritten: part of IonQ since 17 Sep 2025 ([IonQ release](https://www.ionq.com/news/ionq-completes-acquisition-of-oxford-ionics-rapidly-accelerating-its-quantum)), EQC described, records cited with tags (company announcement July 2024: 99.97% 2Q / 99.9992% 1Q; arXiv:2510.17286 preprint: >99.99% 2Q without ground-state cooling). Dropped the unsourced "£30M Series A (2023)" and "⁴⁰Ca⁺ microwave-only >99.9%" lines. quantinuum-vs-ionq already correct. Checks: formula tests OK 11; tag counts unchanged apart from the 3 new links and 2 source tags; smoke (qc-landscape + imaging-calculator) 0 new problems; card screenshots dark/light 1280 and dark 390 reviewed.
- **Device link dropped** for ~5 min around 09:20 UTC (the Mac didn't respond); nothing was mid-edit. Resumed at 09:29.
- **Item: P0 cream canvases in dark theme, part 1 (dd-playground).** A rendered scan found 18 such canvases on 11 pages (list now in the backlog item). Fixed the two named in the 3D audit, dd-playground's FID/CPMG spheres: theme palette picked per frame, repaint on theme toggle (works while paused / reduced motion), canvas CSS background `var(--bg-card)`. Light theme unchanged. Checks: formula tests OK 11; inline scripts parse; tag counts unchanged; smoke (dd-playground) 0 new problems; screenshots dark/light 1280 and dark 390 reduced-motion, plus a theme toggle on a paused frame, reviewed.
- **Item: cream canvases, part 2 (rb87-vs-yb171).** The two schematic dephasing spheres now follow the theme (dark is the site default, so this was the common view). They also had no pause control and a forever `requestAnimationFrame` loop: now `AMOMotion.loop` with a Pause button, offscreen stop and a reduced-motion still frame. Checks: inline scripts parse, tag counts unchanged, smoke (rb87-vs-yb171) 0 new problems; Playwright: pause button present (starts "Play" under reduced motion), label advances while playing and holds under reduced motion, theme toggle repaints; screenshots dark 1280 and light 390 reviewed.
- **End of run 2.** Commits: d3f4bb4 (case-safe symbols), f9f1036 (imaging η + preset notes), 3a025a1 (Oxford Ionics), c464324 (dd-playground canvases), 69e5569 (rb87-vs-yb171 canvases + pause), plus this log commit. `git push` failed as expected (proxy 403); main is ahead of origin by these commits plus run 1's. Stranded git lock/tmp files from each commit were moved into `.git/_to_delete/`.
- **Next up.** Remaining cream canvases (learn-quantum ×6 first: the Rabi sphere is named in the 3D audit; then mot-designer and the 7 single-canvas pages), then the new P0 on imaging-calculator's preset SNR/fidelity figures, the stale-number sweep and llms.txt.

## 2026-09-28 09:49–11:10 UTC — overnight run 3
- **Lock.** Found `free 2026-09-28T09:33:04Z` and took it; refreshed it during the run so the 10:49 run would see it as live. No `.git/index.lock`. Working tree had only Saumitra's untracked `Claude outputs/*.png`, left alone. Formula tests green at start (OK 11); OK 16 at the end (5 new tests, none edited).
- **P0 imaging-calculator histogram presets** (f59dd78, 27fcaac). The notes' SNR/F figures now come from the page's own code (Rb87 16.8, Yb171 29.3, Sr88 16.1; Marginal 1.6 and F = 87.75%, button relabelled). Unsourced "Kaufman-group style … F>99.99% routinely" dropped; Sr88 cites a measured benchmark, Covey et al., PRL 122, 173201 (2019) / arXiv:1811.06014 (imaging fidelity 0.99991(1), survival 0.99932(8), ⁸⁸Sr on 461 nm). Follow-up: `normCDF` floored tails at 10⁻¹⁶, so P_miss/P_false showed 0.0000% and θ_opt wandered (Sr88 519 vs 293.7 e⁻); now an erfc-based `normTail` (checked vs Python `math.erfc`, rel. err ≤ 1.2×10⁻⁷ from x = −3 to 26), scientific notation for tiny values, 390 px card layout fixed. Test `test_imaging_histogram_presets_match_notes` (mutation-checked: a wrong SNR in a note fails it).
- **P0 cream canvases, finished** (b81b9bc, 098cee9, 09e6c71, 799e6a6, 28f3be6): all remaining canvases (learn-quantum ×6 + its 3 section spheres, mot-designer, cooling-simulator, laser-locking, rb-explorer, zernike, fidelity-budget, imaging-calculator, vacuum-systems). New shared `js/canvas-ink.js` (`AMOInk.wrap(ctx)` maps light inks to dark ones as they're set; learn-quantum has the same inline as `LQ_INK`); documented in CLAUDE.md. Five forever `requestAnimationFrame` loops without a pause control moved to `AMOMotion.loop`. Physics/content bugs found on the way, all fixed and recorded in the page notes:
  - **cooling-simulator: live temperature was 2× the Doppler result** (T_D(1+s+x²)/(2|δ|) instead of /(4|δ|); disagreed with the page's own Doppler chart). Defaults now 157 μK = 1.25 T_D. Test added.
  - **mot-designer: the 3D MOT label disagreed with the σ card** (100 μm vs 58 μm: T_D vs T_MOT and a clamped drawing size); the card's formula line said T_D while its code uses T_MOT. Test added.
  - **imaging-calculator §06 preview showed F_det = 0.00% at the defaults**: background rate used as counts, no background in atom-present shots, read-noise variance added to the Poisson mean, EMCCD read noise not divided by gain. Rebuilt on the calculator's own counts with an EMCCD gain-register model (Basden, Haniff & Mackay, MNRAS 345, 985 (2003), arXiv:astro-ph/0307305), exact θ/P_miss/P_false on the integer grid, checked against 2×10⁵-shot Monte Carlo (TV distance ≤ 0.03, EMCCD variance 2λ). Test added.
  - Invisible labels drawn in the paper colour (MZI phase plate, P₁ trace axis, GS arrowheads, RB axes, laser-lock trace, cooling axis); overlapping labels (laser-lock, fidelity waterfall on phones, imaging legend at 390 px); a blank P₁ trace under reduced motion; the Rydberg Z₂ array overflowing its canvas; vacuum molecules mostly off-canvas at dpr 2; "300000 mK" readout; truncated waterfall labels.
- **P0 stale-number sweep** (0a0599c): 99 mapped groups (home/start-here said the map had 100+), 27 companies & labs (was 25+), 6 platforms (home said 7), home fallback 31 tools (was 28). Test `test_hand_typed_counts_match_content` recomputes each count from its page.
- **P0 llms.txt / llms-full.txt** (02ce171): interactive-figures sections, counts, date; llms-full's MOT capture velocity formula now matches the page (|Δ|/k). **Also fixed: cooling-simulator's Sisyphus scaling** T ∝ U₀²/E_r → k_BT ~ U₀ ∝ I/|δ| (Cohen-Tannoudji, Rev. Mod. Phys. 70, 707 (1998)).
- **Checks per item:** formula tests; `node --check` on touched JS and every inline script; tag counts vs HEAD (only intended `<script>` additions); `smoke.js` vs baseline (full 34-page run against d613a47 after the canvas work: 0 new problems, 0 pre-existing); targeted Playwright per page (corner pixels/CSS per theme, animating vs paused, reduced-motion start state, theme toggle and drag repaint while paused, slider responses, 390 px overflow) with screenshots reviewed; KaTeX rendered locally for the Sisyphus formula.
- **Needs Saumitra (added):** fidelity-budget's Doppler term uses a single-photon k (480 nm for Rb), so it dominates the default budget at 0.16; for counter-propagating two-photon excitation |k₁ − k₂| would make it ≈ 7× smaller. Details in the backlog. Hood Lab ~600-photon callout still open.
- **Stranded git files** after each commit (HEAD.lock, maintenance.lock, tmp_obj_*) were moved into `.git/_to_delete/` (names end `run3-HHMMSS` / `.git_objects_…`); `git fsck --connectivity-only` clean each time.
- **P1 symbol tooltips for keyboard and touch** (59a142b): the 23 `.tip[data-tip]` symbols (cavity-qed, imaging-calculator, lab-calculators) are focusable, carry their text as `aria-describedby`, pin open on tap/click, close on a second tap / tap elsewhere / Esc, and hide on Esc while focused; a tip inside a `<label>` stays open when the tap focuses the input; alignment uses the first line box. Cache bump main.js v=35, styles.css v=25 on all 34 HTML files (diff checked: only the version strings changed). `smoke.js` all 34 pages vs HEAD: 0 new problems; Playwright keyboard/touch/Esc checks and a 390 px screenshot.
- **Push:** tried `git push` once at the end (see summary); commits stay local for Saumitra if it fails.
- **Next up:** P1 Chart.js dark-theme audit (incl. the cream `#faf5e9` tooltip backgrounds on 9 pages), keyboard access for canvas/SVG interactives, print stylesheet, section search, shared-element transitions; then P2 features. Needs Saumitra: fidelity-budget Doppler k, Hood Lab photon count.

## 2026-09-29 00:05 UTC — interactive session (Saumitra said "continue")
- **Lock.** Took it (`running 2026-09-29T00:05:45Z`) and released it at the end, so tonight's 22:48 MT run starts normally. The tree was clean apart from Saumitra's own commit 805cf00 (`Claude outputs/` screenshots).
- **P2 Rydberg Blockade Lab: 3D blockade spheres.** New `js/rydberg3d.js` (`AMO3D.blockadeArray`) plus a card on rydberg-calculator.
  - It uses the page's own R_b and spacing, with three geometries (square, triangular, two layers).
  - Click or [ / ] moves the excitation.
  - The table shows U/ℏΩ = (R_b/d)⁶ and ε ≈ (d/R_b)¹² per neighbour shell.
  - No new external facts, so no new sources; the formulas are the page's own.
  - Tests: formula tests OK 16; `node --check` on the JS and inline scripts; open/close tag counts balanced; `smoke.js` vs baseline showed 0 new problems; targeted Playwright in both themes at 1280 and 390 px, with geometry toggles, click, keys, drag and slider extremes; screenshots reviewed.
- **Next up:** unchanged; P1 first (Chart.js dark-theme audit, keyboard access, print stylesheet, section search, shared-element transitions), then P2 (Zernike 3D surface next).
- **P2 Zernike 3D surfaces, plus two real bugs** (see `docs/page-notes/zernike.md`).
  - **Bug: the PSF and SLM far-field panels showed FFT noise around the Nyquist bin**, from a double fftshift. Now centred on zero frequency, with 512-point padding and fields labelled ±16 λ/D.
  - **Bug: piston lowered the Maréchal Strehl.** σ is now taken about the mean (Mahajan, JOSA 73, 860 (1983)).
  - **New:** `js/surface3d.js` (`AMO3D.surface`) shows W and the PSF in 3D, giving the sampled peak I/I₀ next to the Maréchal estimate.
  - **llms-full.txt:** fixed the Strehl formula and the SLM/Gouy line.
  - **Tests:** formula tests OK 17 (1 new, mutation-checked); `smoke.js` 0 new problems; Playwright checks as in the page note.
- **P1 Chart.js dark-theme audit** (main.js v36, sitewide cache bump on all 34 HTML files).
  - **Method.** Rendered all 57 charts on 23 pages with the real Chart.js 4.4.3. It came from the GitHub release tarball; npm and the CDNs are blocked here, and SRI attributes were stripped only in the test server. Screenshots were taken in both themes, before and after.
  - **Problems found:**
    - dark legend/tick text (`#22190f`, `#5c503c`) unreadable on the dark card;
    - near-black grids (`#1e293b`) drawn over the cream paper;
    - cream tooltips in the dark theme.
  - **Fix.** `AMOChartInk` at the end of main.js wraps each chart's 2D context and maps known inks for the current theme (both directions); data colours are untouched and a theme toggle re-renders every chart.
  - **Before/after review.** Every chart now reads in both themes. Two charts that are empty until the user computes (dd-playground c0, imaging-calculator c0) are empty in the baseline too.
- **qc-landscape.**
  - The qubit-race canvas had invisible labels in both themes (cream text on a cream fill) and blanked on resize. It is now theme-aware.
  - Its dashed "FTQC target" at 10⁶ contradicted the caption's "order 10⁷". RSA-2048 now cites both Gidney & Ekerå 2021 (~2×10⁷ qubits, 8 h) and Gidney 2025 (arXiv:2505.15917, preprint: <10⁶ qubits, <1 week).
  - llms-full.txt updated to match.
- **Cream canvases, round 2, and forever loops.**
  - **Method.** A rendered scan of every canvas in both themes (pixel brightness, all tabs opened) found 6 canvases still cream in the dark theme. Run 3's list only covered `#faf5e9`; these use `#f2ead9`/`#efe7d6`:
    - lab-calculators `eom_canvas`;
    - lab-techniques `fiberCouplingCanvas` and `aomCanvas`;
    - laser-cooling `phononLadderCanvas` and `sisyphusCanvas`;
    - rydberg-calculator `blockadeCanvas`.
  - **Fix.** `canvas-ink.js` v2 maps those creams; the 7 existing pages were bumped to v2. The 5 animated canvases also moved from forever rAF loops to `AMOMotion.loop`. Invisible cream labels were fixed ("lens"; rydberg's "BLOCKADE ACTIVE").
  - **Tests.** Screenshots in both themes reviewed; `smoke.js` 0 new problems on the touched pages. The other flagged canvases are data colour maps (Zernike RdBu/inferno), left as they are.
  - **Still open (backlog):** forever loops without pause on atom-library (pulse), lab-calculators (Gaussian-beam dot), polarimetry (2 loops), qc-landscape (to check).
- **Forever loops, finished.**
  - lab-calculators (Gaussian-beam dot) and polarimetry (2 E-field canvases) now use `AMOMotion.loop`, with one loop per canvas and the frame swapped on recompute.
  - Two decorative loops (atom-library tile glow, qc-landscape hero network) now stop after 5 s and don't run under reduced motion.
  - **Tests.** Playwright checked animating vs paused, reduced-motion start state, and the tiles and hero still after 5.6 s. `smoke.js` found one new overflow (the polarimetry pause row landed inside a flex row); fixed by anchoring the button below the row, then 0 new problems.
  - A `requestAnimationFrame` grep now finds no forever loop without a pause control or a time limit on any page. The shared `js/*3d.js` helpers either have their own pause controls or animate only while dragging.
- **P2 fidelity-budget what-if** (part of "animated error waterfall": clicking a source zeroes it to show what fixing it would buy). The budget table has a "Set to 0" / "Restore" column; every readout follows, and a note compares against the all-sources budget. Page formulas only. Tests: Playwright toggles in both themes and at 390 px; `smoke.js` 0 new problems.

## 2026-09-29 01:15 UTC: chapter navigation for tabbed pages (interactive, Saumitra's request)
- **Problem (Saumitra).** Pages with main-content tabs don't make clear that more content is hidden in the other tabs, and the Page Playbook overshadows the start of the page.
- **Measured before the fix.** The tab rows sat 1,251–2,291 px down on desktop and up to 3,291 px on phones, after the Playbook card and the route-panel. The route-cards described the tabs but were not clickable. Chapters ran 1,400–7,500 px with no reminder of the other chapters and no "next".
- **Built:** `AMOChapters` (main.js v37, styles.css v26, sitewide bump on 34 files):
  - a pinned chapter bar with an n / N counter;
  - a Previous/Next pager at the end of every chapter;
  - route-cards / path steps / stage pills now open chapters (on phones they become a compact 2-column contents list);
  - an automatic chips strip on pages with no index;
  - `#ch-…` deep links, and `#id` inside a hidden chapter opens it (also from in-page links);
  - Page Playbook turned into a slim two-line note on every page.
- **Pages:** lab-techniques, lab-calculators, cooling-simulator, zernike, paper-syllabus, laser-locking, polarimetry.
- **Result.** On phones the lab-techniques tab row moved up from 2,202 px to 1,258 px; lab-calculators from 2,338 to 1,541; laser-locking from 2,349 to 2,160.
- **Tests:**
  - Playwright on all 7 pages, dark 1280 and light 390: sticky at 64 px, tab-click scroll, pager, cards, strip, keyboard, deep links, hash;
  - `smoke.js`, all 34 pages vs HEAD: 0 new problems;
  - formula tests OK 17; inline scripts parse and tags are balanced on every touched page.
- **Recorded:** principle §8 added to `docs/site-philosophy.md`; CLAUDE.md updated.

## 2026-09-29 (morning, interactive): atom-library reorganized around a Periodic Table Explorer
- **Built:** new `js/atom-explorer.js`, with the page restructured around it (details in `docs/page-notes/atom-library.md`). It adds:
  - the table, with the selected-element summary in the table's own gap;
  - 8 "Colour by" lenses, each with a physics caption and a text list of values;
  - an inspector holding the revived level diagram, notes, data sheets and groups;
  - compare mode with isotope pickers;
  - a link from the data table into the explorer.
- **Fixed on the way:**
  - clicking an atom tile threw an error (the level-diagram panel's markup was missing);
  - ⁴⁰K hyperfine splitting was missing from the table (1.286 GHz, Arimondo et al. RMP 1977);
  - the "¹⁹K" typo.
- **Tests:** formula tests OK 17; `smoke.js` 0 new problems; Playwright interaction checks in both themes and on phones.
- **Note:** there are no overnight-run commits after 9fbec4a. This morning the lock still read "running 2026-09-29T01:38:29Z" from the interactive session; it is older than 55 min, so a run should have treated it as stale. Check the scheduled task's run history (the Mac may have been asleep).

## 2026-09-29 13:14 UTC: overnight run (late firing; scheduled 11:48 UTC)
- **Lock** was free (`free 2026-09-29T12:48:05Z`); took it. Tree clean apart from Saumitra's `Claude outputs/`. Formula tests OK 17 at start.
- **P1 Shared-element page transitions: done.** Clicking a card icon (home tool cards, home intent cards, start-here see-also cards) now flies that icon into the next page's hero icon; going back flies it home.
  - `initPageTransitions` in main.js: the clicked icon is named `amo-tool-icon` in `pageswap`, its twin in `pagereveal`, both only when on screen and showing the same glyph; names are cleared when the transition ends. A one-shot `sessionStorage` note (`amo-vt-icon`) carries the glyph. The hero icon is the leading emoji of the first text before the hero `<h1>`, wrapped on demand; emoji and label stay in one inline run so flex badges wrap exactly as before (checked: first- and last-letter positions identical on all 32 pages at 1280 and 390 px).
  - styles.css: group timing (420 ms, site curve) and `:only-child` rules so a one-sided icon leaves/arrives like the page around it.
  - **Icon consistency fixes** found by a scan of every hero vs `NAV`: laser-cooling ❄️→🧊 and cooling-simulator 🌡️→❄️ (NAV + heroes now match home and start-here; 🌡️ had been shared with tof-calculator), dd-playground 💡→🛡️, rb-explorer label gained 📈, google-vs-ibm 🔗→🖥️, psiquantum-vs-xanadu 🔗→💡, learn-quantum ⚛️→🔵. All 32 heroes now equal their NAV icon.
  - **Note: Saumitra committed f48dbf1 ("...") at 13:18 UTC while this run was mid-item.** It swept up this run's first draft (main.js/styles.css v38, 4 icon fixes) and was pushed. The draft made the emoji its own flex item, which on phones changed how two-line eyebrows wrap (seen in a 390 px screenshot). This run's commit fixes that and bumps `main.js` to v39 (styles.css stays v27) so cached v38 copies refresh.
  - **Tests:** formula tests OK 17; `node --check` main.js and inline scripts of touched pages; tag counts unchanged; `smoke.js` vs HEAD baseline: 34 pages × 3 configs, 0 new problems. Targeted Playwright (dark 1280, light 390 touch): forward morph home → mot-designer / cooling-simulator (pseudo-elements `::view-transition-group(amo-tool-icon)` present, old + new), back navigation (card icon named), tool → start-here (hero icon exits alone, no error), start-here see-also → laser-cooling, reduced motion (no transition, no names, no stale note), names cleared after every transition. Mid-transition frames frozen at 90/200 ms and reviewed.
  - No external facts, so no sources.
- **Needs Saumitra (added):** Quantum section numbering disagrees (heroes/home vs start-here vs learn-quantum's "Quantum 01"); 💡 and 🔗 are each shared by two tools in NAV.
- **P1 keyboard access, part 1: lattice lab (google-vs-ibm): done.** `js/vs-lattice.js` v2: each patch is a tab stop; arrow keys move a focus ring to the nearest qubit in that direction, Enter/Space picks, Esc clears, Home/End. The live message names the qubit. Checked in node that arrow keys reach every qubit from every qubit on both patches, and in Playwright (dark 1280, light 390 with reduced motion) that keyboard routes match mouse routes, the ring only shows for keyboard focus, and nothing overflows; screenshots reviewed. `smoke.js` on the page: 0 new problems. Built in the cloud copy and copied over in one step (to keep the working-tree window short while Saumitra was committing).
- **P1 keyboard access, part 2: time tower (paper-syllabus): done.** `js/syllabus3d.js` v2: ] / [ step through the papers in year order (filter-aware) with ring, pinned card and an aria-live line; Enter opens the note in the list; Esc closes. Also fixed: a pinned card no longer stays behind when the tower turns. Playwright in both themes (390 px with reduced motion): 55 steps cover all papers in year order, Enter lands on the right card, Keystone filter gives 11; screenshots reviewed; `smoke.js` 0 new problems.
- **P1 keyboard access, part 3: constellation (start-here): done.** `js/sitemap3d.js` v2, same pattern as the tower: ] / [ step through the pages (or the chosen path), aria-live line, Enter opens the page, Esc closes; the pinned card follows its star when turned. Playwright both themes (390 px reduced motion): all 31 pages reachable, path chip limits to its steps, Enter navigates; screenshot reviewed; `smoke.js` 0 new problems.
- **P1 keyboard access, part 4: globes (amo-groups, qc-landscape): done.** `js/globe3d.js` v2: ] / [ step through the markers west → east, turning the globe to each and pinning its card, with an aria-live line; Enter opens a single entry (the page's own onPick) or moves focus into a cluster list; Esc closes (also from inside the list). The pinned card now follows its marker while turning. Also fixed amo-groups' "1 groups" marker title. Playwright both themes (390 px reduced motion): all 50 / 20 places reachable, Enter opened the right group panel / company card; screenshots reviewed; `smoke.js` 0 new problems. This finishes the P1 keyboard-access item.
- **New P0 for the next run:** amo-groups' "Andersen Group" entry has Halina Rubinsztein-Dunlop (UQ) as PI; needs checking against the groups' own pages.
- **P0 amo-groups "Andersen Group": done.** The entry was the University of Queensland BEC Laboratory mislabelled with Mikkel Andersen's name (his group is at Otago); its link host no longer resolves. Renamed to "UQ BEC Laboratory" (Tyler Neely & Halina Rubinsztein-Dunlop), link https://www.uq-bec.org/, focus limited to what the sources support, paper year 2017 (Crossref). Sources: uq-bec.org (via search listing; the site blocks fetching), https://about.uq.edu.au/experts/60, https://www.otago.ac.nz/physics/staff/mikkelandersen, https://api.crossref.org/works/10.1088/2040-8978/19/1/013001. Rendered check: the panel shows the new name, PIs and both links; formula tests OK 17. New P2: add Otago's Andersen group.
- **Wrap-up (about 14:05 UTC).** Six commits this run: 924468f (shared-element transitions + hero icon fixes), 14ffc7d (lattice lab keyboard), f258f5b (time tower keyboard), 467bb2d (constellation keyboard), 23e35ab (globes keyboard), 2adeee1 (UQ BEC Laboratory entry), plus this log line. `git push` from the Mac VM failed as expected (proxy 403), so the commits are local and ready for Saumitra to push. Stranded `HEAD.lock` / `maintenance.lock` / `tmp_obj_*` files from each commit were moved to `.git/_to_delete/` (suffixes `run0929b*`); `git fsck --connectivity-only` is clean. Stopped here rather than starting the print stylesheet or section search, because both change main.js/styles.css sitewide and Saumitra was committing in the same tree this morning.
- **Next up:** P1 print stylesheet, P1 section search, P1 glossary hovercards; then P2 (Otago Andersen group, velocity-space flow, Poincaré trajectory, …). Needs Saumitra: Quantum section numbering, shared NAV icons (💡, 🔗), fidelity-budget Doppler k, Hood Lab photon count.

## 2026-10-26 03:16 UTC: overnight run
- **Lock** was free (`free 2026-09-29T13:46:45Z`; no runs had happened for four weeks); took it. Tree clean at start, formula tests OK 17. No open P0, so took the first P1: **print stylesheet**.
- **It was a bug, not polish.** Rendering `page.pdf()` of the committed site showed printed pages almost empty: every `.anim-in` block not yet scrolled into view stays at opacity 0 in print. cavity-qed printed 296 words on 6 pages, lab-techniques 263 words on 29, home 33. The default dark theme also printed grey (`#94a3b8`) text, and Chart.js charts in closed chapters printed blank.
- **Built (3ed2ff2; main.js v40, styles.css v28, motion.js v2):**
  - print CSS: all `.anim-in`, accordions, tab/chapter panels and the page-local collapsibles show; paper tokens for the dark theme; nav, topic-nav, pause/export buttons and orbit hints hidden; the Cite-this-page panel prints; canvases keep their drawn aspect (≤ 11 cm, letterboxed); URLs after external links; break rules; no full-height home hero;
  - `AMOPrint` in main.js (before/afterprint): light theme during the print, so AMOInk canvases and charts repaint in paper inks; "Chapter n of N · Title" and tab labels; `<details>` opened; a source line with the address (calculator inputs ride in the query string) and date; every chart fitted to its container (closed panels shown only for the instant of measuring) and capped at 680 CSS px, drawn synchronously; `amo:print` event; still-blank 2D canvases replaced by a one-line note;
  - motion.js: each loop draws a frame on `amo:print`, so canvases that never came on screen print.
- **Result:** cavity-qed now prints 1,726 words (10 pages), lab-techniques 6,186 (30), qc-landscape 6,108, home 2,121. All charts in cooling-simulator's and laser-locking's closed chapters print. Remaining notes in place of figures: zernike 3D surface + 4 Gerchberg–Saxton canvases, polarimetry simulation canvas (they draw only on chapter open / button press; new backlog item).
- **Another task was editing at the same time.** From about 03:26 UTC the daily science audit (`docs/science-audit-2026-10-26.md`, uncommitted) edited google-vs-ibm, psiquantum-vs-xanadu, qc-landscape, quantinuum-vs-ionq and their page notes. This run did not touch, stage or commit those files, so those four pages still reference main.js v39 / styles.css v27 (backlog item added). Smoke and print tests used the HEAD copies of those four pages.
- **Tests:** formula tests OK 17; `node --check` main.js and motion.js; the 30 bumped HTML files differ only in version strings (diff-checked); `smoke.js` 34 pages × 3 configs vs HEAD baseline: 0 new problems. Playwright with the real Chart.js 4.4.3 and KaTeX 0.16.11 (GitHub release tarballs): `page.pdf()` of 13 pages (dark, light, 390 px + reduced motion), PDFs rendered with `pdftoppm` and reviewed; a hidden-content scan in print media on all 34 pages; a blank-canvas scan; after-print checks (dark theme restored, no `print-blank` left, labels hidden on screen, a closed chapter's chart still draws at 568×280 when opened, no page errors).
- **Found, not fixed (backlog P0):** zernike's single-mode map is squashed to a 2:1 ellipse on screen by the global 280 px canvas cap.
- No external facts were added, so no sources.
- Stranded `HEAD.lock`, `maintenance.lock` and 39 `tmp_obj_*` from the commit moved to `.git/_to_delete/` (suffix `run1026a`); `git fsck --connectivity-only` clean.
- **P0 squashed canvases: done.** A scan of every canvas in every chapter on all 33 pages (CSS box aspect vs bitmap aspect, 1280 px dark and 390 px light) found two: zernike's square maps (single-mode map 580×280 for a 180×180 bitmap, SLM maps 377×280), squashed by the sitewide 280 px canvas cap, now centred squares ≤ 320 px; and cooling-simulator's velocity histogram (560 px bitmap stretched over 1,195 px), now sized from the canvas itself with a `ResizeObserver`. Tests: tag counts unchanged, inline scripts parse, formula tests OK 17, screenshots reviewed (both themes), `smoke.js` 0 new problems on both pages.
- **Wrap-up (about 04:00 UTC).** Commits: 3ed2ff2 (print), 3071e5b (log/backlog), 3f65e9b (squashed canvases), plus this line. `git push` from the Mac VM failed as expected (proxy 403); the commits are local for Saumitra to push. The daily audit's edits (four industry pages, their notes, `docs/science-audit-2026-10-26.md`) were still uncommitted at the end and were left alone. Stranded git files moved to `.git/_to_delete/` (suffixes `run1026a`–`run1026d`).
- **Next up:** cache bump for the four industry pages once the audit lands; print figures that draw only on chapter open; P1 section search; P1 glossary hovercards; then P2.

## 2026-11-13: physics audit after a reader report (interactive session with Saumitra)
- **Trigger:** a reader (Mariam, PhD student) reported that tweezer-designer's waist looked like the Airy FWHM, a diameter. Confirmed: `w0 = 0.52·λ/NA` is the Airy FWHM diameter. Fixed to the matched-Gaussian 1/e² radius (√2/π)λ/NA ≈ 0.45λ/NA, with the counter-rotating term added to U₀ and Γ_sc.
- **Then a full audit:** five parallel read-only reviews over all calculator pages and `llms-full.txt`, each finding re-checked numerically before editing. About 100 fixes across 24 pages + llms-full; details in each page's notes under "2026-11-13: physics audit". Biggest number-changing ones: imaging-calculator scattering rate 2π; release-recapture depth ×2; lab-calculators recoil frequency (10³⁴) and lifetime 2π; cavity-qed Purcell/β double-counted; rb87-vs-yb171 Yb Zeeman slope 3.4× (crossover 0.65 G, conclusion reversed at 1 G); laser-cooling ⟨n⟩ limits missing α; cooling-simulator force sign; rb-explorer curves above 1; dd-playground N = 256 integration artefact (199× → 44.8×); vacuum-systems lifetimes ~10× and mean free paths ~150×; learn-quantum surface-code numbers.
- **Removed:** two cavity-qed reference rows (Vuletic 2010, "Thompson Princeton 2013 Sr-88") whose numbers were inconsistent and untraceable.
- **Not touched:** the four industry pages with someone else's uncommitted edits (google-vs-ibm, psiquantum-vs-xanadu, qc-landscape, quantinuum-vs-ionq).
- **Tests:** formula tests OK 18 (new `test_physics_audit_2026_11`); `node --check` on every inline script of the 24 pages and tweezer3d.js; tag balance unchanged except the two deliberately removed table rows (balanced); `smoke.js` 24 pages × 3 configs vs HEAD baseline: 0 new problems; spot checks in Playwright of the changed outputs (tweezer w₀ 0.70 μm at 850 nm/NA 0.55, R_max 1.9×10⁷/s, F_P 9.42, N = 256 → 44.79×, τ(10⁻¹⁰ mbar) 4.8 min).
- **Needs Saumitra:** Hood Lab callouts on imaging-calculator (Rb+Cs at 780 nm? "685 nm gray molasses" for Cs); laser-cooling cites Eq. 39 of Phatak et al., whose arXiv HTML has no Γ/ν factor and goes negative at Δ = −Γ/2 (check the paper); still-open fidelity-budget Doppler k convention and the ~600-photon callout.
- Sources used for new facts: Grimm, Weidemüller & Ovchinnikov 2000; Black 2001; Cywiński et al., PRB 77, 174509 (2008); Li et al., PRA 67, 052502 (2003); Jandura & Pupillo, Quantum 6, 712 (2022); Arpornthip, Sackett & Hughes 2012; Crossref records for the corrected citations (Hutzler NJP 2017, Kaufman 2014, Biercuk 2009, Hofmann 2012, Moehring 2007, Stephenson 2020, Gaëtan 2009, RMP 70/74 Nobel lectures, Anderson 1995).
- **Later the same day ("keep improving"):** 1e35561 cache-bumped the four industry pages (their edits were committed in 759b01a). Then:
  - **Section search** (main.js v41 / styles.css v29): search now lists sections ("§ Gray Molasses Cooling · Single-atom Cooling Guide") from a generated `js/search-sections.js` (456 entries, 46 KB, loaded on first search). Links use `#s-<slug>` from the heading text; `AMOSections.go()` opens the chapter, tab or accordion and scrolls with a brief highlight. Builder: `tests/browser/build-section-index.js`. Test `test_section_search_index`.
  - **Print:** found with a real-Chart.js print probe (Chart.js 4.4.3 from its GitHub release, SRI stripped in the test only): the fidelity-budget waterfall printed empty (its theme repaint was on the next animation frame), and the zernike atlas/3D surface and polarimetry E-field never drew in unopened chapters. All now draw synchronously on `amo:print`.
  - **release-recapture** runs its default simulation on load and uses a 150 μs window (μs units); phone overflow fixed.
  - Tests: formula tests OK 19; smoke 34 pages × 3 configs vs HEAD: 0 new problems.
  - **remote-entanglement link simulator** (P2 "Barrett–Kok timeline"): attempts → losses → heralds, slow motion and real-time Monte Carlo of the calculator's own η and scheme; measured p agrees with the calculator to within its √N error.

## 2026-11-14: magic states, distillation and cultivation (interactive, from Saumitra's notes + whiteboard sketch)
- **learn-quantum `#magic`** (new topic 15; NAV.learn entry, main.js v42): Gottesman–Knill paradox, Clifford vs T-teleportation circuits, {H,S} vs {H,T} random-walk Bloch demo, magic states / |T⟩ symmetry / R gates / synthesis cost, simulator-cost readout, distillation-vs-cultivation table.
- **remote-entanglement `#distillation`**: Bell-pair distillation explained, drawn and computed (Bennett et al. 1996 recurrence).
- **google-vs-ibm**: corrected the Science cultivation paper's title/authors (Rosenfeld et al.; Crossref) and fidelity wording.
- llms.txt / llms-full.txt (also fixed the remote-entanglement Bell state there to Ψ±), CLAUDE.md topic table, start-here card, search index rebuilt (458).
- Sources checked via arXiv/Crossref: Gidney–Shutty–Jones 2409.17595; Science aee7961; Bennett PRL 76, 722; Deutsch PRL 77, 2818; Bravyi–Kitaev PRA 71, 022316; Aaronson–Gottesman PRA 70, 052328; Bravyi–Gosset PRL 116, 250501. One correction to the brief: "cultivation's ceiling ≈ 99.99%" is the experiment's lower bound; simulations reach 2×10⁻⁹.
- **Explainer sweep ("add such exciting things and explanations"):** six interactive explainers, each computed from its page's own model and parameters:
  - tweezer-designer: Airy vs matched-Gaussian vs FWHM-as-radius focal profiles and images (why w₀ = 0.45λ/NA);
  - cavity-qed: transmission spectrum from the calculator's g₀, κ, γ (Purcell dip → vacuum Rabi splitting), atom-position slider;
  - polarimetry: waveplate trajectories on the Poincaré sphere (λ/4 figure-eight, λ/2 double loop), page's Mueller convention;
  - absorption-imaging: simulated noisy OD image as a 3D surface, peak SNR vs recovered atom number;
  - mot-designer: restoring force across the trap vs the linear spring κ (and a corrected lab tip: capture velocity grows with |Δ|);
  - learn-quantum: CHSH game (75% classical vs 85.4% quantum), with the no-signalling point.
  - Test `test_explainer_sweep_2026_11` re-derives each figure's key relation (same-power peak ratio, t(0) = 1/(1+C), MOT slope = −κ, retarder rows, OD sum = N).

- **Explainer sweep 2 ("do more"):** four more, again computed from each page's own inputs:
  - laser-locking (PDH tab): reflected-carrier circle, RF beat at Ω vs the local oscillator, and the full error signal with sideband features (Black 2001);
  - laser-cooling: sideband thermometry, red/blue = ⟨n⟩/(⟨n⟩+1) from the Lamb-Dicke calculator's η and ν (Monroe 1995; Kaufman, Lester & Regal 2012);
  - vacuum-systems: conductance-limited pumping (aperture + long tube in series with the pump; Pfeiffer Know-How §1.2.8);
  - rydberg-calculator: exact two-atom dynamics with the calculator's Ω and U(r): independent flopping → √2-faster |gg⟩↔|W⟩; max P(rr) → ½(Ω/U)².
  - Test `test_explainer_sweep_2026_11b` (RK4 cross-check of the blockade solver, thermal sideband ratio, conductance example, PDH large-Ω limit).
- **Explainer sweep 3:** learn-quantum teleportation card (four outcomes, Bob's average = maximally mixed until the bits arrive) and repetition-code playground (syndromes, minimum-weight decoding, p_L crossing at 50% with Monte Carlo); tof-calculator thermal-vs-condensate expansion (aspect → 1 vs inversion, Castin–Dum). Test `test_explainer_sweep_2026_11c`.

## 2026-11-14 (later): citation check and readability pass ("fact checks and making the website prettier")
- **Citation check.** Extracted all 140 DOI links with their labels and checked the suspicious ones. Crossref fetches were refused in this session (permission prompt unanswered), so corrections use publisher/repository URLs found by search plus the site's own correct copies of the same papers. 22 links were wrong (most pointed at a different paper) or could not be verified: the Rydberg RMP (fidelity-budget), Chu/Raab/Anderson (mot-designer), Kimble/Wehner/Moehring/van Leent (remote-entanglement), Drever (laser-locking), Du/Álvarez–Suter/"Viola & Knill" (dd-playground), Bergamini (imaging), Kaufman 2012 and Sundar (paper-syllabus), Emerson/Bluvstein/Proctor (rb-explorer), Hueck/Loftus (absorption-imaging), Gerchberg–Saxton (zernike), Benvenuti (vacuum). Wrong descriptions fixed too (Ye–Kimble–Katori is a review; Anderson 1995 "87,000 atoms"; Morigi 2000 is theory; Du 2009 is not diamond; Salomon 1988 is millihertz-level). Ten textbook links with unverifiable DOIs are now plain-text references. Details in each page's notes.
- **Readability.** Automated WCAG contrast scan of every page in both themes. --text-muted was 2.4:1 (dark) and 3.2:1 (light); now #7a8aa3 (5.2:1) and #6b604b (5.0:1). Light-theme inks used as text in the dark theme are lifted per page (generated, screen-only `[data-theme="dark"]` rules) and in inline styles (styles.css); page colours #2c4a63/#3f5d3f/#a13c1c lifted in dark; three pages using dark-palette accents in the light theme fixed. Low-contrast text instances: dark ~5,000 → ~800, light ~4,600 → ~950 (remaining are mostly 3.6–4.4:1 accent text).
- **Layout.** Five card grids that left a lone last card now break evenly; "Interactive" eyebrow on the 13 explainer figures. styles.css v30 on all 34 HTML files (incl. 404.html).
- **Tests:** formula tests OK 24 (new `test_citation_and_contrast_audit_2026_11`); smoke 34 pages × 3 configs, 0 new problems; print check unchanged (zernike GS figures and tweezer arr-cvs were already blank in print).
- **Needs Saumitra:** Hueck et al. 2017 journal (Opt. Express?); whether to restore DOIs for the ten textbooks; Proctor 2022 DOI.

## 2026-11-14 (evening): citation check 2 and contrast pass 2
- **Crossref was reachable this time.** 137 of the site's 142 DOI links now match a Crossref record read this session (five kept erroring at Crossref and are unchanged: James 2001, Magesan 2012, Hofmann 2012, Kaufman 2014, Dalibard & Cohen-Tannoudji 1989). All remaining arXiv ids outside my memory were opened on arxiv.org.
- **Fixed from those records:** Wieman & Hollberg DOI (was another RSI paper); Hueck 2017 → Opt. Express 25, 8670; Bergamini → JOSA B 21, 1889; Emerson → J. Opt. B 7, S347; Proctor → Nat. Phys. 18, 75; nine learn-quantum links and the rydberg-calculator Saffman link (arXiv ids of unrelated papers); two qc-landscape arXiv links (a neural-network and a forest-model paper); published titles on five syllabus cards, Stenholm, Brown (⁸⁷Rb, not ³⁹K), Noll, Barredo; Daiss "60 km" → 60 m; Norcia/Endres descriptions; AEL groups list on remote-entanglement. Ten textbook DOIs restored with Crossref-verified records (Saleh & Teich left unlinked: the record is the 1991 first edition).
- **Contrast pass 2** (`fix/autoink.py`, `fix/inlineink.py` in the session scratchpad; rules are plain CSS in the pages/styles.css): light-theme accent inks darkened where the scan flagged them, dark-theme partners regenerated per page (rules with their own opaque or accent background are left alone), inline accent colours covered in styles.css, source tags and paper-to-tool chips fixed in styles.css, timeline years use color-mix with the text colour. Low-contrast text: dark ~800 → 72, light ~950 → 121 (was ~5,000 / ~4,600 this morning).
- Layout: paper-syllabus and amo-groups had no container (text touched the window edge); home page's two off-palette card colours now use the standard inks. styles.css v31 on all 34 HTML files.
- **amo-groups data check:** 30 of the 60 "key paper" links pointed at the wrong paper (several outside physics, e.g. a p300 acetyltransferase paper under Kasevich, runaway-electron avalanches under Killian, "Top 10 physics discoveries" under Dalibard). Replaced with Crossref-verified papers by each group or dropped; stale affiliations (Monroe, Simon, Gross, Bernien) and species lists corrected; one unverifiable group entry removed. Details in docs/page-notes/amo-groups.md.
- lab-calculators: seven tabs fit at 1280px.

## 2026-11-15: fact check 3
- Publisher links that are not doi.org links (nature.com, link.aps.org, science.org) checked against Crossref: 19 of 24 matched; five on qc-landscape fixed (KLM, Philips, Noiri, Zwolak, the mislabelled Egan et al. paper). The three DOIs that kept erroring earlier (James 2001, Magesan 2012, Dalibard & Cohen-Tannoudji 1989) are now confirmed; Hofmann 2012 and Kaufman 2014 still error at Crossref.
- paper-syllabus: the 55 "why read it" paragraphs read against what each paper contains; 18 statements corrected or reworded (list in the page notes; from knowledge of the papers, not re-read this session).
- Tests: formula tests OK 24 (citation test extended); smoke 34 pages × 3 configs, 0 new problems.
- **amo-groups link check:** all 98 lab links fetched; 15 dead or off-target links replaced with verified pages (JILA moved hosts, Technion moved hosts, LKB left upmc.fr, quantumoptics.at bounces to Innsbruck), Zhu URL removed, LKB Fermi-gas entry renamed Salomon / Yefsah. Details in the page notes.
- Mobile check: every earlier 390px "overflow" turns out to sit inside a swipe-scrollable table wrapper, so no flush-edge text remains (checker now skips scrollable containers).

## 2026-11-19: Virtual Tweezer Lab ("do something absolutely amazing")
- **New page `pages/virtual-lab.html`.** One full shot of a tweezer-array quantum computer on a simulated camera: random loading, a fluorescence exposure that builds up photon by photon, threshold detection, a steerable tweezer carrying spare atoms into a K×K block (empty dashed tweezers when the source was a false detection), loss flashes, a verification image with holes marked, Rydberg pulses on neighbouring pairs and a state-selective readout with agreeing/disagreeing pairs. A shot log explains each stage; "Show hidden truth" overlays the real atoms.
- **Statistics from the same model:** 1,000-shot Monte Carlo (auto-reruns on every setting change), hole-cause bars, Poisson count histogram with the optimal threshold, and P(defect-free) vs K on a log axis against p^(K²) and the "enough atoms" binomial ceiling.
- Cited values checked this session: Brown 2019 (89% single trap, 80% for 100), Norcia 2024 (PRX Quantum 5, 030316; 1225 sites, 99%), Chiu 2025 (Nature 646, 1075; >3,000 atoms, >2 h, 300,000 atoms/s). Loss/timing/photon defaults are tagged illustrative.
- Plumbing: NAV `cooling` entry, home TRAP 08 card + footer link, hero count 32, start-here 08, search keywords / assumptions / use-for / related maps, llms.txt + llms-full.txt (TOOL 24), CLAUDE.md, search index. main.js v43 on all 35 HTML files (incl. 404.html).
- Tests: formula tests OK 25 (new `test_virtual_lab_model`); smoke 35 pages × 3 configs, 0 new problems; print check clean; contrast scan shows only the shared nav items; phone width 390 px checked.

## 2026-11-19 (later): Zoned Atom Processor ("something that blows the user's mind")
- **New page `pages/atom-processor.html`.** Pick a circuit (Bell, GHZ-4/8, Grover, Bernstein–Vazirani with your own secret, random) and watch it run on a schematic zoned neutral-atom processor: local pulses in storage, AOD trips into the entangling zone for one global Rydberg pulse per trip, readout zone at the end. An exact state vector runs underneath: atoms are coloured by their own P(1) and get a pink halo when entangled (1 − |Bloch vector|); a side panel shows every amplitude coloured by phase.
- **A real compiler:** CX → H·CZ·H, gate cancellation, ASAP layers, order-preserving AOD trips (interleaved pairs need extra trips) and an exhaustive placement optimiser. GHZ-8 needs 7 trips in index order and 3 after optimisation.
- **1,000 noisy shots** per setting (Pauli trajectories with CZ/1q fidelities, move dephasing, idle T₂ during transport, readout flips), ideal-vs-noisy histogram, overlap, product fidelity estimate and right-answer rate.
- Checked this session: Bluvstein 2024 zones/global Rydberg laser/280 qubits, Bluvstein 2022 crossed AOD and 0.55 µm/µs, Levine 2019 97.4%. The AOD "no crossing" rule is stated as the model's assumption (not quoted).
- Plumbing: NAV quantum entry, home QC 07 card + footer link, hero count 33, start-here 08, main.js maps (keywords, assumptions, use-for, related; virtual-lab now relates to it), llms.txt/llms-full.txt (TOOL 25), CLAUDE.md, search index. main.js v44 on all 36 HTML files incl. 404.html.
- Tests: formula tests OK 26 (new `test_atom_processor_compiler`); smoke 36 pages × 3 configs, 0 new problems; print clean; contrast clean apart from shared nav items; 390 px checked.

## 2026-11-19 (night): Quantum Repeater Chain on Remote Entanglement ("do it now for a different page")
- **New section 09 on `pages/remote-entanglement.html`:** an animated repeater chain from A to B. Empty segments fire photon attempts, heralds flash at the middle stations, stored pairs arc above the fiber coloured by fidelity and fade as the memories decohere, repeaters swap as soon as neighbours exist, stale pairs are discarded, and end-to-end pairs land in gold with their fidelity. Live tallies, a time warp label, and a parameter grid (distance, segments, two-photon vs single-photon heralding, node efficiency with a "use the calculator above" button, fiber loss, overhead, memory time, swap quality, fidelity cutoff).
- **Physics:** event-driven Monte Carlo with Werner-state memories; rate and delivered-fidelity vs distance for 1–16 segments against the repeaterless bound −log₂(1−η) (Pirandola et al. 2017, checked in the full text). N = 1 reproduces p/t_A within the Monte Carlo error.
- Also fixed two low-contrast labels on the page. Search index rebuilt (new section). No main.js/styles.css change, so no cache bump.
- Tests: formula tests OK 27 (new `test_repeater_chain`); smoke 36 pages × 3 configs; print clean; 390 px checked.

## 2026-11-19 (night 2): "Watch One Photon Leave" on Cavity QED ("move to next page")
- **New section 04 on `pages/cavity-qed.html`:** a π-pulse excites the atom; the standing wave lights up as the excitation moves into the cavity (vacuum Rabi sloshing in strong coupling), and each run ends with one photon either flying through the output mirror down a fiber to a detector or off sideways into free space. Live tallies, "Fire 2,000 photons", an ensemble chart with a time cursor, and tiles comparing the exact cavity-emission probability with the bad-cavity β.
- **Physics:** exact single-excitation dynamics; P_cav = C/(1+C)·κ/(κ+γ) (integrated exactly, and the trajectories agree). With the calculator's default strong-coupling cavity, β = 90% but only 45% of photons leave through the mirrors; the results card now shows the exact value under β.
- Fixed unreadable light-theme inline code on the page. motion.js added. Search index rebuilt; no main.js/styles.css change.
- Tests: formula tests OK 28 (new `test_cavity_photon_race`); smoke 36 × 3; print clean; 390 px checked.

## 2026-11-19 (night 3): "Inside the CZ Pulse" on the Rydberg Gate Error Budget ("move to next")
- **New section 03 on `pages/fidelity-budget.html`:** the Levine et al. (2019) two-pulse CZ gate integrated exactly with finite blockade and Rydberg decay. Two atoms glow under the global pulses with a timeline (phase jump ξ between pulses); the lone-atom (|01⟩) and blockaded-pair (|11⟩) Bloch-sphere loops trace out live; a bar shows the doubly-excited leakage; phasors show the qubit phases landing on the CZ target φ₁₁ = 2φ₀₁ − π.
- **Exact vs budget:** pulse parameters solved here (Δ/Ω = 0.377376, τΩ = 4.292654, ξ = 3.902396; paper's 0.377 and 2.732π checked). Exact errors sit below the budget's formulas (default: blockade 0.022% vs 0.1%, decay 0.17% vs 0.43%), and the error-vs-Ω sweep shows the optimal Rabi frequency.
- Sources checked: Levine 2019 full text (parameters, phase relation), Pedersen, Møller & Mølmer 2007 (Crossref + Eq. 3). motion.js added. Search index rebuilt; no main.js/styles.css change.
- Tests: formula tests OK 29 (new `test_cz_pulse`); smoke 36 × 3; print clean; contrast unchanged; 390 px checked.

## 2026-11-19 (night 4): the live simulations, up front ("make the coolest parts hard to miss")
- **Home:** new showcase right after the hero: 1 big + 8 small cards with real stills of the animations, "Live" badges, hook lines and deep links straight to each figure (chapters open automatically). Hero primary button now jumps there. "● Live" markers on the 14 tool cards whose pages have live figures.
- **Every page with live figures:** main.js now builds a "Live on this page" chip strip in the hero from the `.amo-eyebrow` markers, plus a floating "N live figures" jump menu once the hero scrolls away. 15 pages get it automatically.
- main.js v45 and styles.css v32 on all 36 HTML files (incl. 404.html).
- Tests: formula tests OK 30 (new `test_showcase_links_resolve`); smoke 36 × 3, 0 new problems; contrast unchanged on home; print clean; 390 px checked.

## 2026-11-21: Remote Entanglement figures, facts and flow ("much better … perfect sense … renders well"; "flow from top to bottom")
- **Figures:** hero, module diagram, protocol stepper, atom–photon level diagram, HOM widget and link simulator all rebuilt around one detection scheme (Hofmann et al. 2012: 50:50 fiber BS, PBS per port, H₁V₂/V₁H₂ → Ψ⁻, H₁V₁/H₂V₂ → Ψ⁺). Phone layouts for the stepper and link sim; larger hero labels on phones.
- **Physics fixes:** calculator attempt-rate slider bug (10× too high), herald round-trip cap 2L/v, per-arm fiber length, duty-cycle formula replaced by ⟨t⟩ = 1/(p f); ⁸⁷Sr I = 9/2; DFG pump; DLCZ history (Chou 2005); van Leent fiber description.
- **Claims:** removed "Atom Computing (acquired by Google)", QuEra 2027–28 roadmap, ~10⁷ Shor stat; added Google 2026 neutral-atom announcement (blog + JILA), Oxford ion benchmark, Gidney 2025 (preprint).
- **Flow:** distillation became §08 after the calculator; history moved after the landscape; references became §12 with styled link cards.
- Tests: formula tests OK 31 (new `test_remote_entanglement_figures`); smoke remote-entanglement + home × 3 configs, 0 new problems; 390 px checked. Search index rebuilt. No main.js/styles.css change, so no cache bump.

## 2026-11-21: Build reads as the story of building a lab ("names should be indicative of a story … like building a lab")
- **Ten steps, in build order:** 01 Select an atomic species · 02 Pick lasers for that atom · 03 Pump down to ultra-high vacuum · 04 Lock the lasers to the atom · 05 Analyze the polarization · 06 Design a MOT · 07 Assemble a tweezer array · 08 Get rid of aberrations · 09 Couple atoms to a cavity · 10 Run the lab day to day. Vacuum moved up to 03, tweezers up to 07, the operations handbook to the end.
- **Everywhere at once:** `NAV.build` (new `step` and `tool` fields; nav shows numbered steps with the tool name underneath, desktop and mobile), home BUILD cards (step titles, renumbered, reordered, CTA names the tool) and footer column, start-here `#build`, and the ten page eyebrows. Page `<h1>`s keep the tool names. Search still finds the old tool names.
- **New build trail** (`initBuildTrail`) at the end of each Build page: "Building a lab · step N of 10", a ten-dot progress line with every step linked, and previous/next cards; step 10 hands off to Trap, Image & Cool.
- main.js v46, styles.css v33 on all 36 HTML files. Tests: OK 32 (new `test_build_story_order`); smoke 36 × 3, 0 new problems; dark, light and 390 px checked.

## 2026-11-21: every nav group is now a story ("do the same for these")
- **Trap, Image & Cool = run a first experiment (8):** cool atoms with laser light · image the atom cloud · measure the cloud’s temperature · see a single atom · measure a single atom’s temperature · cool a single atom to its ground state · run a full experimental cycle · do the everyday lab math.
- **Quantum Computing = build a quantum computer (8):** learn how qubits work · watch a qubit lose coherence · protect qubits with decoupling pulses · entangle atoms with Rydberg blockade · budget the gate errors · benchmark the gates · run a circuit on moving atoms · link processors with photons.
- **Career & Literature = start a career (7):** read the papers that built the field · find a research group · map the quantum industry · compare neutral-atom qubits · compare trapped-ion / superconducting / photonic companies.
- Same titles and order in the nav (numbered, tool name underneath; the rightmost menu now opens leftwards), home cards (new QC 01 card for the learning path; Career cards renumbered) and footer, start-here sections, and all 23 page eyebrows (several had duplicate or stale numbers before). The story trail now covers all 33 step pages and each story's last step opens the next one; Career's last step returns to the site map. Removed a duplicate learning-path entry in `NAV.quantum`.
- main.js v47, styles.css v34 on all 36 HTML files. Tests: OK 32 (`test_build_story_order` now checks all four stories); smoke 36 × 3, 0 new problems; menus checked at 1200, 1280 and 1440 px.

## 2026-11-21: AMO Group Finder rebuilt ("room for improvement … think deep and go for it")
- **Problems found:** the hero used the retired eyebrow template (rendered as plain text) and claimed "100+"; four stacked filter walls (topic pills, presets, atom/region/career/technique rows) sat before any result; the group panel opened above the filters, far from the card you clicked; "PhD-friendly", "Postdoc-heavy" and "International hiring" were inferred from keywords or an unchecked flag; 90 of the 141 watchlist names repeated directory groups; the shortlists were plain text; 20,000 px of page.
- **Now:** standard hero with live counts and a one-line curation note → 01 eight research-area cards with counts → 02 one toolbar (search also covers the watchlist; atom, region, technique, experiment/theory selects with counts; sort; area chips with faceted counts; clear) with results grouped by country beside a sticky globe that follows every filter → profile drawer (website or a search link, representative paper, techniques from the focus line, similar groups, a "before you write" note; Esc closes, focus returns) → "My list" of starred groups (browser storage, copy, CSV, share link) → 03 names to know (directory names open profiles) → 04 the watchlist without the duplicates, collapsible by region. Filters and the open profile live in the URL. ~14,000 px.
- **Data:** removed the 98 unverifiable `hire` flags and the keyword-inferred career modes; Ed Hinds marked emeritus (Imperial profile); watchlist "A / B ecosystem" entries no longer hide the second person (Tarbutt, Sauer stay listed).
- main.js v48 on all 36 HTML files (playbook text). Tests: OK 33 (new `test_group_finder_rebuild`); smoke clean; dark, light, 390 px, drawer, URL restore and starring checked in a browser.

## 2026-11-21: Quantum Industry Map reordered and re-checked ("this also needs similar improvement")
- 13 numbered sections, durable → news (criteria, platforms side by side, charts, globe, deep dives, state of the field, FT timeline, neutral-atom milestones, then flash points newest first, investment, career, references); hero pills and the layout panel link to sections; sourced headline stats; duplicate "Qubit Race" canvas removed, qubit-count chart log-scale and updated.
- Facts corrected (QuEra funding date, Infleqtion listing, Atom Computing HQ and its Microsoft logical-qubit result, neutral-atom array size and CZ fidelity, ion qubit counts, silicon T₂*, NV coherence, QuTech network, D-Wave count, Willow year); unsourced claims softened. Details in docs/page-notes/qc-landscape.md.
- Tests: OK 34 (new `test_industry_map_rebuild`, which also catches unclosed HTML comments); smoke clean; contrast no worse than before; dark, light and 390 px checked. No main.js/styles.css change.

## 2026-11-21: AMO Paper Roadmap rebuilt as a reader ("revamp this as well")
- **Fixed:** duplicate paper (#43 and #51 were the same Chomaz review; #51 is now Kjaergaard et al. 2020, superconducting qubits); Stage 3 topics regrouped (the "QEC" topic held a dipolar review and two simulators); regex-guessed paper-to-tool links replaced by explicit per-card `data-tools` with nav story labels; retired hero template.
- **New:** 01 Choose how to read (working track buttons with counts, search across all stages, hide-read toggle, progress, copy/download the list) → 02 stages (tab counts follow the filters) → 03 time tower. Ticks persist per browser; track and search persist in the URL.
- Also: atom-library's Chomaz citation said RMP (it is Rep. Prog. Phys.).
- main.js v49 on all 36 HTML files. Tests: OK 35 (new `test_paper_roadmap_rebuild`); smoke clean; contrast unchanged; dark, light and 390 px, filters, ticks, download, URL restore and tower reveal checked in a browser. Search index rebuilt.

## 2026-11-21: the four Career comparison pages ("do the same for other remaining pages of Career and literature")
- **All four (Rb vs Yb, Quantinuum vs IonQ, Google vs IBM, PsiQuantum vs Xanadu):** standard hero (one eyebrow pill instead of three, h1 without the dangling ", … Showdown" comma, one description, a dated "numbers checked" line); new "Who leads where, at a glance" scoreboard at the end of section 01, built by `AMOVersus.glance` from the same Edge column as the tug of war; side-colour text in the shared widgets now passes contrast in both themes.
- **Facts fixed:** PsiQuantum "$10.5B, May 2026" was the Sep 2025 round in A$ (now $7B); Rb vs Yb attributed Atom Computing's ⁸⁷Sr 42 s T₂ echo to Yb and said Yb had no logical qubits (24 / 28 logical, arXiv:2411.11822); Quantinuum's IPO terms (28M shares at $60, ~$1.68B); IBM's $10B is over five years.
- Quantinuum vs IonQ: Roadmaps now before Business & Markets.
- `versus.js` v3, `vs-lattice.js` v3, `vs-erasure.js` v2 (page-local, no sitewide bump). Tests: OK 36 (new `test_career_comparisons_rebuild`); smoke 4 × 3 clean; contrast clean on all four in both themes; print check clean; glance cards checked at 390 px.

## 2026-11-21: Start Here revamped ("is this an updated page?")
- Its lists already used the story titles, but the top still said "the same 32 pages" and spent the first screen on two intro paragraphs. Now: live counts in the hero, "01 Pick a story" with four story cards (filled from the lists) and the 3D map, then guided paths, then the four numbered lists. Constellation labels are the story names (`sitemap3d.js` v3).
- Tests: OK 37 (new `test_start_here_rebuild`); smoke clean; contrast clean in both themes; dark, light and 390 px checked.
- Found on the way: `.grad-text` (h1 gradient word) has no CSS, so it is plain text site-wide. Not changed.

## 2026-11-21/22: site-wide styling pass + cite panel ("check styling throughout the website")
- **Undefined classes:** `.grad-text` (title gradient word on 22 pages) had no CSS at all; now defined, both ends mixed toward the theme text colour so every page's word passes contrast as large text. `.read-links/.read-link` were styled only on learn-quantum, so on 11 pages reference links ran together as one paragraph; now global. `.concept-box-label`, `.section-lead` defined.
- **Heroes:** dd-playground and rb-explorer used boxed, page-local heroes and their "how to use this page" note landed above the hero; both now use the standard hero. dd-playground has a decoupling figure instead of a Rydberg dipole sketch, rb-explorer's content is no longer squeezed into 1040 px, and main.js keeps the note below any hero.
- **Contrast:** every remaining failure in both themes fixed except disabled buttons and gradient-background false positives (shared chips, warn boxes, common-mistake labels, notebook count, badges; status inks on fidelity-budget, laser-locking, vacuum-systems now follow the theme; inline styles split over several lines no longer escape the dark-ink mappings). The contrast checker now measures gradient text by both ends.
- **Cite panel:** reworded ("please consider citing the relevant page"), a three-way guide (this page / the original source / the thesis or paper for PhD results), the page citation plus a thesis drawer (and, on laser-cooling and cooling-simulator, Phatak et al. PRA 110, 043116). Same generator on every page.
- main.js v50, styles.css v35 on all 36 HTML files. Tests: OK 38 (new `test_styling_pass_2026_11`); smoke 36 x 3 clean; print unchanged.

## 2026-11-22: new page, Build 07 "Control the experiment" (Experiment Control Systems)
- Researched from primary sources (Sinara datasheets, ARTIQ manual, labscript paper and docs, NI PCIe-6363 specs, Isomet AO notes, the 2023 open-hardware review). Eleven sections: the job, architecture figure, signals table, timing with an interactive shot diagram (ideal / real delays / compensated), pulse shape vs spectrum (live FFT), signal budget calculator, which system, Python sketches for ARTIQ / labscript / nidaqmx / pyvisa, git and GitHub, checklist, references.
- Build story is now 11 steps: tweezers 08, aberrations 09, cavity 10, lab handbook 11 (NAV, home cards and footer, start-here list, page eyebrows, tests).
- Also: thesis citation now matches Google Scholar (Phatak, Saumitra Sudhir; Purdue University Graduate School, 2026); home title "Build and learn with AMO Toolkit"; global `code` was cyan on cream (1.2:1) in the light theme; home "about" card readable in the light theme.
- main.js v51, styles.css v36 on all 37 HTML files. Tests: OK 39 (new `test_control_systems_page`); smoke clean; contrast clean on the new page in both themes.

## 2026-11-22: new page, Build 10 "Automate the experiment" (Automating the Experiment)
- Researched from the papers themselves (Merkel field stabilisation, Chao PDH feedforward, Wigley/M-LOOP, Tranter, Barker, Vendeiro, Reinschmidt, Phuttitarn, three fibre auto-alignment papers, k-agents, QCopilot, the MIT NV agent). Twelve sections: layers of automation by timescale; feedback vs feedforward with a live power-servo simulator (P/I/PI, setpoint and pick-off feedforward, loop delay and instability); fields and the mains; a draggable quadrant-photodiode figure with drift and lock; auto-relock state machine and scheduled calibrations; a nine-step workflow for optimising one stage; an optimiser race (grid, random, Nelder–Mead, Gaussian-process Bayesian); ML papers table; AI agents with guardrails; monitoring; checklist; references. Preprints flagged.
- Build story is now 12 steps: automation 10, cavity 11, lab handbook 12 (NAV, home cards and footer, start-here list, page eyebrows, tests).
- main.js v52 on all 38 HTML files (styles.css unchanged at v36). Tests: OK 40 (new `test_automation_page`); search index rebuilt.

## 2026-11-22: Teach with AMO Toolkit ("A 14-week course plan that maps the pages to lectures, with a problem set for each interactive tool")
- New `pages/teach.html`: 14 week cards (two lectures, the pages, an in-class demo) in three phases, 86 problems in weekly sets (use the tool / by hand / design), assessment weights, six final projects, solutions to instructors by email on request.
- Every story page's playbook note now links to its own problems (`COURSE_WEEK` in main.js). "Teach" added to the nav (desktop buttons slightly tighter below 1400 px so the bar still fits at 1280 px), mobile menu, home and Start Here.
- main.js v53, styles.css v37 on all 39 HTML files. Tests: OK 41 (new `test_teach_page`); smoke 39 × 3 clean; contrast clean on the new page in both themes (the light "Design" tag was darkened to pass).

## 2026-11-22: Python notebooks for the calculators ("Python notebooks that reproduce each calculator")
- `notebooks/`: 19 executed notebooks (absorption-imaging, automation, cavity-qed, control-systems, cooling-simulator, dd-playground, fidelity-budget, imaging-calculator, lab-calculators, laser-cooling, laser-locking, mot-designer, rb-explorer, release-recapture, remote-entanglement, rydberg-calculator, tof-calculator, tweezer-designer, vacuum-systems). Each ports the page's JavaScript formulas and constants, adds something the page lacks (a scan, a fit with uncertainties, a simulated RB experiment, the full PDH error signal, a synthetic absorption image…), and ends with a check against the live page's displayed defaults (scraped with Playwright). Sources and builder in `notebooks/_build/`.
- Linked from each page's playbook note and a new Teach §05 table; README with Colab links.
- Found while porting: laser-locking showed "Pump needed: 0.00 mW" (4.3 µW) and lab-calculators showed z_R = "0.00 mm" (2.66 µm) and x_zpf in thousands of pm; all now print in sensible units. The MOT/cooling notebooks and the week-5 problem now give the damping maximum as (Γ/2)√((1+s)/3), which is Γ/2√3 only as s → 0.
- main.js v54 on all 39 HTML files. Tests: OK 42 (new `test_notebooks`).

## 2026-11-22: The book, *Building with Atoms* ("compile all the information on the website into a book people can read online and download")
- New `book/`: `index.html` (online reader with a side contents list and a Download PDF bar) and `building-with-atoms.pdf` (7 × 10 in, ~386 pages, outline, clickable links to every live page, notebook and reference). 35 chapters in the NAV order of the four stories, Part V the 14-week course, appendices for notebooks, constants, citing and responsible use. Each chapter carries its page's Teach problems.
- Generated from the live pages by `book/_build/` (extract → build → polish; two PDF passes so the contents carry page numbers). Interactive widgets appear as their default-setting output with links back to the website.
- Found while extracting: `\( … \)` TeX on lab-calculators, rydberg-calculator and tof-calculator was never rendered (the site's auto-render only knows `$` and `$$`); now `$ … $`.
- Linked from nav ("Book"), mobile menu, home (hero, Guided Paths, footer), Start Here, Teach §01, search. main.js v56, styles.css v39 on all 39 HTML files (and in sw.js). Tests: OK 43 (new `test_book`).

## 2026-11-22: Site audit after the November additions ("do a thorough audit of the website")
- Report: `docs/site-audit-2026-11-22.md`. Full render of 39 pages + the book in three configurations with real KaTeX and Chart.js, link/anchor resolution, contrast, the cross-tool handoff, the service worker offline, counts across docs.
- Fixed: raw TeX on six pages; prose inside display math (psiquantum-vs-xanadu); dark-mode contrast of the home automation card; Tweezer Designer slider steps (1064 nm and 1.5 mW were rounded); service worker no longer caches the book PDF/notebooks or partial responses and redirects offline navigations instead of breaking them; ~3.9 KB of dead CSS from the deleted panels; stale CLAUDE.md lines. Book regenerated (410 pages, on top of the chapter-goal redesign committed meanwhile as 4b79564): handoff bar skipped, SVG ids namespaced, GA4 tag, build scripts portable.
- styles.css v40 on all 39 HTML files and in sw.js. Tests: OK 44 (new `test_service_worker`); smoke 39 × 3 clean.

## 2026-11-25: Follow One Atom, the Apparatus Map, the Records Board ("3, 4 and 14 from the ideas list")
- `pages/follow-one-atom.html` (scrolling story, oven to gate, live gauges), `pages/apparatus.html` (exploded 3D machine, every part to its chapter), `pages/records.html` (records by platform with sources and review status). Linked from home ("three ways in"), Start Here, mobile menu and search; search index rebuilt (`search-sections.js?v=2`).
- Teach was loading `main.js?v=56` (the Teach redesign was committed with an older version string); all 42 HTML files now on main.js v58, styles.css v42 (and sw.js).
- Tests: OK 45 (new `test_explorer_pages`); smoke 42 × 3 clean; contrast clean on the new pages in both themes.

## 2026-11-25: Site-wide bug sweep ("do thorough checks throughout the website; fix anything broken")
- Checks: 46 regression tests; browser smoke 42 pages × 3 configs; full render with real KaTeX/Chart.js (errors, raw TeX, overflow, ids, anchors, images, canvases); internal links; contrast both themes; theme toggle, phone menu, search and resize on every page; and a new control sweep (`drive26.js`, scratch) that moved every slider, select and number input and clicked every button on all 41 pages (about 2,000 controls), then probed each control that seemed to change nothing.
- Fixed: dd-playground's caption said CPMG gives T₂ ∝ N for 1/f² noise (the page's own formula and live text say N^(α/(1+α)) = N^(2/3)); its T₂* slider only relabelled itself (the chips now show absolute T₂); laser-cooling's sideband calculator had a mass input that fed nothing (now gives the ground-state size); polarimetry broke if Plotly failed to load (shim + the service worker now caches cdn.plot.ly); home zoom: "a part in 10¹¹" for a 10 kHz lock (it is a few parts in 10¹¹), 70S orbit "~250 nm" (the formula it quotes gives ~350 nm), nuclear radius, coherence wording, and the HUD pills wrapping on phones; low-contrast labels (home zoom kicker in light mode, zoom hint, laser-locking Scope button in dark mode); lab-calculators' Clebsch–Gordan output printed (−1)^{…}.
- Checked and working: Gemini's surface-code/erasure decoder (every single X, Z or erasure on d = 3 and d = 5 heals; the two-error presets fail and heal as labelled). Book regenerated so it carries the corrected dd caption and Gemini's new content.
- Tests: OK 46 (new `test_bug_sweep_2026_11_25`).

## 2026-11-26: Book edition 1.1 and audit ("another iteration of the book")
- Book: prologue from Follow One Atom with the apparatus map; Appendix G from the records board; Appendix H index (135 terms, page numbers read back from the PDF); numbered figures and tables with heading captions; number-only stat panels boxed as "Key numbers" (the old caption "Calculator output at the page's default settings" was wrong for link cards and step lists, so it is gone); research-group chapter rebuilt as tables (was 17 pages of loose lines with empty "Names to know" cards, now about 10); tiny SVG icons no longer fill a page; long cards may break across pages. Mid-chapter half-empty pages: from dozens down to 3.
- Merged Gemini's same-day book work: map of scales, Appendices E notation and F glossary, numbered equations, dark figure frames, "this page" → "this chapter". Their figure numbering and "Worked Example" boxes were superseded by the above. Corrected in their reference data: the Rydberg orbital stop (⟨r⟩ ≈ 1.5 n² a₀ is 0.2–0.4 µm at n = 50–70, not 50 nm), the nucleus (~5 fm), the chapter numbers on the scale map (now generated from keys) and the surface-code erasure threshold (cited, Wu et al. 2022).
- Also committed Gemini's site changes: home showcase card for the surface-code decoder, dark-mode contrast passes on six pages, reduced-motion handling in rb-explorer and release-recapture.
- Tests: OK 46 (`test_book` extended for the 1.1 sections, index numbers, ids and in-book links).

## 2026-11-27: Follow-ups from the 1.1 audit ("do it")
- Book PDF 19.7 → 14.7 MB (qpdf object streams + linearized; 3D renders and heat maps as JPEG). The rest is text and vector drawing, so ~15 MB is about the floor for this page count without dropping figures.
- KaTeX 0.16.11 and Chart.js 4.4.3 vendored in `vendor/` (KaTeX byte-identical to the SRI-pinned CDN files); 32 pages switched; jsDelivr preconnects removed; sw.js v3 precaches them. With real KaTeX in the smoke test, found and fixed a phone overflow on decoherence-lab and laser-cooling (`.katex { position: relative }`).
- Six dark-mode patch blocks replaced by `--dk-*` tokens (197 colour uses); contrast checked in both themes.
- learn-quantum and remote-entanglement scripts moved to `js/pages/` (HTML −45%); control sweep identical.
- Book: polarimetry beam paths and Poincaré labels are now pictures, not loose words; route-card steps render as uniform cards; 151 of 152 snapshot links open the exact widget (`#anchor`).
- New scheduled tasks: nightly book rebuild (`docs/book-rebuild-runbook.md`, builds only when sources changed) and monthly records check (`docs/records-check-runbook.md`). Coordination rules for Claude/Gemini in CLAUDE.md and a new GEMINI.md.
- Merged Gemini's same-day book work again (it was editing `book/_build` during this run): formula sheet (now Appendix G; records moved to H, index to I), empty-`<em>` cleanup, and in-text links to other chapters pointing inside the book (kept live when a chapter links to its own page; the link text is appended to, not replaced, so maths and bold survive). Corrected in its formula data: recoil temperature (the site quotes E_r/k_B = 181 nK and 2E_r/k_B = 362 nK for ⁸⁷Rb; the row now says which), cooperativity (C = g₀²/κγ with half-widths, as on the Cavity QED page; the FSR row had used the full linewidth), the van der Waals scale at 3–5 µm (tens of MHz to ~1 GHz at n ≈ 70, not "GHz"), and the erasure line (a distance-d code corrects d−1 flagged erasures vs ⌊(d−1)/2⌋ unflagged errors). Its search-modal and reading-time CSS is kept, unused until it lands the script.
- Tests: OK 47 (new `test_hosting_and_theme_tokens_2026_11_27`).

## 2026-11-27 (evening): Integrate Gemini's reader and usage log, rebuild ("compile everything together")
- Gemini's book reader features lived only in a hand-edited book/index.html (a rebuild would have erased them) and its search button had no handler. Now one generated script, `book/_build/reader.js`: working search over chapters, sections, figures, tables, glossary, formulas and index; figure zoom (keyboard too); resume; bookmarks + saved-only filter; mark as read + count; § and equation permalinks; text size. Verified in Chromium at 1280 and 390 px: no errors, no overflow; none of its buttons baked into the HTML or PDF.
- List of figures and tables (206 figures, 83 tables) generated in polish.js, with PDF page numbers through per-figure markers; contents and side menu link to it.
- Gemini's usage log (main.js `AMOTrack`, home panel, Apps Script receiver) integrated: book events go to the same log; "citation copy" narrowed to real citation buttons; main.js cache bumped to v59 sitewide and in sw.js.
- Phone top bar of the book: one row (icons for search/theme, "PDF"), was three rows (112 px).
- Tests: OK 48 (`test_usage_log`, reader and list-of-figures checks in `test_book`).

## 2026-11-28: Home "reach" snapshot (review of Gemini's version)
- Kept Gemini's layout; corrected what it claims. GA4 exports (Reports snapshot, Events, 1 Jan – 27 Nov 2026) cover a property shared with the personal site and include cloud crawler traffic, so only toolkit page views (11,003), most-used tools, reader cities (853+) and arrival channels are shown; users, downloads and outbound clicks wait for per-hostname exports. Removed "Verified", the "AMO research hubs" and "Lab Teams" labels, and the addition of each visitor's local counts to the site-wide download total. main.js v60.

## 2026-12-06: Polarimetry: retardance slider on the Poincaré sphere (reader suggestion)
- "Dial retardance δ" view: θ fixes the axis and the circle; δ moves the state round it (arc, full circle, λ/4 · λ/2 · 3λ/4 marks, centre and spokes, angular radius in the readout). "Turn the plate θ" keeps the old curve. Text reframed accordingly. Tests OK 49; smoke, control sweep and three screenshots (light, dark, 390 px) clean.

## 2026-12-06: Clarifying controls (audit of all interactive sections)
- Audit of 123 interactive sections on 41 pages for explanations whose key parameter could not be changed. Built: Decoherence Lab knobs (Γ/Ω, detuning spread, free precession + echo) and two text fixes; Ramsey fringe plot (dd-playground); Sisyphus hill-height controls (laser-cooling) with a mechanism wording fix; EOM power-vs-β plot (lab-calculators); PDH mixer-phase slider (laser-locking). Tests OK 50; smoke, control sweep, screenshots at 1280 and 390 px clean.

## 2026-12-19: Four new pages, correction links, monthly digest task
- Mid-circuit Measurement & Erasure (crosstalk estimator, five MCM schemes with sources, erasure conversion, exact repetition-code calculator); Learning Map (book prerequisites as a clickable graph, reading paths by page or role); Skills to Roles (7 roles, 21 skills, self-check, overlap grid); Research Digest (first issue, 8 papers, all opened on arXiv/APS) with `docs/arxiv-digest-runbook.md` and a monthly scheduled task. "Suggest a fix" on every section heading and on selected text, through a new GitHub issue form. main.js v61, styles.css v44, search-sections.js v3 (existing pages' sections unchanged). Tests OK (51; test_book needs book/img, present on the Mac).

## 2026-12-22: Safari fix
- Saumitra reported many pages not opening in Safari. Found: an unguarded localStorage read at the top of main.js throws in Safari with "Block All Cookies", stopping main.js, so pages had no nav and invisible content (reproduced in Chromium by making storage throw: 41/41 pages broken before, 0 after). Fixed with AMOStore; also made the service worker redirect-safe for Safari (cache v4), removed a regex lookbehind from versus.js (Safari < 16.4) and added a roundRect fallback (Safari < 16). main.js v62, versus.js v4. Not tested in real Safari (no WebKit in the sandbox).

## 2026-12-31: Depth pass — reference tables and a "show all tabs" toggle (Gemini; reviewed, logged and committed by Claude)

Gemini's own run (`.git/overnight-lock`: `Gemini: depth-pass`), left uncommitted; reviewed and committed here per
"Working alongside other agents" in CLAUDE.md.

- **New reference content** on four pages that were thinner than their neighbours: Apparatus Map gets a "Typical neutral-atom
  apparatus specifications" table (UHV pressure/lifetime, glass-cell/viewport specs, MOT/bias-coil fields, objective NA/working
  distance, tweezer/Rydberg laser power and noise budget, control-system timing); Optical Bench gets a "Lab Alignment &
  Engineering Checklist" (aperture clipping at 3w/4w, Rayleigh range and confocal parameter, 4f relay axial sensitivity, thermal
  lensing, PM-fiber mode-matching overlap — spot-checked the clipping-loss and mode-overlap numbers against the standard Gaussian-
  beam formulas, both correct); Records gets a "Why headline numbers aren't always comparable" table (RB vs. Bell/XEB, hero-pair
  vs. full-array, post-selected vs. raw, T₁/T₂* vs. T₂ with dynamical decoupling, and detected-vs-corrected-vs-Λ for QEC); SLM
  Hologram gets an "Experimentalist Lab Notes & Troubleshooting" section (diffraction-efficiency/blazing envelope, zero-order DC
  leakage suppression, phase-LUT/LC-flicker calibration, thermal wavefront drift, GS vs. WGS vs. MRAF trade-offs).
- **"Show all" tab-stacking toggle** on 9 tabbed pages (atom-library, cooling-simulator, lab-calculators, lab-techniques,
  laser-locking, paper-syllabus, qc-landscape, zernike, polarimetry): a small button next to the tab bar switches between the
  normal one-tab-at-a-time view and a stacked view with every panel visible and labelled, for in-page search (Ctrl/Cmd+F) and
  skimming. Reduced-motion respected on the scroll-to-section jump; existing tab-click behavior is untouched (the toggle only
  acts when stacked mode is on, so it layers on top of each page's own tab script rather than replacing it).
- The 8 non-polarimetry pages carry a byte-identical ~80-line inline `<style>`/`<script>` block rather than a shared
  `js/<name>.js?v=N` file (the convention in CLAUDE.md "Page scripts in js/pages/"); works correctly as shipped, but is a
  maintenance nit worth factoring out in a follow-up pass if the same toggle is added to more pages.

Verified before committing: `new Function(...)` on every `<script>` block across all 13 files; no regex lookbehind introduced
(Safari < 16.4); `python3 tests/formula_regression.py` passes all 53 tests unchanged.
