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
