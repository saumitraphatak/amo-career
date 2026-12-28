# Page flow / gap audit (top-to-bottom reader experience)

Goal (Saumitra, 2026-12-28): for every page, a first-time reader going top→bottom should hit
a logical 0→1→2 flow with no missing steps and no unexplained jumps. Find gaps, propose fixes,
**report first — he approves before edits**. Depth: deep (prose flow + interactive widgets + the
data behind them + a rendered look), not just headings.

What "a gap" looks like (from his own catches):
- a step/value missing from a sequence its siblings all have (e.g. the Zeeman-slower temperature
  that was blank while every other cooling stage showed one);
- an unexplained jump the reader will trip on (e.g. the temperature ladder climbing back up at the
  tweezer, which needed the cloud-vs-single-atom-temperature explanation);
- dead weight that adds nothing (e.g. the "Copy current URL" share card — removed);
- a widget rendered out of proportion (e.g. the oversized Virtual Lab camera).

Legend: [OK] solid flow · [FIX] gap found, fix proposed (awaiting approval) · [DONE] fixed · [PEND] not yet audited

---

## Story II — Trap, Image & Cool  (audited 2026-12-28)

- [DONE] cooling-simulator — landscape → live Doppler sim → temperature ladder → species params →
  all-methods table. Added the cloud-vs-single-atom temperature note (why the ladder climbs back up
  at the tweezer). Flow otherwise solid.
- [OK]  laser-cooling — motivation + cooling ladder → Lamb-Dicke → unified spin-cooling framework →
  each technique → comparison → sources. The unified-framework section justifies the technique order.
- [OK]  absorption-imaging — read-as-a-sequence → how OD works → calculator → species → caveats.
- [OK]  tof-calculator — atom & T → ballistic law (thermal vs BEC) → fit your data → cooling limits.
- [OK]  imaging-calculator — follow the photons → scatter → collect → results → SNR vs exposure → fidelity.
- [OK]  release-recapture — action-first survival curve → derivation 1–4 → interactive 3D → assumptions.
- [DONE] virtual-lab — cycle → settings → defects → exponential wall → assumptions/sources. Camera right-sized.
- [OK]  lab-calculators — reference console grouped by lab task (toolbox, not a sequence — appropriate).
- [FIX] (cross-page, minor) absorption-imaging vs imaging-calculator: add a one-line signpost that
  absorption imaging is for clouds/ensembles and fluorescence imaging is for single atoms in tweezers,
  so a first-timer lands in the right regime.

## Story I — Build  (in progress)

- [DONE] atom-library — hero (Build 01) → "Species choice workflow" route panel (01 choose · 02 compare
  · 03 lasers · 04 groups) → Periodic Table Explorer (9 element tiles → all 15 isotopes; lens-colour +
  compare-two; per-isotope level diagram, data sheet, groups) → All-15 reference table → Visual
  Comparison charts → Essential Resources. Flow matches the promised workflow exactly, no gap.
  DEEP VERIFIED: SPEC_DATA and CMP_DATA cover the identical 15 isotopes (no orphan in either); explorer
  LIB maps the 9 elements to all 15 and every tile/chip/lens/data-cell is wired to selection; null
  fields (e.g. scattering length unknown for most) render as '—' by design. NO FIX NEEDED.
- [OK] laser-planner — select species → generated laser stack (wavelengths, sources, power, AOM notes)
  → delivery diagram → references. Deep check still to do: step through every species (custom chip
  picker, not a <select>) and confirm each generated stack is complete.
- [OK] vacuum-systems — why vacuum (collisions, trap-lifetime law) → pressure landscape (interactive)
  → pumping chain (staged cascade) → (rest). Strong, well-sequenced.
- [PEND] laser-locking, polarimetry, mot-designer, control-systems, tweezer-designer, zernike,
  automation, cavity-qed, lab-techniques

## Story III — Quantum Computing  [PEND]
learn-quantum, decoherence-lab, dd-playground, rydberg-calculator, fidelity-budget, rb-explorer,
atom-processor, remote-entanglement, mid-circuit

## Story IV — Career & Literature  [PEND]
paper-syllabus, amo-groups, qc-landscape, rb87-vs-yb171, quantinuum-vs-ionq, google-vs-ibm,
psiquantum-vs-xanadu, roles

## Cross-cutting  [PEND]
follow-one-atom [DONE: slowing-stage temperature], apparatus, records, learning-map, arxiv-digest,
debug-my-lab, slm-hologram, optical-bench, start-here, teach
