# Link Audit — 2026-12-06

Scope: rotation re-check of the link audit (last full external sweep `link-audit-2026-09-16.md`, last incremental sweep `link-audit-2026-09-27.md`). Since 09-27 the site gained roughly a dozen new or substantially-reworked pages and sections — Control Systems, Automate the Experiment, Teach, 19 Python notebooks, the book (*Building with Atoms*, two editions), Follow One Atom, the Apparatus Map, the Records Board, the AMO Group Finder rebuild, the Quantum Industry Map reorder, the Paper Roadmap rebuild, the four Career comparison-page rebuilds, and the Remote Entanglement rework — none of whose links had been checked for liveness since they were added. This pass covered (1) a full static internal-link/anchor/asset resolution sweep across the whole site including the three newest pages and the book, which postdate the 2026-11-22 site audit's own internal-link check, and (2) a fetch-verification sweep of every non-paper external link (company, press, vendor, datasheet, GitHub, personal-site URLs) added or reworked since 09-27.

The 2026-11-22 site audit noted the sandbox's egress proxy blocks most external hosts and left the ~580-link external inventory (as it stood then) unchecked; this run instead used a research subagent with WebFetch/WebSearch, the same method the 09-16 and 09-27 passes used, which does reach the open web.

## Method

- **Internal links, anchors and assets:** a static resolver (run against the live filesystem on Saumitra's Mac, no network needed) extracted every `href="…"` and `src="…"` from all 40 `pages/*.html`, `home.html`, `404.html` and `book/index.html`, normalized relative paths, root-absolute `amotoolkit.com/…` self-links, and `#fragment`s, and checked each target file exists and (for fragments) that the target page actually has that `id`/`name`. Checked **2,277 internal hrefs** and **538 image/CSS/JS/PDF asset references** across 43 files. A handful of regex hits on JS template-literal strings inside inline `<script>` blocks (e.g. `href="${esc(e.href)}"` in the book's and group-finder's/apparatus's dynamically-rendered link builders) were inspected and are not real hrefs — excluded as false positives, not fixed.
- **External links:** extracted every `href="https?://…"` from the pages added or reworked since 09-27 (Control Systems, Automate the Experiment, Follow One Atom, Apparatus, Records, Teach, Fidelity Budget, Cavity QED, Remote Entanglement, Quantum Industry Map, Paper Roadmap, the four Career comparisons, AMO Group Finder, and home) — 299 hrefs, 98 of them non-paper (company/press/vendor/datasheet/GitHub/personal-site links; the remaining 201 are `doi.org`/`arxiv.org`/`nature.com`/Colab links, see below). A research subagent fetch-verified all 98 non-paper links via WebFetch, cross-checking with WebSearch, Crossref's API or GitHub's API whenever a direct fetch was bot-blocked or JS-rendered (same escalation pattern as the 09-16/09-27 passes), and classified each as LIVE / DEAD / REDIRECT-OK / INCONCLUSIVE. Every "DEAD" or proposed-replacement candidate would have been independently re-verified before any edit, per the site's established convention — moot here, since none came back dead.
- **DOI/arXiv format sanity check:** all 76 `arxiv.org` and 219 `doi.org` hrefs site-wide were pattern-checked (valid `YYMM.NNNNN[N]` or legacy `category/YYMMNNN` arXiv ids; `doi.org/10.…` prefix) rather than individually fetched — these are stable, content-addressed identifiers the 09-16 audit already bucketed as near-zero-rot-risk, and nothing in this sweep suggests that's changed.

## Findings

**Nothing broken.** 0 of 2,277 internal hrefs, 0 of 538 asset references, and 0 of 98 freshly-checked external links were dead.

- **External, non-paper (98 checked):** 92 LIVE, 6 REDIRECT-OK (all to the correct canonical/replacement target, not a downgrade — e.g. `link.aps.org/doi/…` → the matching `journals.aps.org/…/abstract/…` page; `quantum.ibm.com` → `quantum.cloud.ibm.com/`; `microsoft.com/en-us/quantum` → `azure.microsoft.com/en-us/solutions/quantum-computing`; Saumitra's own `curious-writings` GitHub Pages redirect), 0 DEAD, 0 INCONCLUSIVE.
- **DOI/arXiv format check (295 links):** no malformed DOIs, no malformed arXiv ids. The handful of pre-2007 legacy-format ids (`quant-ph/0103121`, `cond-mat/9904034`, `cond-mat/0010440`, `physics/0512084`, `quant-ph/0002077`, `quant-ph/0101012`) are correctly unslashed-category style and were already individually verified live in the 09-16/09-27 passes.
- **Internal links/anchors/assets:** every relative and root-absolute link across all 40 pages, home, 404 and the book resolves to a real file, and every `#fragment` resolves to a real `id`/`name` on its target page — including the three newest pages (Follow One Atom, Apparatus, Records) and the current book edition, none of which existed at the time of the 2026-11-22 site audit's own internal-link check.

## Checked and clean (no action)

- All 2,277 internal hrefs and 538 asset references (images, CSS, JS, PDFs) site-wide, including the book and the three Nov-25 explorer pages.
- 92 LIVE + 6 REDIRECT-OK external links across every page added or reworked since 2026-09-27.
- DOI/arXiv identifier format across all 295 paper links site-wide.

## Not covered this round

- The ~201 `doi.org`/`arxiv.org`/`nature.com` links on the newer pages, and the bulk of the pre-09-27 external inventory (the remaining ~670 of the full ~855-link site total) were not individually fetch-verified this round — consistent with the existing rotation practice of treating stable paper identifiers as low risk and re-checking older, already-verified batches only when there's a specific reason to suspect rot. A full re-sweep of the pre-09-27 inventory is the obvious next link-audit rotation if it's been long enough since 09-16/09-27 by then.
- `fonts.gstatic.com` and the Google Fonts/GA4 infrastructure links were not treated as content links (checked only that the domain itself resolves).
- Thorlabs/vendor pages on `lab-techniques.html` were resolved in the 09-16/09-27 passes and weren't re-touched here (that page hasn't changed since).

## Verification performed

- `tests/formula_regression.py`: OK 50/50, unchanged (no edits made this round — there was nothing to fix).
- `GIT_OPTIONAL_LOCKS=0 git status --short`: clean before and after this audit; no files were touched.

## Open decisions for Saumitra

None. No dead links were found, so there was nothing to fix and nothing needing a judgment call.

## Suggested next rotation

- A full re-check of the pre-09-27 external-link inventory (the ~670 older links not touched in this pass), since the last time *all* of them were swept in one pass was 09-16, now ~3 months ago.
- The book's PDF (`building-with-atoms.pdf`) embeds the same links as a clickable outline; not separately checked here since its link set is generated from the same page content already covered above.
