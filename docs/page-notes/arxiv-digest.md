# arxiv-digest (Research Digest)

- Purpose: a monthly selection of 5–8 new papers on neutral-atom arrays and the hardware around them (tweezers, Rydberg gates, transport, readout, cavities, control, automation), each in plain words, marked preprint or peer-reviewed and linked to the toolkit pages that give the background. Data: `ISSUES` in the page script, newest first. Updated by the monthly scheduled task following `docs/arxiv-digest-runbook.md`.
- 2026-12-19: new (Claude). First issue, December 2026, "Moving atoms faster, and measuring them sooner", 8 papers, every one read on its arXiv abstract page or APS page: Lee et al. PRL 137, 203601 (doi 10.1103/q8k6-mj9z); arXiv 2611.15104, 2611.17652, 2611.30421, 2611.36787, 2612.07167, 2612.17313, 2612.18225. Dates are given to the month for preprints because cached arXiv pages and search snippets disagreed by a few days on submission dates.
- Left out: Yokoyama et al. (fast low-loss Yb imaging, PRR Nov 2026, arXiv:2605.24175), because the APS page could not be opened to confirm the journal reference; arXiv:2612.15365 (Hagedorn wave-packet transport model), not opened this run; ParityQC/QuEra error-corrected optimization (arXiv:2610.39670, 29 Oct 2026), before the window.

## 2026-12-25 — Rebuilt into "The AMO Daily" (monthly digest → daily multi-source newspaper)

Saumitra asked (2026-12-25) to turn the monthly Research Digest into a morning newspaper: a few new papers **and** quantum-computing
industry news each day, so the page reads like a paper you check with coffee. Decisions: keep the filename `arxiv-digest.html`
(brand "The AMO Daily"); scope AMO-centered + QC industry news; refresh every morning.

Changes:
- `pages/arxiv-digest.html`: new masthead/branding and SEO; data model `ISSUES` → `EDITIONS` with unified `items` (`kind:'paper'|'news'`,
  `section:'research'|'industry'`); newspaper layout with Research and Industry & News sections, an Edition selector that includes a
  rolling "This Week" aggregate (last 7 days), and Section + Topic filters. News cards use a `news` badge and a `source`+`url`.
- Scheduled task "AMO Toolkit research digest" → renamed "The AMO Daily", switched monthly→daily (CRON_TZ=America/Denver 48 5 * * *),
  prompt rewritten for the daily multi-source flow (re-signed on the Mac). Runbook rewritten (`docs/arxiv-digest-runbook.md`).
- Rebranded labels only (keys/hrefs unchanged): js/main.js showcase + search keywords, js/search-sections.js method-section entry,
  records.html, mid-circuit.html, start-here.html, llms.txt, llms-full.txt. `test_arxiv_digest` updated for the new model.

Inaugural edition 2026-12-25 (window 16–25 Dec), all read on their primary pages:
- Research — Seubert et al., "A scanning Purcell camera monitoring neutral atoms in an optical-tweezer array", arXiv:2612.38054 (22 Dec; ≥99.9% detection in ~15 µs/trap, loss ~10⁻⁴).
- Research — Aasen et al., "Theseus: … continuously operating fault-tolerant neutral-atom quantum memory", arXiv:2612.35071 (21 Dec; modelled service 5–8 ms d3–11, suppression 4.0 X / 6.5 Z).
- Research — Warttmann et al., "Measurement-free quantum error correction of erasure errors", arXiv:2612.26230 (16 Dec; [[4,1,2]] code, theory, break-even in relevant rates).
- News — "Infleqtion to install a Sqale neutral-atom processor at NVIDIA's quantum research center", infleqtion.com (1 Dec; Sqale ↔ GB200 NVL72 over NVQLink).
- News — "Pasqal turns neutral-atom measurements into 'quantum fingerprints' for molecular ML", The Quantum Insider (1 Dec; MUTAG 188 molecules, hybrid best in 10/12; no quantum-advantage claim; NeurIPS 2026).
- News — "The year in quantum: top industry, policy and funding stories of 2026", The Quantum Insider (23 Dec).

Left out: Infleqtion's 30-logical-qubit result (Sept 24 2026 — too old to headline; cited as context in the NVIDIA item);
arXiv:2612.41082 (optical memory interconnect) and 2612.34000 (Yb inner-shell clock) — strong candidates but arXiv fetch was
rate-limited at build time, so not verified; pick them up in a future edition.

## 2026-12-28 — Monday edition (scheduled run)

Window 25–28 Dec 2026 (holiday weekend; arXiv and newsrooms quiet). Also picked up three preprints submitted 24 Dec that the
launch edition did not use (2612.41082 had been deferred there). Every item read on its arXiv abstract page or the article itself.
`EDITIONS` now holds 2 editions (under the 30 cap, nothing trimmed). ld+json dateModified → 2026-12-28.

Added:
- Research — He et al. (B. Zhao, J.-W. Pan), "Continuous loading of 1080 ¹⁷¹Yb tweezer arrays in dual-wavelength magic-angle optical tweezers", https://arxiv.org/abs/2612.40601 (24 Dec; 1080 sites, ~98.4% average filling; abstract gives no fidelity/loss/temperature).
- Research — Zheng, Yu, Gao, "Logical performance of erasure-aware quantum memories with a native three-qubit Rydberg gate", https://arxiv.org/abs/2612.40682 (24 Dec; theory; thresholds +35–44%, break-even CZZ/CZ fault ratio ~1.5 planar / ~2 cluster; no clear intrinsic advantage).
- Research — Distante, Gündoğan, "A broadband optical memory interconnect for reconfigurable neutral-atom processors", https://arxiv.org/abs/2612.41082 (24 Dec; proposal; modelled 23.7% → 67.5% collection vs 73.3% memory efficiency at 100 MHz; 1.3 MHz Bell-pair rate, 99.79% conditional fidelity).
- News — The Quantum Insider, "Where Is Quantum Headed in 2027? We Asked the Experts", https://thequantuminsider.com/2026/12/28/where-is-quantum-headed-in-2027-we-asked-the-experts/ (28 Dec; ~29 contributors; Strouken/Cosylab: 10,000 atoms under continuous control in 2027; Gokhale/Infleqtion: QPU–GPU real-time error feedback).

Promotions (Monday check): none. 2612.38054, 2612.35071 and 2612.26230 each still show only v1 and no journal reference
(note: the fetch service served stored copies of those abs pages dated 26, 23 and 17 Dec respectively).

Left out:
- arXiv:2612.34000 (Yb inner-shell clock, deferred from 25 Dec) — arXiv fetch rate-limited three times; still not verified. Try again.
- arXiv:2612.40307 (site-selective amplitude/phase control for ion and atom arrays, seen in a 25 Dec listing snippet) — abs page rate-limited, title not confirmed.
- arXiv:2612.40177 (three-qubit gates via Rydberg antiblockade, 24 Dec) — seen only on a summary site; not opened. Theory.
- Physics World, "Quantum science and technology: highlights of 2026" (28 Dec) — fetch rate-limited twice, not read.
- The Quantum Insider, Los Alamos "just toys" interview (26 Dec) — general QC opinion, not AMO/neutral-atom; skipped to avoid padding.
- Atom Computing Toronto photonics R&D office (Quantum Computing Report, 18 Dec) — before the window.
- QuEra 2:1 qLDPC (April 2026), Infleqtion ProQure (6 Dec) and JPMorganChase (10 Dec), NEC–QuEra MOU (7 Dec) — before the window.
- Possible records note for the monthly check: 2612.40601 reports a 1080-site continuously loaded ¹⁷¹Yb array at ~98.4% filling (not the largest array overall; the PRL metasurface array traps 11,000 atoms). Not added to records.html.

## 2026-12-29 — Tuesday edition (scheduled run)

Window 28–29 Dec 2026 (first arXiv mailing after the holiday, Tue 29 Dec), plus three 21–25 Dec preprints and one 22 Dec
announcement not yet covered. WebFetch of arxiv.org was rate-limited again, so every arXiv abstract was read in the built-in
browser on its /abs/ page (and the HTML of 2612.45120 for the species and trap details). `EDITIONS` now holds 3 editions
(under the 30 cap, nothing trimmed). ld+json dateModified → 2026-12-29. Not a Monday, so no promotion check.

Added:
- Research — Yu et al. (B. Song, Peking University), "Photon-scattering suppression in fast multi-atom tweezer imaging", https://arxiv.org/abs/2612.45120 (28 Dec; ¹⁷⁴Yb BEC, ~3,000 atoms, peak density 10¹⁶ cm⁻³, ~1.2 µm 532 nm tweezer, 3 µs 399 nm probe; no fidelity figure in abstract).
- Research — Liu, Cao, Shi, Acar, "Belief-Matching with Pauli Envelopes for Atom-Loss Decoding on Surface Codes", https://arxiv.org/abs/2612.40386 (24 Dec; simulation; up to 18.7× memory / 78.1× transversal CNOT at d=13 pure loss vs Envelope-Matching; within 2× of Envelope-MLE at d=5, ~100× faster; <0.41 ms/round to d=11, <0.79 ms to d=9). Covered by The Quantum Insider 29 Dec (https://thequantuminsider.com/2026/12/29/error-correction-method-cuts-impact-of-atom-loss-in-quantum-computing-simulations/), used as context in `why`/lead rather than as a separate news item. Affiliations (CMU; QuEra/U Michigan) appear only in TQI, not on the abs page, so not put in `who`.
- Research — Zhao, Zhang, Wang, Liu, "Joint Compilation of AOD and Dynamic-SLM Transport in Neutral-Atom Arrays", https://arxiv.org/abs/2612.41837 (25 Dec; modelled; 37.9× faster than NEAT, +6.58 bp/CZ; no SLM gain at 700 µs frames; +17.42 bp at projected 2 µs).
- Research — Kawasaki et al., "Spectroscopy of an inner-shell clock transition in ytterbium-171 with 27 Hz accuracy", https://arxiv.org/abs/2612.34000 (21 Dec; deferred twice, now verified; magic 375 968.53(60) GHz; absolute 695 171 054 857 056.9 ± 7.2 stat ± 25.6 syst Hz vs ⁸⁷Sr clock).
- News — Infleqtion to acquire Rydberg Technologies (+ Rydberg Photonics GmbH), Business Wire 22 Dec 2026 (date confirmed on the finviz copy of the release), https://www.morningstar.com/news/business-wire/20261222538245/infleqtion-to-acquire-rydberg-technologies-accelerating-the-commercialization-of-quantum-rf-sensing (no price; closing expected 2027).

Left out:
- PRL 137, 263401 "Gate-Based Readout and Cooling of Neutral Atoms" (doi 10.1103/8ncv-2mcx, published 22 Dec) — the APS page showed a "verify you are human" check; left untouched, not read. Strong candidate: try again next run.
- arXiv:2612.40307 — the 25 Dec snippet title was wrong; the abs page is "Fractal geometries of matter-wave interference in driven atomic collisions" (Cs BEC loss spectroscopy). Not hardware; skipped.
- arXiv:2612.40177 (three-qubit gates via Rydberg antiblockade, theory, 24 Dec; abs page lists a related DOI 10.1103/fdgq-xtyn) — simulation-only gate proposal; yesterday already had three-qubit-gate theory. Skipped.
- arXiv:2612.42166 (disorder-operator diagnostics of SPT phases in 2D Rydberg arrays, QMC theory, 25 Dec) — quantum simulation theory, not hardware.
- arXiv:2612.26882 (Dy light-assisted collisions in tweezers, 16 Dec) — older than this window; possible future pick if a quiet day.
- Rigetti 108-qubit system accepted by C-DAC (GlobeNewswire, 29 Dec) — superconducting, outside the AMO scope.
- Qarakal Quantum / QUARC-IL Israeli national QC center, $75M (GlobeNewswire, 29 Dec) — read; Qarakal is superconducting and the release names no atom-based hardware.
- BizWest 28 Dec on Infleqtion's $18.2M ProQure contract — late coverage of the 6 Dec announcement already left out as before the window.
- Pasqal Saudi-market article (jawlah.co, 26 Dec) — secondary follow-up of the 17 Dec HUMAIN MoU; not opened.
- Records: nothing new for the records check today.

## 2026-12-30 — Wednesday edition (scheduled run)

Window 29–30 Dec 2026 (the Wed 30 Dec arXiv mailing, papers submitted 29 Dec), plus the held-over PRL and one 21 Dec
announcement not yet covered. WebFetch of arxiv.org was rate-limited after two pages, so the 30 Dec physics.atom-ph and quant-ph
"new" lists and the abs pages of 2612.45709, 2612.46369, 2612.46929 and 2612.46409 were read in the built-in browser; 2612.46154,
2612.46451 and 2603.21643 were read on their abs pages via WebFetch. `EDITIONS` now holds 4 editions (under the 30 cap, nothing
trimmed). ld+json dateModified → 2026-12-30. Not a Monday, so no promotion check.

Added:
- Research — Cao et al. (A. M. Kaufman), "High-fidelity single-qubit gates for optical qubits", https://arxiv.org/abs/2612.46369 (29 Dec; >100 Sr optical qubits; Clifford F = 0.9999606(14); F = 0.9999509(18) with commercial laser technology).
- Research — Ma et al., "Independent control and programmable assembly of alkali and alkaline-earth-like atoms in optical tweezer arrays", https://arxiv.org/abs/2612.46154 (29 Dec; ⁸⁷Rb + ¹⁷⁴Yb; >99.9% discrimination per species; Rb–Yb pair effective lifetime 1.37(15) s).
- Research — Boguslawski, Xin, Barrios, Chapman, "Selective driving of degenerate hyperfine transitions with circularly polarized microwaves", https://arxiv.org/abs/2612.45709 (29 Dec; ⁸⁷Rb BEC; suppression 43.9(7) / 39.1(2), axial ratio 0.40 dB; Λ transfer 99.6(1)%; 1.5 µT bias).
- Research — Tsai et al. (M. Endres), "Gate-based readout and cooling of neutral atoms", Phys. Rev. Lett., DOI 10.1103/8ncv-2mcx, arXiv:2603.21643. Held over twice; read on the APS accepted-paper page https://journals.aps.org/prl/accepted/10.1103/8ncv-2mcx (accepted 9 Nov 2026) — the APS abstract page still failed to load, so the 22 Dec publication date / 137, 263401 reference (seen only in a search snippet) is NOT used; `when` says "accepted 9 Nov 2026". The abstract has no numbers, so `num` says so. If a later run can open the abstract page, set `when` to the published date.
- Research — Santini, Erbin, Villaret, Vitale, "Hamiltonian engineering on Rydberg atom arrays with sub-ensemble controls", https://arxiv.org/abs/2612.46451 (29 Dec; theory + exact 4×4 simulation; no headline figures). Affiliations not on the abs page, so not given.
- News — Pasqal and FPT, seven-year agreement for a 140-qubit Orion Gamma at FPT AI Factory, Vietnam (operational expected 2027; no value given), https://www.globenewswire.com/news-release/2026/12/21/3425033/0/en/pasqal-and-fpt-to-deploy-vietnam-s-first-100-qubit-quantum-computer-and-advance-the-quantum-computing-ecosystem-across-asia.html (21 Dec; earlier editions had not covered it).

Left out:
- arXiv:2612.46929 (Linke group, DV–CV state transfer on a trapped-ion processor, 29 Dec) — read; trapped-ion, not neutral-atom; a possible pick for a quiet day if ions are wanted.
- arXiv:2612.46409 (QShell, FPGA shell for QEC decoders, 29 Dec) — read; platform-agnostic decoder infrastructure with no atom-array link in the abstract; skipped to keep the edition AMO-centred.
- arXiv:2612.46502 (multilevel rate-equation model of a six-beam ⁸⁷Rb MOT, 29 Dec) — title/abstract seen in a search result only; teaching-level MOT modelling, lower priority; not opened.
- arXiv:2612.47066 (Rb ground-state quantum beats for magnetometry, model) and 2612.45599 (spin-exchange Bloch equations) — vapour-cell/magnetometry theory, outside the hardware scope; not opened.
- arXiv:2609.10079v2 (loss-correcting FTQC architecture for neutral atoms) — a 29 Dec replacement of a September paper, not new.
- arXiv:2612.14493 (Infleqtion logical IQP circuits, 30 logical in 80 physical qubits, mid-Dec) — seen only on a group publications page; before the window and the 30-logical-qubit result was already used as context on 25 Dec. Not opened.
- The Quantum Insider, UC San Diego / California $30M Quantum California package (30 Dec) — read; no atom-based hardware named. IBM–California Quantum FAST grant (29 Dec) — superconducting; not opened.
- The Quantum Insider, EC €25M QKD-in-space contract (30 Dec) — photonic QKD, outside scope.
- The Quantum Insider, "Quantum computer errors are down to five in a million" (29 Dec) — general explainer; not opened.
- Records: 2612.46369 reports single-qubit Clifford fidelity 0.9999606(14) on >100 Sr optical qubits — worth checking against the Records Board's single-qubit / optical-qubit entries in the monthly records check. Not added to records.html.

## 2026-12-31 — Filter redesign, reading tools, and three front-page features

Saumitra asked (live chat) for a design/structure review of the page. Flagged issues: the 38-pill flat topic filter filling more
than a full mobile screen before any content; no visual hierarchy between a landmark result and a minor one; no images/figures;
no passive delivery (RSS/email). Saumitra asked to improve the hierarchy, visuals and passive-delivery points; a second,
concurrent pass (by Gemini) reworked the filter bar and reading tools independently in the same file. Both sets of changes are
combined below, applied on top of each other without reverting either.

Gemini's pass (already applied when this entry was written; not authored by Claude):
- Topic filters: the flat 38-tag wall → 7 curated buckets (Gates & Readout, Arrays & Control, Error Correction, Clocks & Sensing,
  Networking & Hybrid, Industry & Field, plus All) shown by default, with the old per-tag pills moved into a collapsible
  "More filters" drawer — this was independently the fix for the mobile filter-wall issue Claude had flagged.
- Per-card `inferMethod()` badge (Theory / Sim vs Experiment) and `extractStats()` headline-figure pills pulled out of `num`.
- Global Full/Compact view toggle (`mode`, persisted), a `~N min read` estimate per section and per view, a local "Saved" reading
  list (star/save button, `localStorage`/`AMOStore`-backed, its own pseudo-section), a 1-click "copy direct link" button per card,
  and a richer "This Week" lead sentence (`weekLead`) summarizing counts and the week's busiest themes (`themeCounts`/`topThemes`).

Claude's pass (this entry, layered on top of Gemini's version, same file):
- **"Pick of the day"**: `cardHTML(it, isPick)` / `sectionHTML(title, items, allowPick)` now give the first (top) item of the
  Research section, in every view except Saved, a highlighted "★ Today's pick" treatment (accent border + label), while keeping
  every other per-card feature (method badge, stat pills, save/copy actions, compact-mode details) unchanged.
- **Busiest-themes sparkline**: a new `sparkHTML()` renders Gemini's existing `themeCounts` (already computed for the week's lead
  sentence) as a clickable horizontal bar chart in the "This Week" view only; clicking a bar sets the bucket filter, reusing the
  same bucket-pill click behavior already in `render()`.
- **RSS feed**: new `scripts/build_feed.js` extracts the untouched `EDITIONS` literal (via `Function()`, same technique the test
  suite and runbook already use) and writes a static RSS 2.0 `feed-amo-daily.xml` at the repo root (per-item title/link/guid/
  pubDate/category/description); added a `<link rel="alternate" type="application/rss+xml">` autodiscovery tag and a visible
  "📡 RSS" link next to the existing "how it's put together" link in the page footer stamp. Rebuild it any time `EDITIONS`
  changes (`node scripts/build_feed.js`); it is static, not built on request. Email digest was intentionally left as a follow-up
  (e.g. via an RSS-to-email service) rather than implemented, since it would need a new external account Saumitra hasn't named.

Verification: `node -e "new Function(...)"` syntax-checked the full inline script; a Node harness with stub DOM elements ran
`render()` end-to-end for both the "This Week" view and a single-edition view with no exceptions, confirmed exactly one
`dg-pick-label` per Research section, confirmed the sparkline renders only for the week view, and confirmed the RSS link's
apostrophe-escaping is correct in the rendered `dgStamp` HTML. `feed-amo-daily.xml` validated with `xmllint --noout`. The
`EDITIONS` literal is byte-for-byte unchanged (`git diff` shows no changed lines inside it). `python3 tests/formula_regression.py`
passes all 53 tests, including the Safari lookbehind-regex check (no `(?<=` / `(?<!` was introduced) and the EDITIONS/page-link
integrity checks.

## 2026-12-31 — Thursday edition (scheduled run)

Window 30–31 Dec 2026 (the Thu 31 Dec arXiv mailing, papers submitted 30 Dec — a thin holiday mailing: 6 new atom-ph, 93 new
quant-ph, 4 new quant-gas), plus one 23 Dec Nature paper no earlier edition had covered. The 31 Dec "new" lists for
physics.atom-ph, quant-ph, cond-mat.quant-gas and physics.optics and every arXiv abs page used were read in the built-in browser
(WebFetch of the atom-ph list returned a stale 3 Dec cached copy). The Nature page was read in the built-in browser (WebFetch
failed). No neutral-atom industry news with a primary source fell in the window, so the edition has no news item and the lead
says so. `EDITIONS` now holds 5 editions (under the 30 cap, nothing trimmed). ld+json dateModified → 2026-12-31. Feed rebuilt
(5 editions, 25 items; xmllint OK). Not a Monday, so no promotion check.

Added:
- Research — Holland, Welsh, Lu, Wellnitz, Chen, Rey, Cheuk, "Creating spin-squeezed states of molecules trapped in optical tweezers", Nature, published 23 Dec 2026, https://doi.org/10.1038/s41586-026-11481-9 (https://www.nature.com/articles/s41586-026-11481-9; CaF; up to 2.2(3) dB metrological gain, 3.0(3) dB with measurement correction; enhancement persists up to 100 ms in hyperfine storage states). Before the window, but not covered by any edition; held over like the 21 Dec Pasqal item. No arXiv id looked up; affiliations not read, so not given.
- Research — D.-B. Zhang, "Dark Fragment Sizes from Blockade-Organized Quantum Interference in Rydberg Atom Arrays", https://arxiv.org/abs/2612.47973 (30 Dec; theory + simulation; no headline figures).
- Research — Ru, Wang, Chen, Gao, "Phase-Coherent Multitone Microwave Generation for Quantum Control", https://arxiv.org/abs/2612.47915 (30 Dec; RMS errors 0.682% / 0.342°; two controllers, stable phase at 100 MHz, subnanosecond mean offset; NV-centre demo, not atoms).
- Research — Wang, Pan, Zhao, "Positive Field Shift Linking Solid-State and Trapped-Ion 229Th Nuclear Clocks", https://arxiv.org/abs/2612.48184 (30 Dec; theory; CaF2 shift +148(20) MHz; Th4+ 2 020 407 241(20) MHz, Th3+ 2 020 406 670(100) MHz; >400 MHz below current search targets). No page key fits (no clock page yet), so `pages: []`.

Left out:
- arXiv:2612.48668 (Ghosh … Lett, dissipative solitons in a Rb-vapour four-wave-mixing OPO, 30 Dec) — read; already published (APL Photonics 11, 106111 (2026), DOI 10.1063/5.0343035) and vapour-cell nonlinear optics rather than array hardware.
- arXiv:2612.48410 (Li … Roushan, imaging 2D magnetic fields by reversing scrambling, 49-qubit array) — read; superconducting qubits, outside scope.
- arXiv:2612.47623 (cycle-level FTQC architecture simulator) — read; platform-agnostic, no atom-array link in the abstract (same reasoning as QShell on 30 Dec).
- Other 31 Dec atom-ph new entries (strong-field ionization ×2, rainbow scattering, photoelectron interferometry) — titles/abstracts seen on the list; outside the hardware scope.
- The Quantum Insider, "French National Quantum Update: December 2026" (31 Dec), https://thequantuminsider.com/2026/12/31/french-national-quantum-update-december-2026/ — read; a roundup of items dated 1–21 Dec. Its neutral-atom items (CoPaNA, launched 24 Nov per Pasqal's newsroom; Pasqal–FPT) are old or already covered. It also lists PROQCIMA Phase 2 selections (Alice & Bob, Quandela, Quobly, €36M each, 11–14 Dec) from secondary sources only; not used.
- Atom Computing $355M Series D at $5.9B (announced 8 Dec; TQI https://thequantuminsider.com/2026/12/08/atom-computing-raises-355-million-series-d-5-9-billion-valuation/) — seen in search results only, not opened; three weeks before the window and before the daily began. A possible catch-up item if Saumitra wants one.
- Quantum Computing Report news list (read): Rigetti 108-qubit system acceptance at C-DAC (29 Dec, superconducting), Israel sandbox/NIS 250M centre (28–29 Dec), US PQC guidance (30 Dec) — outside the atom/AMO scope.
- Phys. Rev. Research 8, 043261 (near-deterministic tweezer loading via repulsive barricades, 17 Dec) and 8, 043268 (minimally destructive fast imaging with coherent excitation, 17 Dec), and PRX 16, 041074 (Rydberg-array spectral functions, 10 Dec) — seen in search results only, not opened; before the window. Candidates for a future quiet day if their pages can be read.
- Tsai et al. PRL (30 Dec edition): the APS abstract page showed a Cloudflare "verify you are human" check in the built-in browser, so it was left untouched and the published date (22 Dec, PRL 137, 263401, seen only in a search snippet) is still NOT used; arXiv:2603.21643 shows no journal ref yet. `when` stays "accepted 9 Nov 2026".
- Records: nothing today looks like a records-board candidate (the 2.2(3) dB molecular squeezing could be noted under molecules if the board tracks that).

## 2027-01-01 — Friday edition (scheduled run)

Window 31 Dec 2026 – 1 Jan 2027 (the Fri 1 Jan arXiv mailing, papers submitted 31 Dec: 5 new atom-ph, 108 new quant-ph, 2 new
quant-gas, 14 new physics.optics), plus one Phys. Rev. X paper from late December that no earlier edition had covered. The four
"new" lists and every arXiv abs page used were read in the built-in browser (WebFetch of the atom-ph list again returned the stale
3 Dec cached copy). No neutral-atom industry news with a primary source fell in the window, so the edition has no news item and
the lead says so. `EDITIONS` now holds 6 editions (under the 30 cap, nothing trimmed). ld+json dateModified → 2027-01-01. Feed
rebuilt (6 editions, 30 items; xmllint OK). Not a Monday, so no promotion check.

Added:
- Research (pick) — Hu, Li, Jia, … Covey, "An atomic quantum processing architecture with streamed ancilla arrays", https://arxiv.org/abs/2612.50999 (31 Dec; experiment; ancillas at 0.55 m/s, two-qubit gates ≳97%, four-atom GHZ, galvo-tracked imaging of moving atoms). Affiliations not on the abs page, so not given.
- Research — Šumarac, Qiu, Tsesses, … Lukin, Vuletić, "Controlling Rydberg atom-polariton interactions: from exceptional points to fast readout", Phys. Rev. X, DOI 10.1103/bm5h-5jpx, arXiv https://arxiv.org/abs/2601.06345. Held over: published in December before the window (MIT News, 23 Dec: https://news.mit.edu/2026/physicists-use-light-to-see-atom-without-illuminating-it-1223, which gives the journal and DOI). The APS abstract page showed a Cloudflare "verify you are human" check in the built-in browser, so it was left untouched and the journal page was NOT read; marked peer-reviewed on the strength of MIT News's statement of publication and DOI. The arXiv abs page (no journal-ref yet) and arXiv HTML v1 were read; the figures (47(5)% single shot within 30 µs; 79(4)% with 20 × 10 µs repetitions; ~90% preparation; path to ~99%) are from v1 and the entry says they are unchecked against the published version. Secondary coverage (ScienceAlert, Xenospectrum, etc.) mentioned ~20 µm separation and ~200 atoms per cloud; not used because it was not confirmed in a primary source. Exact PRX publication date (22 Dec per secondary sites) not used for the same reason. Re-check `when`/`num` when the APS page can be read.
- Research — He, Gu, Xu, "AtomLossFEED: decoding delayed erasures with an effective energy", https://arxiv.org/abs/2612.50799 (31 Dec; simulation; [[144,12,12]] BB code, 3.6–5.6× lower logical error than reported BLT-8 at p = 0.2–0.6%; matches reported integer-programming MLE on surface codes).
- Research — Borisov, Safin, "Reducing master-clock phase-noise infidelity in quantum processors with a room-temperature sapphire oscillator", https://arxiv.org/abs/2612.49501 (31 Dec; calculated infidelities; −163 dBc/Hz floor, >20 dB 1/f³ suppression, 2–4 orders lower infidelity, 10⁻⁹–10⁻⁷ from 50 ns to 100 ms).
- Research — Maroń, Pachucki, "Helium fine structure through order mα^8 and the fine-structure constant", https://arxiv.org/abs/2612.50430 (31 Dec; theory; corrections 3.91(1) / −1.73(1) kHz; intervals 29 616 955.12(3) and 2 291 176.60(3) kHz; >50× lower uncertainty; α⁻¹ = 137.035 999 41(15)). No page key fits, so `pages: []`.

Left out:
- arXiv:2612.49829 (Wang … Feng, entanglement-assisted non-Hermitian sensing with two trapped ions, 31 Dec) — read; an ion-trap sensing experiment whose gain is conditional on postselection; outside the neutral-atom hardware focus on a day with stronger items.
- arXiv:2612.50877 (Argüello … Wölk, multi-qubit gate compilation with global Ising interactions, 31 Dec) — read; theory with a trapped-ion (MAGIC) noise model; no atom-array link in the abstract.
- arXiv:2612.50403 (Wen, Liu, generalized spin squeezing and cat states, 31 Dec) — read; abstract many-body theory, no concrete hardware proposal.
- arXiv:2612.50260 (Maroń, Pachucki, α⁷m²/M recoil corrections in hydrogenic systems) — title/abstract seen on the list; a companion precision-theory paper, one Pachucki item is enough today.
- Other 1 Jan atom-ph/quant-gas/optics entries (Area2Atom cluster structures, H₂⁺ dissociative recombination, edge-plasma rate coefficients, graphene nanophotonics, etc.) — titles/abstracts seen on the lists; outside scope.
- The Quantum Insider 30–31 Dec (French update already noted on 31 Dec; PolyU QKD network; US PQC statement; seven predictions for 2027; EC €25M space QKD; UCSD $6M initiative) — listing read; none on neutral-atom/AMO hardware.
- QuEra video "Why buy a quantum computer instead of renting one" (Yuval Boger on theCUBE, listed in Bob Sutor's 31 Dec daily update) — a video interview, not an announcement; not opened.
- Infleqtion UK ProQure $18.2M (BizWest 28 Dec) — the underlying announcement was 6 Dec, already noted as before the window. Pasqal in Saudi Arabia (jawlah.co, 26 Dec) — secondary interview piece, no primary source; not opened.
- Fujitsu $1.8bn build-up (Nikkei, 31 Dec) — superconducting/colour centres, outside scope; paywalled.
- Records: nothing today looks like a records-board candidate. The helium α⁻¹ value is an independent determination but its stated uncertainty is larger than the best atom-recoil values; the ≳97% moving-atom gate is below stationary-gate records.

## 2027-01-02 — Saturday edition (scheduled run)

Window 1–2 Jan 2027. arXiv has no Saturday mailing: the physics.atom-ph and quant-ph "new" lists (read in the built-in browser)
still showed the Fri 1 Jan mailing, already covered, and a keyword scan of the 180 quant-ph entries found no atom-array paper that
the 1 Jan edition had missed. No neutral-atom journal paper or company announcement from the window could be read at its source,
so this edition catches up on three December papers and one December announcement that earlier editions had flagged or missed,
and the lead says so. `EDITIONS` now holds 7 editions (under the 30 cap, nothing trimmed). ld+json dateModified → 2027-01-02.
Feed rebuilt (7 editions, 34 items; xmllint OK). Not a Monday, so no promotion check.

Added:
- Research (pick) — Yokoyama, Kashimoto, Shibata, … Takasu, Takahashi (Kyoto University; Yaqumo Inc.), "Minimally destructive fast imaging of single atoms in an optical tweezer array with coherent excitation", Phys. Rev. Research 8, 043268, published 17 Dec 2026, DOI 10.1103/yk8d-43rk (https://journals.aps.org/prresearch/abstract/10.1103/yk8d-43rk, read via WebFetch, stored copy of 18 Dec), arXiv https://arxiv.org/abs/2605.24175 (read in the built-in browser; v2, no journal-ref yet). ¹⁷⁴Yb; 99.89(5)% discrimination, 98.80(44)% survival, 17.6 µs; heating about half of the incoherent scheme. This is the paper left out on 2026-12-19 because its journal page could not be opened; it is now published and read.
- Research — Baldock, Matthies, Caldwell, Williams (Durham; UCL), "Near-deterministic loading of optical tweezer arrays via repulsive barricade potentials", Phys. Rev. Research 8, 043261, published 17 Dec 2026, DOI 10.1103/91d5-q7lf (https://journals.aps.org/prresearch/abstract/10.1103/91d5-q7lf, WebFetch stored copy), arXiv https://arxiv.org/abs/2604.22406 (abs page and HTML v2 read in the built-in browser). Proposal with 3D semiclassical Monte Carlo simulations; abstract: >1 s lifetimes, >80% after four cycles; arXiv v2 conclusion: 1.3(3) s for ⁸⁷Rb and CaF, predicted 87% / 81% after four cycles. Affiliations from the arXiv HTML. Flagged on 2026-12-31 as a quiet-day candidate.
- Research — Biagioni, Bonvalet, Dardier, Bloch, Hofer, Browaeys, Ferrier-Barbut, "Light-assisted collisions between two dysprosium atoms in optical tweezers", https://arxiv.org/abs/2612.26882 (16 Dec; read in the built-in browser; no headline figures in the abstract). Flagged on 2026-12-29 as a quiet-day candidate. Affiliations not on the abs page, so not given.
- News — DLR Quantum Computing Initiative, "Next milestone in neutral-atom research: PlanQc demonstrates a 2-qubit gate", https://qci.dlr.de/en/next-milestone-in-neutral-atom-research-planqc-demonstrates-a-2-qubit-gate/ (15 Dec 2026; DiNAQC project; Sr; global single-qubit 99.7% on 100 qubits by randomised benchmarking; first two-qubit gates shown as blockade Rabi oscillations, no fidelity; SPAM characterised, no values; final milestone summer 2027). Not covered by any earlier edition.

Left out:
- Shalev, Levi, Malkinson, Hen, Stern, Bar-Gill, "Hybrid magnetometry using diamond nitrogen-vacancy centers and rubidium cells", Science Advances, DOI 10.1126/sciadv.aek6516 (in press / published 1 Jan 2027 per the Hebrew University release https://www.afhu.org/2027/01/01/two-are-better-than-one-tiny-flaws-in-diamond-together-with-an-atomic-vapor-cell-read-magnetic-fields-more-precisely/ and TQI 1 Jan). In the window, but the science.org page showed a Cloudflare "verify you are human" check in the built-in browser, which was left untouched; the arXiv preprint (2508.15638v1) quotes "beyond 10 dB", which differs from the release's measured ×2 (strength) / ×3 (direction) and simulated >×10 in shielding, so the published numbers could not be confirmed. Also vapour-cell magnetometry, which earlier editions have treated as outside the array-hardware scope.
- Eurasia Review / Indo-Pacific Defense FORUM, "AUKUS Partners Turn Quantum Research Into Maritime Capabilities" (1 Jan 2027) — read; a roundup of 2025–26 events (QuantX/Adelaide clock trials Nov 2025, Infleqtion Tiqker at sea in 2026, Q-CTRL Coral Sea trials Aug 2026); nothing new in the window.
- Lin, Mei, Zhang, "Cold atomic ensembles as quantum antennas for distributed networks of single-atom arrays", PRA 114, L060602 (9 Dec 2026) — seen on the PRA Letters list (stored copy); proposal, before the window and not opened on its own page. Possible future quiet-day pick.
- Fujitsu–Yaqumo STAR testing (electronicsforu, 9 Sep 2026) — old.
- Motley Fool pieces on Infleqtion (1 Jan) and "Themes to watch in 2027" (2 Jan) — investment commentary, not announcements.
- QuEra theCUBE video (in Bob Sutor's 31 Dec update) — already left out on 1 Jan.
- Quantum Zeitgeist 1 Jan write-ups of 2612.50999 and 2612.50799 — both already in the 1 Jan edition.
- Atom Computing $355M Series D (8 Dec) — still not opened at a primary source; left for Saumitra to decide on as a catch-up item.
- Records: nothing today looks like a records-board candidate. The Yb imaging figures (99.89(5)% / 98.80(44)% in 17.6 µs) could be compared with the board's fast-imaging entries in the monthly check.
