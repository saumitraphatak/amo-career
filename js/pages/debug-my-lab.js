/* ═══════════════════════════════════════════════════════════════════════
   DEBUG MY LAB — Interactive AMO Fault-Tree Troubleshooter
   Six real-world AMO / neutral-atom lab failure trees with live SVG graph,
   physical sanity checks, deep links to AMO Toolkit calculators, and
   one-click Markdown Shift Log export.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  const SCENARIOS = [
    {
      id: 'mot-vanished',
      icon: '🧲',
      shortTitle: 'MOT vanished',
      title: 'MOT vanished overnight',
      category: 'Laser Cooling & Trapping',
      symptom: 'The fluorescence camera shows a dark chamber where a bright MOT cloud sat yesterday, with no obvious cable unplugged.',
      baseline: 'Healthy 87Rb/133Cs MOT: Δ ≈ −2Γ to −3Γ, repump present, dB/dz ≈ 10–15 G/cm, balanced σ⁺/σ⁻ beams.',
      start: 'm1',
      nodes: {
        m1: {
          type: 'check',
          label: 'Lock & SAS check',
          prompt: 'Check the cooling laser lock monitor (SAS or beat-note error signal). Is the cooling laser locked to the right hyperfine crossover/transition and single-mode?',
          test: 'Slightly tap the PZT or scan offset by ±1 MHz: a locked laser holds steady; a mode-hopped diode shows a distorted SAS spectrum or jumped wavemeter reading (> 20 MHz off).',
          healthy: 'Locked within ±1 MHz of target crossover; clean Lamb dips on SAS.',
          tool: { name: 'Laser Locking Guide', href: 'laser-locking.html' },
          yes: 'm2',
          no: 'm_fix_lock',
          unsure: 'm2'
        },
        m2: {
          type: 'check',
          label: 'Repump present?',
          prompt: 'Verify the repump beam reaches the chamber (check power after the fiber and shutter state). Is repump power > 50% of normal and locked?',
          test: 'Use an IR card or power meter right before the viewport while toggling the repump AOM/shutter. Without repump, atoms fall into the dark hyperfine ground state within ~1 ms.',
          healthy: 'Repump beam clearly visible on viewport; frequency locked on F → F′ repump line.',
          tool: { name: 'Laser System Planner', href: 'laser-planner.html' },
          yes: 'm3',
          no: 'm_fix_repump',
          unsure: 'm3'
        },
        m3: {
          type: 'check',
          label: 'Chamber beam power',
          prompt: 'Measure all 6 MOT arms (or 3 retro-reflected pairs) at the chamber viewports. Are all beams unblocked and balanced within ~20%?',
          test: 'Check mechanical shutters, AOM RF switches, and polarization-maintaining fiber coupling. A single blocked retro-mirror or stuck shutter pushes the cloud straight out of the capture zone.',
          healthy: 'All 6 arms present, power balanced within ±15–20%, I_tot / I_sat ≈ 5–20.',
          tool: { name: 'MOT Designer', href: 'mot-designer.html' },
          yes: 'm4',
          no: 'm_fix_power',
          unsure: 'm4'
        },
        m4: {
          type: 'check',
          label: 'B-field gradient',
          prompt: 'Check the anti-Helmholtz coil supply current and polarity. Are the coils drawing normal current with opposing field polarity?',
          test: 'Read current directly on the supply (not just the control set-point) and verify a small compass or Hall probe flips sign across the chamber center.',
          healthy: 'Axial gradient dB/dz ≈ 10–15 G/cm; steady coil current with no interlock trip.',
          tool: { name: 'Lab Operations Handbook', href: 'lab-techniques.html' },
          yes: 'm5',
          no: 'm_fix_coils',
          unsure: 'm5'
        },
        m5: {
          type: 'check',
          label: 'σ⁺ / σ⁻ polarization',
          prompt: 'Were any quarter-waveplates, fibers, or retro-mirrors bumped recently? Check circular polarization handedness on each arm.',
          test: 'Place a rotating linear polarizer + photodiode (or polarimeter) after each QWP. A flipped λ/4 fast axis turns a restoring MOT into an anti-trapping optical molasses.',
          healthy: 'Circularity |S₃/S₀| > 0.90; opposing arms have identical helicity relative to local B-field.',
          tool: { name: 'Polarimetry Simulator', href: 'polarimetry.html' },
          yes: 'm6',
          no: 'm_fix_pol',
          unsure: 'm6'
        },
        m6: {
          type: 'check',
          label: 'Atom flux / vapor',
          prompt: 'Scan the cooling laser slowly across resonance while watching the camera: do you see faint background vapor fluorescence anywhere in the cell?',
          test: 'Sweep detuning from −5Γ to +2Γ with maximum camera gain. Zero background fluorescence across the whole scan points to depleted/off dispenser, closed gate valve, or dead Zeeman slower.',
          healthy: 'Faint uniform vapor glow on resonance (or bright beam fluorescence from Zeeman slower).',
          tool: { name: 'Vacuum Systems Guide', href: 'vacuum-systems.html' },
          yes: 'm_fix_shim',
          no: 'm_fix_source',
          unsure: 'm_fix_shim'
        },
        m_fix_lock: {
          type: 'cause',
          severity: 'high',
          label: 'Cooling laser unlocked / mode-hop',
          summary: 'Cooling laser frequency is off-resonance or multi-mode.',
          actions: [
            'Unlock the servo, sweep the PZT, and verify clean Doppler-free SAS dips with a wavemeter.',
            'Adjust diode current or temperature by a few tenths of a mA / 0.05 °C to step away from the mode-hop boundary.',
            'Check AOM VCO frequency and RF amplifier power if the lock itself looks normal.'
          ],
          tool: { name: 'Laser Locking Guide', href: 'laser-locking.html' }
        },
        m_fix_repump: {
          type: 'cause',
          severity: 'high',
          label: 'Missing or unlocked repump',
          summary: 'Atoms are optically pumped into the dark hyperfine ground state within milliseconds.',
          actions: [
            'Check the repump fiber coupling and mechanical shutter (listen/measure with a photodiode).',
            'Verify the repump laser lock and EOM sideband RF power if using an electro-optic repump.',
            'Confirm repump beam overlaps the MOT intersection volume.'
          ],
          tool: { name: 'Laser System Planner', href: 'laser-planner.html' }
        },
        m_fix_power: {
          type: 'cause',
          severity: 'high',
          label: 'Blocked arm, shutter, or fiber drop',
          summary: 'Imbalanced radiation pressure pushes atoms out of the trap.',
          actions: [
            'Check fiber input coupling (thermal drift overnight is the #1 culprit in PM fibers).',
            'Inspect mechanical shutters and AOM RF switches along the timing sequence.',
            'Re-check retro-mirror alignment by overlapping the back-reflection on an iris.'
          ],
          tool: { name: '2D Optical Bench', href: 'optical-bench.html' }
        },
        m_fix_coils: {
          type: 'cause',
          severity: 'high',
          label: 'Anti-Helmholtz coil / interlock fault',
          summary: 'No quadrupole magnetic field zero exists inside the beam intersection.',
          actions: [
            'Check water-cooling flow switch and thermal interlocks on the MOT coil power supply.',
            'Verify coil polarity (anti-Helmholtz, not Helmholtz) and IGBT/FET switch gate voltage.',
            'Confirm gradient is in the 8–20 G/cm range for standard alkali MOTs.'
          ],
          tool: { name: 'MOT Designer', href: 'mot-designer.html' }
        },
        m_fix_pol: {
          type: 'cause',
          severity: 'medium',
          label: 'Wrong circular polarization handedness',
          summary: 'Incorrect σ⁺/σ⁻ helicity reverses the Zeeman restoring force along one or more axes.',
          actions: [
            'Rotate the suspect quarter-waveplate by 90° and watch the fluorescence camera.',
            'Verify retro-reflected arms pass through a λ/4 plate before and after the retro-mirror.',
            'Check PM fiber polarization extinction ratio (PER > 20 dB) before the PBS splitting stage.'
          ],
          tool: { name: 'Polarimetry Simulator', href: 'polarimetry.html' }
        },
        m_fix_source: {
          type: 'cause',
          severity: 'high',
          label: 'No atomic flux / dispenser off',
          summary: 'Insufficient atomic vapor or slowed beam flux in the capture region.',
          actions: [
            'Check alkali dispenser current (or oven temperature and mechanical atomic-beam shutter).',
            'If using a 2D MOT or Zeeman slower, verify push-beam power, slower laser detuning, and slower coil currents.',
            'Check ion-pump pressure reading to ensure vacuum hasn’t spiked and killed the cloud.'
          ],
          tool: { name: 'Vacuum Systems Guide', href: 'vacuum-systems.html' }
        },
        m_fix_shim: {
          type: 'cause',
          severity: 'medium',
          label: 'Field zero shifted out of beams',
          summary: 'Vapor and beams are present, but stray magnetic fields or shim offsets displace the B = 0 point outside the capture volume.',
          actions: [
            'Turn off external magnetic equipment nearby and sweep X/Y/Z shim coil currents while watching the camera.',
            'Temporarily increase MOT gradient to ~18 G/cm to shrink the sensitivity to stray DC bias fields.',
            'Confirm all 6 beams intersect the exact center of the glass cell.'
          ],
          tool: { name: 'MOT Designer', href: 'mot-designer.html' }
        }
      }
    },

    {
      id: 'tweezer-loading',
      icon: '🔦',
      shortTitle: 'Tweezer loading drop',
      title: 'Tweezer loading dropped (55% → 15%)',
      category: 'Optical Tweezers',
      symptom: 'Single-atom loading probability fell sharply across the array (or on one side of the array), even though a MOT is still visible.',
      baseline: 'Healthy collisional-blockade loading: 50–60% per site (or 80–90% with Λ-enhanced gray molasses), U₀ ≈ 0.5–1.5 mK.',
      start: 't1',
      nodes: {
        t1: {
          type: 'check',
          label: 'MOT–tweezer overlap',
          prompt: 'Is the compressed MOT / PGC cloud centered directly on the tweezer array (within ~100 µm) in both camera axes?',
          test: 'Image the MOT on the high-NA objective camera and a side camera simultaneously. Shim-coil drift of just 0.5 G shifts the MOT several hundred microns off the tweezers.',
          healthy: 'MOT peak density centered on the tweezer array in all 3 dimensions.',
          tool: { name: 'Tweezer Array Design Lab', href: 'tweezer-designer.html' },
          yes: 't2',
          no: 't_fix_overlap',
          unsure: 't2'
        },
        t2: {
          type: 'check',
          label: 'Uniform vs. tilted drop?',
          prompt: 'Did loading drop uniformly across every site, or is there a spatial gradient / dead region across the array?',
          test: 'Plot per-site loading probability as a 2D heatmap. A strong edge-to-edge gradient points to SLM wavefront aberration, objective tilt/coma, or AOD RF power roll-off.',
          healthy: 'Trap depths uniform within < 5% RMS across the array; no corner vignetting.',
          tool: { name: 'SLM Hologram Generator', href: 'slm-hologram.html' },
          yes: 't3',
          no: 't_fix_aberration',
          unsure: 't3'
        },
        t3: {
          type: 'check',
          label: 'Trap depth & light shift',
          prompt: 'Check total tweezer laser power before the objective. Is trap depth U₀ at its normal value (~0.5–1.5 mK) and properly matched to the PGC detuning?',
          test: 'A 25% drop in tweezer power (fiber drift or AOM servo rail) drops U₀ and shifts the AC Stark light-shift by several MHz, pushing the PGC beams out of their cooling window.',
          healthy: 'Power stable within ±2%; PGC detuning accounts for the exact trap AC Stark shift.',
          tool: { name: 'Tweezer Array Design Lab', href: 'tweezer-designer.html' },
          yes: 't4',
          no: 't_fix_depth',
          unsure: 't4'
        },
        t4: {
          type: 'check',
          label: 'Atom temperature (R&R)',
          prompt: 'Run a quick release-and-recapture (or check survival between two consecutive images). Is two-image survival still > 95%?',
          test: 'If survival between image 1 and image 2 dropped below 85%, atoms are being heated out during loading or imaging rather than failing to load.',
          healthy: 'Two-image survival > 97%; atom temperature T ≲ U₀ / 10.',
          tool: { name: 'Single-atom Temperature', href: 'release-recapture.html' },
          yes: 't5',
          no: 't_fix_heating',
          unsure: 't5'
        },
        t5: {
          type: 'check',
          label: 'Tweezer intensity noise',
          prompt: 'Check the tweezer laser intensity noise spectrum near 2ν_radial (typically 100–300 kHz) and AOD beat notes.',
          test: 'Look at a fast photodiode on a spectrum analyzer. Parametric heating scales with S_I(2ν_r); intermodulation tones in multi-tone AODs can boil atoms out in milliseconds.',
          healthy: 'RIN < −120 dBc/Hz near 2ν_r; no spurious RF beat tones near trap harmonics.',
          tool: { name: 'Virtual Tweezer Lab', href: 'virtual-lab.html' },
          yes: 't_fix_threshold',
          no: 't_fix_rin',
          unsure: 't_fix_rin'
        },
        t_fix_overlap: {
          type: 'cause',
          severity: 'high',
          label: 'MOT displaced from tweezer focus',
          summary: 'Low local atomic density at the tweezers starves the loading rate.',
          actions: [
            'Optimize X/Y/Z bias shim coils during the compressed-MOT / PGC loading stage while monitoring loading fraction.',
            'Verify objective Z-focus hasn’t drifted thermally relative to the MOT center.',
            'Check that the MOT gradient turns off cleanly before PGC loading begins.'
          ],
          tool: { name: 'Tweezer Array Design Lab', href: 'tweezer-designer.html' }
        },
        t_fix_aberration: {
          type: 'cause',
          severity: 'high',
          label: 'Array non-uniformity or wavefront aberration',
          summary: 'Weak or astigmatic traps at the array edges cannot hold atoms during collisional blockade.',
          actions: [
            'Re-run WGS feedback / intensity equalization using atom light-shift spectroscopy or camera feedback.',
            'Check Zernike coma/astigmatism correction on the SLM and verify the beam is centered on the objective back aperture.',
            'Inspect AOD RF power flatness across the acoustic bandwidth.'
          ],
          tool: { name: 'Zernike Wavefront Lab', href: 'zernike.html' }
        },
        t_fix_depth: {
          type: 'cause',
          severity: 'high',
          label: 'Trap depth or AC Stark shift mismatch',
          summary: 'Power drift changed the in-trap resonance frequency, breaking sub-Doppler cooling inside the tweezers.',
          actions: [
            'Check tweezer fiber throughput and intensity-stabilization photodiode setpoint.',
            'Scan PGC cooling detuning by ±10 MHz to re-center on the light-shifted transition.',
            'Verify tweezer laser wavelength hasn’t drifted near an atomic resonance (increasing photon scattering).'
          ],
          tool: { name: 'Tweezer Array Design Lab', href: 'tweezer-designer.html' }
        },
        t_fix_heating: {
          type: 'cause',
          severity: 'high',
          label: 'Excessive PGC / imaging heating or loss',
          summary: 'Atoms load but are boiled out before or during the first fluorescence image.',
          actions: [
            'Check PGC beam intensity balance and stray magnetic fields (zero B to < 50 mG during PGC).',
            'Reduce imaging probe intensity or exposure time and re-check two-image survival.',
            'Measure temperature via release-and-recapture to verify T ≪ U₀/k_B.'
          ],
          tool: { name: 'Single-atom Temperature', href: 'release-recapture.html' }
        },
        t_fix_rin: {
          type: 'cause',
          severity: 'medium',
          label: 'Parametric heating (RIN / AOD beat notes)',
          summary: 'Intensity modulation at twice the trap frequency exponentially heats atoms out of the tweezers.',
          actions: [
            'Inspect the laser intensity servo loop for oscillation peaks near 100–400 kHz.',
            'Randomize RF tone phases on multi-frequency AODs to minimize crest factor and intermodulation.',
            'Check for stray reflections feeding back into the tweezer fiber amplifier.'
          ],
          tool: { name: 'Automating the Experiment', href: 'automation.html' }
        },
        t_fix_threshold: {
          type: 'cause',
          severity: 'medium',
          label: 'Camera ROI shift or histogram threshold drift',
          summary: 'Atoms are still loading, but the image analysis is misclassifying occupied sites as empty.',
          actions: [
            'Inspect the raw fluorescence histogram: check whether the 0-atom and 1-atom peaks are still well separated.',
            'Re-center the software ROI boxes on the actual trap pixel coordinates (thermal drift of 1–2 px cuts collected counts sharply).',
            'Verify background scatter hasn’t risen and shifted the optimal threshold.'
          ],
          tool: { name: 'Single-atom Imaging', href: 'imaging-calculator.html' }
        }
      }
    },

    {
      id: 'pdh-lock',
      icon: '🔐',
      shortTitle: 'PDH lock dropping',
      title: 'PDH cavity lock keeps kicking out',
      category: 'Laser Stabilization',
      symptom: 'The cavity lock engages briefly or runs for minutes, then jumps out of lock or oscillates with loud servo bumps.',
      baseline: 'Healthy PDH lock: clean symmetric error dispersion, > 70% TEM₀₀ mode-matching, DC offset < 5% of peak-to-peak.',
      start: 'p1',
      nodes: {
        p1: {
          type: 'check',
          label: 'TEM₀₀ transmission',
          prompt: 'Sweep the laser across one cavity FSR and view transmission + reflection. Is the TEM₀₀ dip deep (> 50% contrast) with clean sidebands?',
          test: 'If higher-order transverse modes rival TEM₀₀ or contrast is < 20%, mode-matching or beam pointing into the cavity has drifted.',
          healthy: 'TEM₀₀ contrast > 60%; symmetric ±Ω_mod sidebands visible on reflection.',
          tool: { name: 'Laser Locking Guide', href: 'laser-locking.html' },
          yes: 'p2',
          no: 'p_fix_modematch',
          unsure: 'p2'
        },
        p2: {
          type: 'check',
          label: 'Error signal DC offset (RAM)',
          prompt: 'Off-resonance (far from any cavity mode), is the demodulated PDH error signal flat and centered near 0 V?',
          test: 'A drifting DC offset off-resonance is the classic signature of Residual Amplitude Modulation (RAM) from EOM polarization mismatch, etalons, or temperature drift.',
          healthy: 'Off-resonance baseline < 2–5% of error signal peak-to-peak amplitude.',
          tool: { name: 'Polarimetry Simulator', href: 'polarimetry.html' },
          yes: 'p3',
          no: 'p_fix_ram',
          unsure: 'p3'
        },
        p3: {
          type: 'check',
          label: 'Demodulation phase',
          prompt: 'Is the error signal crisp, antisymmetric, and maximally steep at zero-crossing?',
          test: 'Adjust the RF local-oscillator phase shifter by ±30°. If the slope increases or the shape turns from absorptive to dispersive, your demodulation phase drifted.',
          healthy: 'Pure dispersive lineshape with steep linear slope across resonance.',
          tool: { name: 'Laser Locking Guide', href: 'laser-locking.html' },
          yes: 'p4',
          no: 'p_fix_phase',
          unsure: 'p4'
        },
        p4: {
          type: 'check',
          label: 'Servo oscillation / gain',
          prompt: 'While briefly locked, look at the in-loop error signal on a spectrum analyzer (or fast scope). Are there sharp servo-bump spikes (> 10 dB) or high-frequency ringing?',
          test: 'Turn the proportional gain down by 3 dB: if stability improves immediately, the loop had insufficient phase margin (often caused by laser power rising and boosting loop gain).',
          healthy: 'Quiet flat noise floor inside bandwidth; gentle < 6 dB servo bumps.',
          tool: { name: 'Automating the Experiment', href: 'automation.html' },
          yes: 'p_fix_servo',
          no: 'p5',
          unsure: 'p5'
        },
        p5: {
          type: 'check',
          label: 'Acoustic / rail-out?',
          prompt: 'Does the PZT integrator output slowly creep toward its voltage rail (±10 V) before dropping, or does it kick out on table bumps / acoustic noise?',
          test: 'Watch the slow PZT monitor on a DC-coupled scope. Railing means thermal cavity/laser drift exceeds the PZT range; sudden jumps on clapping/tapping point to acoustic pickup or optical feedback.',
          healthy: 'Slow PZT sits near mid-range; tapping the optical table does not unlock the laser.',
          tool: { name: 'Laser Locking Guide', href: 'laser-locking.html' },
          yes: 'p_fix_rail',
          no: 'p_fix_feedback',
          unsure: 'p_fix_rail'
        },
        p_fix_modematch: {
          type: 'cause',
          severity: 'high',
          label: 'Cavity mode-matching or pointing drift',
          summary: 'Poor coupling into TEM₀₀ shrinks the error-signal slope and lets nearby higher-order modes capture the lock.',
          actions: [
            'Walk the two steering mirrors before the cavity while scanning the laser to maximize TEM₀₀ transmission and suppress TEM₀₁/TEM₁₀.',
            'Check fiber output power and verify the mode-matching lens position using the 2D Optical Bench.',
            'Verify EOM RF drive power is producing adequate sidebands (β ≈ 0.8–1.1 for maximum PDH slope).'
          ],
          tool: { name: '2D Optical Bench', href: 'optical-bench.html' }
        },
        p_fix_ram: {
          type: 'cause',
          severity: 'high',
          label: 'Residual Amplitude Modulation (RAM) / etalon',
          summary: 'EOM birefringence or parasitic reflections create a drifting DC offset that pulls the lock point off cavity resonance.',
          actions: [
            'Rotate the λ/2 waveplate before the EOM to align input linear polarization cleanly with the crystal principal axis.',
            'Slightly tilt flat optics (photodiode window, neutral density filters, waveplates) to break parasitic etalons.',
            'Stabilize the EOM crystal temperature and check the PBS extinction ratio before the EOM.'
          ],
          tool: { name: 'Polarimetry Simulator', href: 'polarimetry.html' }
        },
        p_fix_phase: {
          type: 'cause',
          severity: 'medium',
          label: 'RF demodulation phase mismatch',
          summary: 'Wrong mixer phase mixes absorptive symmetry into the dispersive error signal, flattening the capture slope.',
          actions: [
            'Sweep the RF phase shifter (or change coax cable length) while scanning the cavity until the central error slope is maximized and symmetric.',
            'Check that the RF mixer LO port receives its rated drive power (typically +7 dBm).'
          ],
          tool: { name: 'Laser Locking Guide', href: 'laser-locking.html' }
        },
        p_fix_servo: {
          type: 'cause',
          severity: 'high',
          label: 'Loop gain too high / phase margin lost',
          summary: 'Excess gain or an uncompensated PZT/current resonance drives the feedback loop into oscillation.',
          actions: [
            'Lower overall proportional gain until servo bumps drop below 6 dB, then re-optimize the fast-current vs. slow-PZT crossover.',
            'Verify photodiode optical power didn’t increase (optical power directly scales open-loop gain).',
            'Check servo polarity switches if the laser actively pushes away from resonance.'
          ],
          tool: { name: 'Automating the Experiment', href: 'automation.html' }
        },
        p_fix_rail: {
          type: 'cause',
          severity: 'medium',
          label: 'PZT railing or acoustic/vibration pickup',
          summary: 'Thermal drift exceeded the actuator range, or mechanical vibration is exciting the cavity/ECDL.',
          actions: [
            'Re-center the laser temperature or coarse grating so the slow PZT integrator locks near 0 V.',
            'Check acoustic enclosure seals, vibration-isolation feet, and nearby turbo pumps or fans.',
            'Enable or tune a slow temperature feed-forward loop if room temperature swings > 1 °C.'
          ],
          tool: { name: 'Laser Locking Guide', href: 'laser-locking.html' }
        },
        p_fix_feedback: {
          type: 'cause',
          severity: 'high',
          label: 'Optical back-reflection into laser',
          summary: 'Stray reflection from the cavity or fiber facet destabilizes the diode cavity and triggers sudden mode hops.',
          actions: [
            'Verify optical isolator alignment (> 60 dB isolation for narrow-linewidth cavity locks).',
            'Check that all fiber connectors in the lock path are APC (8° angled), not flat PC.',
            'Slightly misalign the reflection-pickoff photodiode so its specular reflection cannot trace back into the laser.'
          ],
          tool: { name: '2D Optical Bench', href: 'optical-bench.html' }
        }
      }
    },

    {
      id: 'vacuum-lifetime',
      icon: '⚗️',
      shortTitle: 'Vacuum lifetime fell',
      title: 'Vacuum lifetime fell (30 s → 3 s)',
      category: 'Ultra-High Vacuum',
      symptom: 'Single-atom trap lifetime (or MOT hold lifetime) dropped by an order of magnitude from tens of seconds down to a few seconds.',
      baseline: 'Healthy UHV science cell: P ≲ 10⁻¹⁰ mbar → τ_vac of a few minutes; τ scales as 1/P, so about 30 s at 10⁻⁹ mbar (Vacuum Systems page estimate).',
      start: 'v1',
      nodes: {
        v1: {
          type: 'check',
          label: 'Ion pump / gauge check',
          prompt: 'Check the ion pump current and UHV ion gauge. Did the reported pressure rise above 10⁻⁹ mbar?',
          test: 'Compare today’s ion-pump current (in µA or nA) to last week’s log. Note: ion pumps can report false high current from field-emission leakage (hi-potting), whereas real pressure rises track atom lifetime.',
          healthy: 'P < 2 × 10⁻¹⁰ mbar; steady ion pump current with no upward creep.',
          tool: { name: 'Vacuum Systems Guide', href: 'vacuum-systems.html' },
          yes: 'v2',
          no: 'v4',
          unsure: 'v2'
        },
        v2: {
          type: 'check',
          label: 'Dispenser / oven load',
          prompt: 'Turn the alkali dispenser current (or 2D-MOT oven) to zero for 10 minutes. Does the pressure drop back down quickly?',
          test: 'An over-driven or freshly activated dispenser outgasses H₂/CO and raises background alkali pressure locally in the glass cell, cutting τ_vac dramatically.',
          healthy: 'Pressure returns to baseline within minutes when dispenser is off.',
          tool: { name: 'Vacuum Systems Guide', href: 'vacuum-systems.html' },
          yes: 'v_fix_dispenser',
          no: 'v3',
          unsure: 'v3'
        },
        v3: {
          type: 'check',
          label: 'Virtual vs. real leak',
          prompt: 'If you have an RGA (or spray a tiny puff of He/acetone around suspect CF flanges), do you see an N₂/O₂/He response—or is it mostly H₂/CO?',
          test: 'Rising N₂ (m/z 28) and O₂ (m/z 32) in a 4:1 ratio indicates a real air micro-leak at a flange or glass-to-metal seal; H₂ (m/z 2) alone points to saturated NEG/Ti-sub pumping.',
          healthy: 'Zero He/O₂ leak response; residual gas dominated by H₂.',
          tool: { name: 'Vacuum Systems Guide', href: 'vacuum-systems.html' },
          yes: 'v_fix_leak',
          no: 'v_fix_neg',
          unsure: 'v_fix_neg'
        },
        v4: {
          type: 'check',
          label: 'Tweezer power scaling',
          prompt: 'Gauge pressure looks normal, so check if the loss rate 1/τ scales with tweezer laser power! Does halving tweezer power roughly double lifetime?',
          test: 'Measure τ at 100% and 50% trap depth. True background-gas collisions are nearly independent of trap depth, whereas photon scattering, RIN parametric heating, or UV photo-desorption scale strongly with optical power.',
          healthy: 'Lifetime stays roughly flat (or drops slightly at very shallow depth) when power is reduced.',
          tool: { name: 'Tweezer Array Design Lab', href: 'tweezer-designer.html' },
          yes: 'v_fix_traploss',
          no: 'v_fix_local',
          unsure: 'v_fix_traploss'
        },
        v_fix_dispenser: {
          type: 'cause',
          severity: 'high',
          label: 'Dispenser outgassing / excess vapor',
          summary: 'High local background vapor or dispenser outgassing is causing background collisions.',
          actions: [
            'Lower dispenser current (or pulse the dispenser synchronously rather than running DC).',
            'If a new dispenser was just activated, degas it gently below threshold until pressure stabilizes.',
            'Verify the differential pumping aperture or gate valve between 2D MOT and science cell.'
          ],
          tool: { name: 'Vacuum Systems Guide', href: 'vacuum-systems.html' }
        },
        v_fix_leak: {
          type: 'cause',
          severity: 'high',
          label: 'Real air micro-leak on flange or seal',
          summary: 'Atmospheric gas is entering the chamber faster than the ion pump can hold UHV.',
          actions: [
            'Check recently torqued CF flanges, bellows, feedthroughs, and glass-to-metal transitions with a calibrated He leak detector.',
            'Inspect flange bolts for loosening after thermal cycling or bakeout (tighten gently in a star pattern—do not over-torque glass cells).',
            'If the leak is confirmed on a CF gasket, plan a clean vent-and-replace with a fresh OFHC copper gasket.'
          ],
          tool: { name: 'Vacuum Systems Guide', href: 'vacuum-systems.html' }
        },
        v_fix_neg: {
          type: 'cause',
          severity: 'medium',
          label: 'Saturated NEG / Ti-sub pump',
          summary: 'Passive chemical pumping speed dropped, allowing H₂ and CO background pressure to creep up.',
          actions: [
            'Fire a fresh titanium sublimation (TSP) filament cycle (typically 45–50 A for 60–90 s, watching gauge recovery).',
            'Schedule a NEG cartridge reactivation if the chamber has been running for months without regeneration.',
            'Check ion pump HV cable and controller for arcing or leakage current.'
          ],
          tool: { name: 'Vacuum Systems Guide', href: 'vacuum-systems.html' }
        },
        v_fix_traploss: {
          type: 'cause',
          severity: 'high',
          label: 'Optical heating / scattering (not vacuum!)',
          summary: 'Vacuum is likely fine—atoms are being lost to tweezer photon scattering, parametric heating, or stray resonant light.',
          actions: [
            'Check for light leakage through closed AOMs/shutters on the D1/D2 cooling or repump lines (even nW of resonant light kills atoms in seconds).',
            'Inspect tweezer intensity noise near 2ν_radial and laser ASE pedestal.',
            'Verify the tweezer wavelength and scattering rate in the Tweezer Array Design Lab.'
          ],
          tool: { name: 'Tweezer Array Design Lab', href: 'tweezer-designer.html' }
        },
        v_fix_local: {
          type: 'cause',
          severity: 'medium',
          label: 'Local pressure burst in glass cell',
          summary: 'Low conductance hides a local pressure rise inside the glass cell from a distant ion pump.',
          actions: [
            'Check whether high-power UV/blue beams (e.g., 420 nm / 399 nm) are grazing the quartz wall and causing light-induced atomic desorption (LIAD).',
            'Verify room/cell temperature and nearby heat sources (hot MOT coils can outgas nearby epoxy or seals).',
            'Compare lifetime with all non-tweezer shutters physically blocked to isolate stray light vs. local outgassing.'
          ],
          tool: { name: 'Vacuum Systems Guide', href: 'vacuum-systems.html' }
        }
      }
    },

    {
      id: 'imaging-fidelity',
      icon: '📷',
      shortTitle: 'Imaging fidelity degraded',
      title: 'Single-atom imaging fidelity degraded',
      category: 'Single-Atom Detection',
      symptom: 'The 0-atom and 1-atom fluorescence histogram peaks have begun overlapping, lowering detection fidelity or causing false positives/negatives.',
      baseline: 'Healthy single-atom imaging: > 99% fidelity, > 98% survival, clear bimodal histogram valley.',
      start: 'i1',
      nodes: {
        i1: {
          type: 'check',
          label: 'Background peak shift?',
          prompt: 'Look at the 0-atom (empty-trap) histogram peak. Did its mean count or width jump noticeably compared to your baseline?',
          test: 'Take an image with the MOT/loading off. A higher or broader 0-atom peak means stray laser scatter, room-light leak, or camera dark/read noise increased.',
          healthy: 'Tight 0-atom peak near baseline; narrow dark/background variance.',
          tool: { name: 'Single-atom Imaging', href: 'imaging-calculator.html' },
          yes: 'i_fix_bg',
          no: 'i2',
          unsure: 'i2'
        },
        i2: {
          type: 'check',
          label: '1-atom peak brightness',
          prompt: 'Did the 1-atom peak shift downward (fewer photons collected) while survival stayed high, or did the peak smear into a long low-count tail?',
          test: 'A clean downward shift means lower scattering rate or optical collection/ROI drift; a smeared tail between 0 and 1 means atoms are being lost *mid-exposure*.',
          healthy: 'Gaussian-like 1-atom peak well separated from background (> 5σ).',
          tool: { name: 'Single-atom Imaging', href: 'imaging-calculator.html' },
          yes: 'i3',
          no: 'i_fix_midloss',
          unsure: 'i3'
        },
        i3: {
          type: 'check',
          label: 'ROI & focus alignment',
          prompt: 'Average 200 loaded frames and zoom into the PSF of each site. Are the bright spots centered inside your ROI boxes and diffraction-limited?',
          test: 'Even a 1.5-pixel thermal shift of the objective or camera drops 30–50% of the collected photons outside a tight 3×3 ROI.',
          healthy: 'Spot centroids within < 0.3 px of ROI centers; FWHM matches diffraction limit.',
          tool: { name: 'Zernike Wavefront Lab', href: 'zernike.html' },
          yes: 'i_fix_scatter',
          no: 'i_fix_roi',
          unsure: 'i_fix_roi'
        },
        i_fix_bg: {
          type: 'cause',
          severity: 'high',
          label: 'Stray scatter, filter leak, or camera noise',
          summary: 'Elevated background photons are filling in the valley between 0 and 1 atoms.',
          actions: [
            'Check optical interference bandpass filters on the camera path (is tweezer 852/1064 nm light leaking through?).',
            'Inspect imaging beam alignment for grazing reflections off the glass cell walls or objective bezel.',
            'Verify EMCCD/sCMOS sensor cooling temperature (e.g., −70 °C) and room-light baffles.'
          ],
          tool: { name: 'Single-atom Imaging', href: 'imaging-calculator.html' }
        },
        i_fix_midloss: {
          type: 'cause',
          severity: 'high',
          label: 'Atoms lost mid-exposure (imaging heating)',
          summary: 'Atoms scatter photons at the start of the frame and then boil out of the trap, creating a low-count tail.',
          actions: [
            'Check imaging beam detuning, intensity balance, and polarization—slight intensity imbalance adds net recoil heating.',
            'Verify stray magnetic fields are nulled during imaging so polarization-gradient cooling stays active.',
            'Increase trap depth during imaging (or shorten exposure slightly) and check two-image survival.'
          ],
          tool: { name: 'Single-atom Cooling', href: 'laser-cooling.html' }
        },
        i_fix_roi: {
          type: 'cause',
          severity: 'medium',
          label: 'Camera ROI drift or objective defocus',
          summary: 'Collected photons are missing the software ROI or spreading across too many noisy pixels.',
          actions: [
            'Re-fit site centroids from an averaged stack of loaded images and update ROI coordinates.',
            'Scan objective Z-position slightly to minimize PSF spot width on the camera.',
            'Use weighted/matched-filter ROI extraction instead of a wide unweighted box.'
          ],
          tool: { name: 'Single-atom Imaging', href: 'imaging-calculator.html' }
        },
        i_fix_scatter: {
          type: 'cause',
          severity: 'medium',
          label: 'Low photon scattering rate',
          summary: 'Atoms survive, but fewer photons are scattered per exposure.',
          actions: [
            'Check imaging probe and repump powers and detuning (confirm laser lock didn’t shift to a neighboring crossover).',
            'Verify camera exposure trigger pulse width and timing overlap with the imaging AOM pulse.',
            'Check EM gain / quantum efficiency settings on the camera controller.'
          ],
          tool: { name: 'Single-atom Imaging', href: 'imaging-calculator.html' }
        }
      }
    },

    {
      id: 'rydberg-contrast',
      icon: '🔮',
      shortTitle: 'Rydberg contrast lost',
      title: 'Rydberg gate / Ramsey contrast collapsed',
      category: 'Neutral-Atom Quantum Computing',
      symptom: 'Rydberg Rabi oscillations damp out within 1–2 cycles, or two-qubit CZ / Ramsey fringe contrast fell sharply.',
      baseline: 'Healthy Rydberg drive: high-contrast Rabi fringes (≥ 95% π-pulse), clean blockade √2 speedup, stable transition frequency.',
      start: 'r1',
      nodes: {
        r1: {
          type: 'check',
          label: 'Line center & E-field drift',
          prompt: 'Sweep the Rydberg laser frequency across resonance. Is the transition peak still at its expected frequency and narrow (not shifted or broadened by MHz)?',
          test: 'High-n Rydberg states have huge DC polarizability (α ∝ n⁷). Even 0.1 V/cm of patch charge on a quartz cell shifts n = 70 by several MHz and creates gradients across the array.',
          healthy: 'Line center stable within < 100 kHz; transform-limited linewidth for pulse duration.',
          tool: { name: 'Rydberg Blockade Lab', href: 'rydberg-calculator.html' },
          yes: 'r2',
          no: 'r_fix_efield',
          unsure: 'r2'
        },
        r2: {
          type: 'check',
          label: 'Beam pointing & Rabi Ω',
          prompt: 'Compare Rabi frequency Ω across the array. Is Ω uniform across sites, or did it drop / become strongly position-dependent?',
          test: 'A 10 µm pointing drift on a tightly focused 420/480 nm Rydberg beam turns into huge site-to-site Rabi inhomogeneity and shot-to-shot intensity jitter.',
          healthy: 'Rabi frequency Ω uniform to < 2% across array; beam waist ≫ array extent.',
          tool: { name: '2D Optical Bench', href: 'optical-bench.html' },
          yes: 'r3',
          no: 'r_fix_pointing',
          unsure: 'r3'
        },
        r3: {
          type: 'check',
          label: 'Laser phase noise (servo bumps)',
          prompt: 'Inspect the Rydberg cavity-lock error signal on an RF spectrum analyzer around the Rabi frequency Ω (typically 1–5 MHz). Are servo bumps sitting right on top of Ω?',
          test: 'Phase noise at Fourier frequency f = Ω directly drives dephasing during Rabi oscillations. Filtering through the cavity transmission (or lowering servo bumps) fixes this dramatically.',
          healthy: 'Servo bumps well suppressed or far from Ω; integrated phase noise < 10⁻³ rad².',
          tool: { name: 'Rydberg Gate Error Budget', href: 'fidelity-budget.html' },
          yes: 'r_fix_phasenoise',
          no: 'r4',
          unsure: 'r4'
        },
        r4: {
          type: 'check',
          label: 'Atom temperature & release',
          prompt: 'Are the tweezers cleanly turned off during the Rydberg pulse, and is the atom temperature still cold (< 10–15 µK) before excitation?',
          test: 'Doppler dephasing scales as k_eff · v_th = k_eff √(k_B T / m). Warmer atoms or residual tweezer light during the pulse (causing anti-trapping / AC Stark shifts) rapidly wash out fringes.',
          healthy: 'Tweezer extinction > 30 dB during pulse; T ≲ 10 µK (or ground-state cooled).',
          tool: { name: 'Rydberg Gate Error Budget', href: 'fidelity-budget.html' },
          yes: 'r_fix_bfield',
          no: 'r_fix_doppler',
          unsure: 'r_fix_doppler'
        },
        r_fix_efield: {
          type: 'cause',
          severity: 'high',
          label: 'Stray electric fields / patch charges on cell',
          summary: 'DC Stark shifts (Δf = −½αE²) from surface alkali/UV charging are shifting and broadening the Rydberg line.',
          actions: [
            'Check if a UV/blue beam is hitting the glass cell wall and photo-ejecting electrons.',
            'Adjust in-vacuum or external trim electrodes to zero the quadratic Stark shift (measure Δf vs. electrode voltage).',
            'Temporarily test a lower principal quantum number n to confirm the n⁷ polarizability scaling.'
          ],
          tool: { name: 'Rydberg Blockade Lab', href: 'rydberg-calculator.html' }
        },
        r_fix_pointing: {
          type: 'cause',
          severity: 'high',
          label: 'Rydberg beam pointing or power drift',
          summary: 'Beam misalignment causes site-dependent Rabi frequencies and shot-to-shot pulse-area errors.',
          actions: [
            'Re-center the 420 nm / 1013 nm (or 480 nm) beams onto the atom array using light-shift spectroscopy.',
            'Check beam-pointing stabilization piezo/quad-photodiode loop and SHG doubling-cavity power stability.',
            'Verify counter-propagating two-photon beam alignment to minimize net recoil k_eff.'
          ],
          tool: { name: '2D Optical Bench', href: 'optical-bench.html' }
        },
        r_fix_phasenoise: {
          type: 'cause',
          severity: 'high',
          label: 'Laser phase noise / servo bumps near Ω',
          summary: 'High-frequency laser phase noise at the Rabi frequency drives rapid Rabi damping.',
          actions: [
            'Retune the PDH servo gain/lead-lag to push servo bumps away from Ω (or reduce bump height by > 10 dB).',
            'Use cavity-filtered transmission light (injection-locking a slave diode) to strip MHz phase noise.',
            'Plug your phase-noise PSD into the Rydberg Gate Error Budget to quantify the infidelity.'
          ],
          tool: { name: 'Rydberg Gate Error Budget', href: 'fidelity-budget.html' }
        },
        r_fix_doppler: {
          type: 'cause',
          severity: 'high',
          label: 'Doppler dephasing or incomplete trap turn-off',
          summary: 'Thermal atom velocity or residual tweezer light dephases the Rydberg transition.',
          actions: [
            'Verify tweezer AOM extinction during the Rydberg pulse with a fast photodiode (ensure > 30 dB extinction and proper timing overlap).',
            'Measure atom temperature via release-and-recapture; re-optimize PGC or Raman sideband cooling.',
            'Confirm counter-propagating two-photon geometry to cancel residual Doppler wavevector k_eff.'
          ],
          tool: { name: 'Rydberg Gate Error Budget', href: 'fidelity-budget.html' }
        },
        r_fix_bfield: {
          type: 'cause',
          severity: 'medium',
          label: 'Magnetic bias drift or state-prep (SPAM) drop',
          summary: 'Quantization-axis field drift or poor optical pumping is reducing initial state purity and gate contrast.',
          actions: [
            'Check quantization magnetic field stability (60 Hz AC line sync often eliminates mains-hum Ramsey decay).',
            'Verify optical pumping efficiency into the clock/stretched state (e.g., |F=2, m_F=0⟩) and push-out pulse fidelity.',
            'Run a microwave Ramsey sequence (no Rydberg laser) to separate ground-state coherence from Rydberg-pulse errors.'
          ],
          tool: { name: 'Decoherence Lab', href: 'decoherence-lab.html' }
        }
      }
    }
  ];

  /* ── State ── */
  let activeScenarioId = SCENARIOS[0].id;
  let currentNodeId = SCENARIOS[0].start;
  let history = []; // [{ nodeId, choice: 'yes'|'no'|'unsure', label }]

  const el = id => document.getElementById(id);

  function getScenario() {
    return SCENARIOS.find(s => s.id === activeScenarioId) || SCENARIOS[0];
  }

  /* ── Compute deterministic tree layout for SVG visualization ── */
  function layoutTree(sc) {
    const coords = {};
    const edges = [];
    const depths = {};
    const queue = [{ id: sc.start, depth: 0 }];
    const visited = new Set([sc.start]);
    depths[sc.start] = 0;

    while (queue.length) {
      const { id, depth } = queue.shift();
      const node = sc.nodes[id];
      if (!node) continue;
      const children = [];
      if (node.yes) children.push({ to: node.yes, label: 'Yes' });
      if (node.no) children.push({ to: node.no, label: 'No' });
      children.forEach(ch => {
        edges.push({ from: id, to: ch.to, label: ch.label });
        if (!visited.has(ch.to)) {
          visited.add(ch.to);
          depths[ch.to] = depth + 1;
          queue.push({ id: ch.to, depth: depth + 1 });
        }
      });
    }

    // Group by depth
    const byDepth = {};
    let maxDepth = 0;
    Object.keys(depths).forEach(id => {
      const d = depths[id];
      if (d > maxDepth) maxDepth = d;
      if (!byDepth[d]) byDepth[d] = [];
      byDepth[d].push(id);
    });

    // Sort each depth so checks stay left/top and causes neatly align
    Object.keys(byDepth).forEach(d => {
      byDepth[d].sort((a, b) => {
        const na = sc.nodes[a], nb = sc.nodes[b];
        if (na.type !== nb.type) return na.type === 'check' ? -1 : 1;
        return a.localeCompare(b);
      });
    });

    const W = 720;
    const rowH = 74;
    const padY = 38;
    const H = Math.max(320, (maxDepth + 1) * rowH + padY * 2 - 20);

    Object.keys(byDepth).forEach(d => {
      const list = byDepth[d];
      const n = list.length;
      const y = padY + Number(d) * rowH;
      list.forEach((id, i) => {
        const x = n === 1 ? W * 0.5 : (W * 0.16) + (i / (n - 1)) * (W * 0.68);
        coords[id] = { x, y };
      });
    });

    return { coords, edges, W, H };
  }

  function renderScenarioTabs() {
    const container = el('dml-scenario-tabs');
    if (!container) return;
    container.innerHTML = SCENARIOS.map(sc => {
      const active = sc.id === activeScenarioId;
      return `<button type="button" class="dml-tab${active ? ' active' : ''}" data-sc="${sc.id}" aria-pressed="${active}">
        <span class="dml-tab-ico">${sc.icon}</span>
        <span class="dml-tab-txt">
          <strong>${sc.shortTitle}</strong>
          <small>${sc.category}</small>
        </span>
      </button>`;
    }).join('');
    container.querySelectorAll('.dml-tab').forEach(btn => {
      btn.addEventListener('click', () => selectScenario(btn.dataset.sc));
    });
  }

  function selectScenario(id) {
    const sc = SCENARIOS.find(s => s.id === id);
    if (!sc) return;
    activeScenarioId = sc.id;
    currentNodeId = sc.start;
    history = [];
    renderAll();
  }

  function renderTreeSvg() {
    const host = el('dml-tree-svg-wrap');
    if (!host) return;
    const sc = getScenario();
    const { coords, edges, W, H } = layoutTree(sc);

    const visitedMap = {};
    history.forEach(h => { visitedMap[h.nodeId] = h.choice; });

    const edgePaths = edges.map(e => {
      const p1 = coords[e.from], p2 = coords[e.to];
      if (!p1 || !p2) return '';
      const taken = history.some((h, idx) => {
        const nextId = idx + 1 < history.length ? history[idx + 1].nodeId : currentNodeId;
        return h.nodeId === e.from && nextId === e.to;
      });
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;
      const c1y = p1.y + (p2.y - p1.y) * 0.45;
      const c2y = p2.y - (p2.y - p1.y) * 0.45;
      const cls = taken ? 'dml-edge taken' : 'dml-edge';
      const lblCls = taken ? 'dml-edge-lbl taken' : 'dml-edge-lbl';
      return `<g>
        <path class="${cls}" d="M ${p1.x.toFixed(1)} ${(p1.y + 18).toFixed(1)} C ${p1.x.toFixed(1)} ${c1y.toFixed(1)}, ${p2.x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${(p2.y - 18).toFixed(1)}"/>
        <text class="${lblCls}" x="${mx.toFixed(1)}" y="${(my - 3).toFixed(1)}" text-anchor="middle">${e.label}</text>
      </g>`;
    }).join('');

    const nodeEls = Object.keys(coords).map(id => {
      const node = sc.nodes[id];
      const { x, y } = coords[id];
      const isCurrent = id === currentNodeId;
      const isVisited = Boolean(visitedMap[id]);
      const isCause = node.type === 'cause';
      let stateCls = 'unvisited';
      if (isCurrent) stateCls = isCause ? 'cause-active' : 'active';
      else if (isVisited) stateCls = 'visited';
      else if (isCause) stateCls = 'cause';

      const w = isCause ? 168 : 148;
      const h = 34;
      const shortLbl = node.label.length > 23 ? node.label.slice(0, 21) + '…' : node.label;
      return `<g class="dml-node ${stateCls}" data-node="${id}" tabindex="0" role="button" aria-label="Jump to ${node.label}">
        <rect x="${(x - w / 2).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w}" height="${h}" rx="${isCause ? 17 : 8}"/>
        <text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle">${shortLbl}</text>
      </g>`;
    }).join('');

    host.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" class="dml-svg" role="img" aria-label="Interactive fault-tree graph for ${sc.title}">
      ${edgePaths}
      ${nodeEls}
    </svg>`;

    host.querySelectorAll('.dml-node').forEach(g => {
      const jump = () => jumpToNode(g.dataset.node);
      g.addEventListener('click', jump);
      g.addEventListener('keydown', ev => {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); jump(); }
      });
    });
  }

  function jumpToNode(nodeId) {
    const sc = getScenario();
    if (!sc.nodes[nodeId]) return;
    const idx = history.findIndex(h => h.nodeId === nodeId);
    if (idx !== -1) {
      history = history.slice(0, idx);
    }
    currentNodeId = nodeId;
    renderAll();
  }

  function stepChoice(choice) {
    const sc = getScenario();
    const node = sc.nodes[currentNodeId];
    if (!node || node.type !== 'check') return;
    const nextId = node[choice] || node.yes;
    history.push({ nodeId: currentNodeId, choice, label: node.label });
    currentNodeId = nextId;
    renderAll();
  }

  function stepBack() {
    if (!history.length) return;
    const prev = history.pop();
    currentNodeId = prev.nodeId;
    renderAll();
  }

  function renderDiagnosticCard() {
    const sc = getScenario();
    const node = sc.nodes[currentNodeId];
    const banner = el('dml-scenario-banner');
    const card = el('dml-step-card');
    if (banner) {
      banner.innerHTML = `<div class="dml-banner-title"><span>${sc.icon}</span> <strong>${sc.title}</strong></div>
        <p class="dml-banner-symptom">${sc.symptom}</p>
        <div class="dml-banner-base"><strong>Healthy baseline:</strong> ${sc.baseline}</div>`;
    }
    if (!card || !node) return;

    const stepNum = history.length + 1;
    if (node.type === 'check') {
      card.className = 'dml-step-card is-check';
      card.innerHTML = `
        <div class="dml-step-kicker">Step ${stepNum} · Diagnostic Check · ${node.label}</div>
        <h3 class="dml-step-q">${node.prompt}</h3>
        <div class="dml-test-box">
          <div class="dml-box-lbl">Physical test</div>
          <p>${node.test}</p>
        </div>
        <div class="dml-healthy-box">
          <div class="dml-box-lbl">Expected healthy reading</div>
          <p>${node.healthy}</p>
        </div>
        <div class="dml-btn-row">
          <button type="button" class="dml-btn dml-btn-yes" id="dml-act-yes">✓ Yes — looks healthy</button>
          <button type="button" class="dml-btn dml-btn-no" id="dml-act-no">✕ No — failed / abnormal</button>
          <button type="button" class="dml-btn dml-btn-skip" id="dml-act-unsure">? Not sure — keep checking</button>
        </div>
        <div class="dml-card-foot">
          <div class="dml-foot-left">
            <button type="button" class="dml-link-btn" id="dml-act-back" ${history.length ? '' : 'disabled'}>← Back</button>
            <button type="button" class="dml-link-btn" id="dml-act-reset">↻ Restart tree</button>
          </div>
          ${node.tool ? `<a class="dml-tool-pill" href="${node.tool.href}">Open ${node.tool.name} →</a>` : ''}
        </div>
      `;
      el('dml-act-yes').addEventListener('click', () => stepChoice('yes'));
      el('dml-act-no').addEventListener('click', () => stepChoice('no'));
      el('dml-act-unsure').addEventListener('click', () => stepChoice('unsure'));
    } else {
      card.className = 'dml-step-card is-cause';
      card.innerHTML = `
        <div class="dml-step-kicker">Suspected Root Cause · ${node.severity === 'high' ? 'High probability' : 'Targeted check'}</div>
        <h3 class="dml-step-q">${node.label}</h3>
        <p class="dml-cause-summary">${node.summary}</p>
        <div class="dml-actions-box">
          <div class="dml-box-lbl">Recommended fixes (in order)</div>
          <ol>${node.actions.map(a => `<li>${a}</li>`).join('')}</ol>
        </div>
        <div class="dml-card-foot">
          <div class="dml-foot-left">
            <button type="button" class="dml-link-btn" id="dml-act-back" ${history.length ? '' : 'disabled'}>← Back</button>
            <button type="button" class="dml-link-btn" id="dml-act-reset">↻ Restart tree</button>
          </div>
          ${node.tool ? `<a class="dml-tool-pill" href="${node.tool.href}">Open ${node.tool.name} →</a>` : ''}
        </div>
      `;
    }

    const backBtn = el('dml-act-back');
    const resetBtn = el('dml-act-reset');
    if (backBtn) backBtn.addEventListener('click', stepBack);
    if (resetBtn) resetBtn.addEventListener('click', () => selectScenario(activeScenarioId));
  }

  function buildShiftLogMarkdown() {
    const sc = getScenario();
    const cur = sc.nodes[currentNodeId];
    const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
    const lines = [
      `## Lab Shift Log — ${sc.title}`,
      `- **Date**: ${stamp}`,
      `- **Category**: ${sc.category}`,
      `- **Symptom**: ${sc.symptom}`,
      '',
      '### Checks Performed'
    ];
    if (!history.length) {
      lines.push('- *(No checks recorded yet — currently on Step 1)*');
    } else {
      history.forEach((h, i) => {
        const verdict = h.choice === 'yes' ? 'Healthy / ruled out' : (h.choice === 'no' ? 'Abnormal / failed' : 'Skipped / unsure');
        lines.push(`${i + 1}. **${h.label}** → ${verdict}`);
      });
    }
    lines.push('');
    if (cur && cur.type === 'cause') {
      lines.push(`### Suspected Root Cause: ${cur.label}`);
      lines.push(cur.summary);
      lines.push('');
      lines.push('### Next Actions');
      cur.actions.forEach(a => lines.push(`- [ ] ${a}`));
    } else if (cur) {
      lines.push(`### Current Step: ${cur.label}`);
      lines.push(`- ${cur.prompt}`);
    }
    return lines.join('\n');
  }

  function renderShiftLog() {
    const list = el('dml-log-list');
    const status = el('dml-log-status');
    if (!list) return;
    const sc = getScenario();
    const cur = sc.nodes[currentNodeId];

    if (!history.length) {
      list.innerHTML = `<li class="dml-log-empty">Start stepping through the checks above to build a copy-ready lab e-logbook entry.</li>`;
    } else {
      list.innerHTML = history.map((h, idx) => {
        const badgeCls = h.choice === 'yes' ? 'ok' : (h.choice === 'no' ? 'fail' : 'skip');
        const badgeTxt = h.choice === 'yes' ? 'Healthy' : (h.choice === 'no' ? 'Failed' : 'Skipped');
        return `<li><span class="dml-log-idx">${idx + 1}.</span> <span class="dml-log-lbl">${h.label}</span> <span class="dml-log-badge ${badgeCls}">${badgeTxt}</span></li>`;
      }).join('');
    }
    if (status) {
      status.textContent = cur && cur.type === 'cause'
        ? `Diagnosis reached: ${cur.label}`
        : `In progress · ${history.length} check${history.length === 1 ? '' : 's'} logged`;
    }
  }

  function renderAll() {
    renderScenarioTabs();
    renderTreeSvg();
    renderDiagnosticCard();
    renderShiftLog();
  }

  function initExports() {
    const copyBtn = el('dml-copy-log');
    const dlBtn = el('dml-download-log');
    const feedback = el('dml-copy-feedback');

    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        const md = buildShiftLogMarkdown();
        const done = () => {
          if (feedback) {
            feedback.textContent = 'Copied Markdown shift log!';
            setTimeout(() => { feedback.textContent = ''; }, 2400);
          }
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(md).then(done).catch(() => {
            const ta = document.createElement('textarea');
            ta.value = md;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            done();
          });
        }
      });
    }

    if (dlBtn) {
      dlBtn.addEventListener('click', () => {
        const sc = getScenario();
        const md = buildShiftLogMarkdown();
        const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `shift-log-${sc.id}.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      });
    }
  }

  // Expose pure data for automated integrity checks
  window.__DEBUG_MY_LAB_SCENARIOS = SCENARIOS;

  if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
      // Support deep-linking via hash, e.g. #pdh-lock
      const hash = (window.location.hash || '').replace(/^#/, '');
      if (hash && SCENARIOS.some(s => s.id === hash)) {
        activeScenarioId = hash;
        currentNodeId = getScenario().start;
      }
      initExports();
      renderAll();
    });
  }
})();
