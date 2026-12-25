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
