# learning-map (Learning Map)

- Purpose: every book chapter and its prerequisites as one clickable map in four story lanes; pick a page (or ?to=key) or a role (?role=id) and get the goal plus all its ancestors in book order.
- 2026-12-19: new (Claude). Edges are the `prereqs` of `book/_build/textbook-meta.json` (already checked against each page in the book audits), copied into the page's CHAPTERS block by `scripts/learning-map-chapters.py`; `test_roles_and_map` fails if they drift. Tool names and icons come from NAV at runtime. The only edges chosen here are for the extra (dashed) node, mid-circuit: learn-quantum, imaging-calculator, atom-processor.
- Layout: rows by longest prerequisite chain, two boxes per lane per row. The panel sits above the map so the reading list is visible on phones; the map scrolls sideways below 900 px.
