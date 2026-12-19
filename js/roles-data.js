/* ─────────────────────────────────────────────────────────────────────
   AMO Toolkit — roles-data.js: skills and roles, shared by
   pages/roles.html (Skills to Roles) and pages/learning-map.html
   (the "show a role" filter).

   SKILLS: id → { name, can, pages }   `can` is what someone with the skill
           can do; `pages` are page keys (pages/<key>.html) that teach it.
   ROLES:  ordered list of { id, short, name, icon, color, dark, summary, days,
           background, show, skills }  `skills` are SKILLS ids, most central
           first.

   These are descriptions of kinds of work, not job adverts: no salaries,
   head counts or hiring statistics, because none of those could be sourced
   and kept current. Every page key must exist (test_roles_and_map).
   ───────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';
  var SKILLS = {
    atoms:        { name: 'Atomic structure and choosing a species', pages: ['atom-library'],
                    can: 'Read a level diagram and name the cooling, repump, imaging and qubit transitions of an atom, with their wavelengths and linewidths.' },
    lasers:       { name: 'Laser sources and power budgets', pages: ['laser-planner'],
                    can: 'Choose a laser type for each wavelength and budget the power from the source to every beam, losses included.' },
    locking:      { name: 'Frequency stabilization and servo loops', pages: ['laser-locking'],
                    can: 'Pick a locking scheme (spectroscopy, beat note, PDH), set up the error signal and tune a PI loop without oscillation.' },
    optics:       { name: 'Alignment, fibers, AOMs and polarization', pages: ['lab-techniques', 'polarimetry'],
                    can: 'Couple into a fiber, align a double-pass AOM, and measure and fix a beam\u2019s polarization.' },
    wavefront:    { name: 'Imaging optics and aberrations', pages: ['zernike', 'imaging-calculator'],
                    can: 'Read a wavefront in Zernike terms, see what each term does to a focused spot, and correct it with an SLM or a lens choice.' },
    vacuum:       { name: 'Ultra-high vacuum', pages: ['vacuum-systems'],
                    can: 'Plan pumps and a bakeout, read a residual-gas spectrum, and connect pressure to trap lifetime.' },
    mot:          { name: 'MOTs and laser cooling', pages: ['mot-designer', 'cooling-simulator'],
                    can: 'Size a MOT (gradient, detuning, beam size) and explain the Doppler and sub-Doppler limits from the forces.' },
    imaging:      { name: 'Imaging and thermometry', pages: ['absorption-imaging', 'tof-calculator', 'imaging-calculator', 'release-recapture'],
                    can: 'Measure atom number and temperature of a cloud and of a single atom, and estimate the readout fidelity of an imaging setup.' },
    tweezers:     { name: 'Tweezer arrays and rearrangement', pages: ['tweezer-designer', 'virtual-lab'],
                    can: 'Design a tweezer array (wavelength, waist, depth, spacing) and reason about loading, rearrangement and the resulting fill.' },
    groundcool:   { name: 'Ground-state cooling', pages: ['laser-cooling'],
                    can: 'Choose a cooling scheme for an atom in a tweezer and read its temperature and motional state from a sideband spectrum.' },
    control:      { name: 'Experiment control, timing and FPGAs', pages: ['control-systems'],
                    can: 'Lay out a control system (sequencer, AWGs, DDS, cameras) and budget its timing and latency for feedback.' },
    automation:   { name: 'Automation and closed-loop optimization', pages: ['automation'],
                    can: 'Stabilize powers and pointing automatically and run an optimizer over experimental parameters safely.' },
    qubits:       { name: 'Qubits, gates and decoherence', pages: ['learn-quantum', 'decoherence-lab'],
                    can: 'Describe a qubit on the Bloch sphere, drive Rabi and Ramsey sequences, and tell T\u2081, T\u2082 and T\u2082* apart in data.' },
    noise:        { name: 'Noise spectroscopy and dynamical decoupling', pages: ['dd-playground'],
                    can: 'Relate a noise spectrum to coherence through filter functions and choose a pulse sequence that suppresses it.' },
    rydberg:      { name: 'Rydberg gates and their error budgets', pages: ['rydberg-calculator', 'fidelity-budget'],
                    can: 'Estimate blockade radius and gate time for given parameters and split a gate error into its physical sources.' },
    benchmark:    { name: 'Benchmarking', pages: ['rb-explorer'],
                    can: 'Run and fit randomized benchmarking and explain what its number does and does not say about a gate.' },
    architecture: { name: 'Architectures, mid-circuit readout and error correction', pages: ['atom-processor', 'mid-circuit'],
                    can: 'Map a circuit onto zones and moves, and explain how mid-circuit readout and erasure conversion feed error correction.' },
    cavity:       { name: 'Cavity QED and photon collection', pages: ['cavity-qed', 'imaging-calculator'],
                    can: 'Compute g, \u03ba, \u03b3 and the cooperativity of a cavity and compare its photon collection with a free-space lens.' },
    networks:     { name: 'Remote entanglement and networking', pages: ['remote-entanglement'],
                    can: 'Estimate the rate and fidelity of heralded entanglement between two nodes from collection efficiency and loss.' },
    calc:         { name: 'Back-of-envelope lab math', pages: ['lab-calculators'],
                    can: 'Get recoil, saturation, trap and beam numbers right to a factor of two in a minute, with units.' },
    field:        { name: 'Knowing the field', pages: ['paper-syllabus', 'amo-groups', 'qc-landscape', 'records'],
                    can: 'Name the key papers, groups, companies and current records in your area, and read a new result critically.' }
  };

  var ROLES = [
    { id: 'phd-exp', short: 'PhD student', name: 'Experimental PhD student', icon: '🧪', color: '#a13c1c', dark: '#f0916b',
      summary: 'Builds or inherits an apparatus and turns it into results: lasers, vacuum, optics, cooling, imaging and the control code that ties them together, then the measurements and the papers.',
      days: 'Aligning and fixing things, writing sequences, taking and analysing data, reading papers, and explaining all of it at group meeting.',
      background: 'A physics or engineering undergraduate degree; lab courses and an undergraduate research project help most.',
      show: 'Reproduce a calculator page for your own lab\u2019s atom and compare it with what you measure.',
      skills: ['atoms', 'lasers', 'locking', 'optics', 'vacuum', 'mot', 'imaging', 'control', 'calc', 'field'] },
    { id: 'scientist', short: 'Postdoc / scientist', name: 'Postdoc or research scientist (atom arrays)', icon: '🔬', color: '#2c4a63', dark: '#8fbde0',
      summary: 'Leads experiments on a working machine: new trapping, cooling or readout schemes, higher-fidelity gates, and the analysis that decides what to try next.',
      days: 'Planning and running campaigns, error-budgeting results, supervising students or junior staff, and writing papers or internal reports.',
      background: 'Usually a PhD in AMO physics or a close field, with hands-on cold-atom or ion experience.',
      show: 'An error budget for a published gate or readout result, rebuilt from its parameters with the Fidelity Budget page.',
      skills: ['tweezers', 'rydberg', 'qubits', 'imaging', 'groundcool', 'benchmark', 'atoms', 'cavity', 'field', 'calc'] },
    { id: 'qe-hardware', short: 'Quantum engineer', name: 'Quantum engineer, neutral-atom hardware', icon: '⚙️', color: '#0f6b5f', dark: '#5eead4',
      summary: 'Keeps a quantum computer running and improving: brings up subsystems, calibrates gates and readout, automates routine tuning and tracks down what limits performance.',
      days: 'Calibration and characterization runs, debugging lasers and optics, writing automation and analysis code, and working with control, software and theory colleagues.',
      background: 'Often a PhD in AMO physics or a related experimental field; strong lab experience with a related MS is also common.',
      show: 'A small automation or calibration script against a calculator page\u2019s model: fit, optimize and report a parameter end to end.',
      skills: ['tweezers', 'rydberg', 'benchmark', 'control', 'automation', 'locking', 'optics', 'qubits', 'noise', 'architecture', 'calc'] },
    { id: 'optics', short: 'Optics engineer', name: 'Laser and optics engineer', icon: '🔦', color: '#7a5a12', dark: '#fbbf24',
      summary: 'Designs and builds the light: laser systems, frequency stabilization, beam delivery, tweezer and imaging optics, and the diagnostics that keep them aligned.',
      days: 'Optical design and tolerancing, building and characterizing beam paths, specifying components, and fixing drifts.',
      background: 'Optics, physics or electrical engineering, at any degree level, with substantial bench experience.',
      show: 'Design a tweezer and imaging path with the Tweezer and Zernike pages and justify each component choice.',
      skills: ['lasers', 'locking', 'optics', 'wavefront', 'tweezers', 'cavity', 'calc'] },
    { id: 'controls', short: 'Controls / FPGA / RF', name: 'Control systems, FPGA or RF engineer', icon: '🎛️', color: '#3d3f8f', dark: '#a5b4fc',
      summary: 'Builds the electronics and firmware that run the experiment: sequencers, waveform generators, RF chains and the fast feedback that mid-circuit operations need.',
      days: 'FPGA and embedded development, RF design and testing, timing and latency measurements, and close work with physicists on requirements.',
      background: 'Electrical or computer engineering, or physics with strong electronics; FPGA or RF experience matters more than the degree.',
      show: 'A latency budget for one mid-circuit measure-and-feedforward cycle, from camera exposure to the next pulse.',
      skills: ['control', 'automation', 'architecture', 'locking', 'noise', 'optics'] },
    { id: 'qec', short: 'QEC & benchmarking', name: 'Error correction and benchmarking scientist', icon: '🛡️', color: '#6d28d9', dark: '#c4b5fd',
      summary: 'Connects the hardware\u2019s error model to codes and algorithms: characterizes errors, designs benchmarks and decides which codes, gates and architectures pay off.',
      days: 'Modelling and simulation, designing and analysing characterization experiments, and translating results between theory and hardware teams.',
      background: 'Typically a PhD in quantum information, theoretical or experimental physics, with programming experience.',
      show: 'Take a published gate error budget and estimate a logical error rate with the Mid-circuit & Erasure and RB pages.',
      skills: ['qubits', 'noise', 'benchmark', 'rydberg', 'architecture', 'networks', 'field'] },
    { id: 'networks', short: 'Networking & photonics', name: 'Quantum networking and photonic interfaces', icon: '🔗', color: '#047857', dark: '#34d399',
      summary: 'Links qubits through photons: cavities and other light\u2013matter interfaces, photon collection and detection, and heralded entanglement between separate modules or labs.',
      days: 'Building and characterizing cavities or photonic structures, single-photon detection, entanglement experiments and rate\u2013fidelity modelling.',
      background: 'Usually a PhD in AMO physics, quantum optics or photonics.',
      show: 'Compare a cavity and a high-NA lens for one entanglement scheme with the Cavity QED and Remote Entanglement pages.',
      skills: ['cavity', 'networks', 'optics', 'imaging', 'locking', 'qubits', 'field'] }
  ];
  window.AMO_ROLES = { skills: SKILLS, roles: ROLES };
})();
