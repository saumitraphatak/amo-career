# Research digest runbook (scheduled, monthly)

Standing instructions for the scheduled task **"AMO Toolkit research digest"**. Saumitra asked for it on 2026-12-19: once a month,
a handful of new papers on neutral-atom arrays and the hardware around them, summarized in plain words on
`pages/arxiv-digest.html`, each marked preprint or peer-reviewed and linked to the toolkit page that explains the background.
Each run is a fresh session with no memory.

## 0. Where things are
- The repo is the connected folder `amo-career` on Saumitra's Mac: `cd $HOME/mnt/amo-career` in `device_bash`.
  Edit in place there (python read-modify-write), never by re-typing a file from tool output.
- The data: `var ISSUES = [...]` in `pages/arxiv-digest.html`, newest issue first. An issue is
  `{ id: 'YYYY-MM', name, checked, window, theme, intro, papers: [...] }`; a paper is
  `{ id, doi, st, when, tags, title, who, did, num, why, pages }`:
  - `id` the arXiv id (`'2612.17313'`) or `''`; `doi` the journal DOI without `https://doi.org/`, or `''` (at least one is set);
  - `st` `'pre'` (preprint) or `'peer'` (published in a refereed journal); `when` like `'arXiv, Dec 2026'` or `'PRL, 10 Nov 2026'`;
  - `who` first author et al.; add the group or institution only if the paper itself states it;
  - `did`, `num`, `why`: what they did, the key numbers as the authors report them, and why it matters (one or two sentences each);
  - `pages`: 1 to 3 page keys (`pages/<key>.html` must exist) that give the background; `tags`: short lowercase topics.
- The page's rules are in its "How papers are chosen" section. Read them first; earlier choices are in `docs/page-notes/arxiv-digest.md`.

## 1. Start
1. Lock: read `.git/overnight-lock`. If it says `running <time>` less than 2 hours ago, stop. Otherwise write
   `echo "running $(date -u +%FT%TZ) research-digest" > .git/overnight-lock`.
2. If `.git/index.lock` exists, or `GIT_OPTIONAL_LOCKS=0 git status --short pages/arxiv-digest.html` shows it modified, touch nothing:
   release the lock and stop.
3. Baseline: `python3 tests/formula_regression.py` must end in `OK`.

## 2. Find this month's papers
Window: from the previous issue's `checked` date to today.
- Search (WebSearch, extended mode) for new arXiv preprints and journal papers on: neutral-atom / tweezer arrays, Rydberg gates and
  blockade, atom transport and rearrangement, readout and mid-circuit measurement, erasure conversion, error correction on atom arrays,
  cavities and photonic interfaces for atoms, remote entanglement, laser cooling and imaging in tweezers, and control systems or
  automation for these machines. Typical queries: "arXiv <month> <year> neutral atom tweezer", "arxiv.org/abs/<YYMM> Rydberg",
  "Physical Review Letters <month> <year> neutral atom array".
- **Open every candidate's arXiv abstract page or journal page before using it.** Use its title, authors, date and numbers, never a
  search snippet or a third-party summary site.
- Pick 5 to 8 papers that a student working on this hardware would want to know about; prefer experiments, include theory when it is
  directly usable. Spread across topics. Leave out anything you could not open.

## 3. Write the issue
- Summaries in your own words. Do not copy abstract sentences; a short quoted phrase at most.
- Numbers exactly as reported, with their conditions (post-selected, modelled not measured, one pair, simulation). Never round up.
- Mark theory papers and proposals as such in `did` or `why`. Mark modelled numbers as modelled.
- Add the issue at the **top** of `ISSUES`, with a one-line `theme` and an `intro` paragraph tying the month's papers together.
- **Promotions:** for each `st: 'pre'` paper in earlier issues, check whether its arXiv page now shows a journal reference. If so,
  set `st: 'peer'`, add the `doi`, update `when`, and re-check `num` against the published version.

## 4. Finish
1. Verify: `node -e` can still evaluate the `ISSUES` literal, `python3 tests/formula_regression.py` ends in `OK`
   (`test_arxiv_digest` checks every paper's fields, status and page keys).
2. Append a dated entry to `docs/page-notes/arxiv-digest.md`: papers added (with URLs), preprints promoted, and candidates left out with the reason.
3. Commit with explicit paths (`git add pages/arxiv-digest.html docs/page-notes/arxiv-digest.md`), message
   `Research digest: <Month YYYY>` plus the attribution lines from the session's system reminder.
   Move any `.lock` or `tmp_obj_*` file git leaves into `.git/_to_delete/<date>/` (this sandbox cannot delete; never put
   anything under `.git/refs`). Do not push.
4. Write `free <now>` to the lock. Summarise: the papers added (one line each), promotions, and what was left out and why.
   If a result looks like a new record, say so in the summary for the monthly records check; do not edit `pages/records.html` here.
