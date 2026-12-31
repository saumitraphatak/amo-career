# The AMO Daily runbook (scheduled, every morning)

Standing instructions for the scheduled task **"The AMO Daily"** (formerly the monthly research digest). Saumitra asked on
2026-12-25 to turn the digest into a morning newspaper: each day, a few new papers on neutral-atom / AMO hardware **and** the
quantum-computing industry news around them, summarized in plain words on `pages/arxiv-digest.html`, each marked preprint,
peer-reviewed or news and linked to the toolkit page that explains the background. Each run is a fresh session with no memory.

## 0. Where things are
- The repo is the connected folder `amo-career` on Saumitra's Mac: `cd $HOME/mnt/amo-career` in `device_bash`.
  Edit in place (python read-modify-write), never by re-typing a file from tool output.
- The page keeps its filename `pages/arxiv-digest.html` (the brand is "The AMO Daily"); all links/sitemap/SEO point there.
- The data: `var EDITIONS = [...]` in `pages/arxiv-digest.html`, **newest edition first**. An edition is
  `{ id:'YYYY-MM-DD', date, checked, window, lead, items:[...] }`. An item is one of:
  - **research paper** — `{ kind:'paper', section:'research', id (arXiv id or ''), doi (journal DOI or ''), st:'pre'|'peer', when, tags:[...], title, who, did, num, why, pages:[...] }`
  - **news** — `{ kind:'news', section:'industry', st:'news', url, source, when, tags:[...], title, who, did, num (may be ''), why, pages:[...] }`
  - `who`: first author et al. for papers (add the group/institution only if the paper states it); the company/outlet for news.
  - `did`, `num`, `why`: what they did / what happened, the key numbers as reported, and why it matters (1–2 sentences each).
  - `pages`: 0–3 page keys (`pages/<key>.html` must exist) that give the background; `tags`: short lowercase topics.
- `node -e` must be able to evaluate the `EDITIONS` literal; `test_arxiv_digest` in `tests/formula_regression.py` checks the
  item fields, statuses, news sources and that every page key exists. Read the page's "How this is put together" section first.
  Earlier choices are in `docs/page-notes/arxiv-digest.md`.

## 1. Start
1. Lock: read `.git/overnight-lock`. If it says `running <time>` less than 2 hours ago, stop. Otherwise write
   `echo "running $(date -u +%FT%TZ) amo-daily" > .git/overnight-lock`.
2. If `.git/index.lock` exists, or `GIT_OPTIONAL_LOCKS=0 git status --short pages/arxiv-digest.html` shows it modified, touch
   nothing: release the lock and stop.
3. Baseline: `python3 tests/formula_regression.py` must end in `OK`.

## 2. Find today's items
Window: from the previous edition's `checked` date to now (usually the last ~24–48 h; a Monday run covers the weekend).
- **Research (WebSearch, extended).** New arXiv preprints and journal papers on: neutral-atom / tweezer arrays, Rydberg gates and
  blockade, atom transport and rearrangement, readout and mid-circuit measurement, erasure conversion, error correction on atom
  arrays, cavities and photonic interfaces, remote entanglement, laser cooling and imaging in tweezers, optical clocks, ultracold
  molecules, and the control/automation around these machines. arXiv ids this era are `YYMM.xxxxx` (e.g. December 2026 = `2612.`);
  higher numbers are later in the month. **Open every research candidate's arXiv abstract page or journal page before using it**
  (`https://arxiv.org/abs/<id>`). Use its title, authors, date and numbers — never a search snippet or a summary site. The raw
  arXiv API and `curl`/`WebFetch` of the API are blocked; use WebSearch to discover and WebFetch the `/abs/` page to confirm.
- **Industry & news (WebSearch, extended).** Announcements and reporting on neutral-atom and AMO-adjacent quantum computing:
  Infleqtion, QuEra, Atom Computing, Pasqal, ColdQuanta/−era labs, plus funding, partnerships, installs, benchmarks and
  applications. Good outlets: company newsrooms, The Quantum Insider, Quantum Computing Report. **Open the announcement/article
  and confirm its date** before using it; prefer the primary source (company press release) over aggregators.
- Pick **3–6 research items and 1–4 news items** that someone working on this hardware would want with their coffee. Spread across
  topics; prefer experiments, include directly usable theory. Quiet day → fewer items; **never pad**, and leave out anything you
  could not open.

## 3. Write the edition
- Summaries in your own words. Do not copy abstract or press-release sentences; a short quoted phrase at most.
- Numbers exactly as reported, with their conditions (post-selected, modelled not measured, one pair, simulation). Never round up.
  Mark theory papers/proposals and modelled numbers as such in `did`/`num`/`why`.
- For news, `source` is the outlet/company and `url` the primary link; set `num` to `''` when there is no clean figure.
- Add the new edition at the **top** of `EDITIONS`, with `id` = today's date, a human `date`, a `window`, `checked` = today, and a
  one-paragraph `lead` tying the day's items together. Update the `<script type="application/ld+json">` Article `dateModified` to today.
- **Trim:** keep at most the **30 most recent editions** in `EDITIONS`; drop older ones so the file and the Edition selector stay
  bounded. (The page's "This Week" view auto-aggregates the last 7 days.)
- **Promotions (do on Mondays):** for each `st:'pre'` paper in recent editions, check whether its arXiv page now shows a journal
  reference; if so set `st:'peer'`, add the `doi`, update `when`, and re-check `num` against the published version.

## 4. Finish
1. Verify: `node -e "$(sed -n '/^var EDITIONS = \[/,/^];/p' pages/arxiv-digest.html); console.log(EDITIONS.length)"` runs, and
   `python3 tests/formula_regression.py` ends in `OK` (`test_arxiv_digest`).
2. Rebuild the RSS feed: `node scripts/build_feed.js` (regenerates `feed-amo-daily.xml` at the repo root from the `EDITIONS`
   literal you just edited — run this any time `EDITIONS` changes, since the feed file is static and not built on request).
3. Append a dated entry to `docs/page-notes/arxiv-digest.md`: items added (with URLs), preprints promoted, and candidates left out
   with the reason.
4. Commit with explicit paths (`git add pages/arxiv-digest.html feed-amo-daily.xml docs/page-notes/arxiv-digest.md`), message
   `The AMO Daily: <YYYY-MM-DD>` plus the attribution lines from the session's system reminder. Move any `.lock` or `tmp_obj_*`
   file git leaves into `.git/_to_delete/<date>/` (this sandbox cannot delete; never put anything under `.git/refs`). Do not push.
5. Write `free <now>` to the lock. Summarise: the items added (one line each), promotions, and what was left out and why. If a
   result looks like a new record, say so for the monthly records check; do not edit `pages/records.html` here.
