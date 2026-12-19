/* ==========================================================================
   AMO Toolkit — Live SLM Holographic Tweezer Generator (WGS 2D FFT)
   Implements 2D radix-2 FFT + Weighted Gerchberg-Saxton (Di Leonardo 2007,
   Nogrette 2014, Kim 2019) with interactive trap editing, zeroth-order
   leakage simulation, phase quantization, and convergence telemetry.
   ========================================================================== */
(function () {
  'use strict';

  // ── 1D Radix-2 Cooley-Tukey FFT (in-place) ───────────────────────────────
  function fft1d(re, im, inv) {
    const n = re.length;
    for (let i = 1, j = 0; i < n; i++) {
      let bit = n >> 1;
      for (; j & bit; bit >>= 1) j ^= bit;
      j ^= bit;
      if (i < j) {
        let t = re[i]; re[i] = re[j]; re[j] = t;
        t = im[i]; im[i] = im[j]; im[j] = t;
      }
    }
    const sign = inv ? 1 : -1;
    for (let len = 2; len <= n; len <<= 1) {
      const ang = (2 * Math.PI / len) * sign;
      const wlenRe = Math.cos(ang);
      const wlenIm = Math.sin(ang);
      const half = len >> 1;
      for (let i = 0; i < n; i += len) {
        let wRe = 1, wIm = 0;
        for (let j = 0; j < half; j++) {
          const uRe = re[i + j], uIm = im[i + j];
          const vRe = re[i + j + half] * wRe - im[i + j + half] * wIm;
          const vIm = re[i + j + half] * wIm + im[i + j + half] * wRe;
          re[i + j] = uRe + vRe;
          im[i + j] = uIm + vIm;
          re[i + j + half] = uRe - vRe;
          im[i + j + half] = uIm - vIm;
          const nwRe = wRe * wlenRe - wIm * wlenIm;
          wIm = wRe * wlenIm + wIm * wlenRe;
          wRe = nwRe;
        }
      }
    }
    if (inv) {
      const invN = 1 / n;
      for (let i = 0; i < n; i++) { re[i] *= invN; im[i] *= invN; }
    }
  }

  // ── 2D FFT (row-column) with fftshift helper ─────────────────────────────
  function fft2d(re, im, N, inv, rowRe, rowIm) {
    // Rows
    for (let y = 0; y < N; y++) {
      const off = y * N;
      for (let x = 0; x < N; x++) { rowRe[x] = re[off + x]; rowIm[x] = im[off + x]; }
      fft1d(rowRe, rowIm, inv);
      for (let x = 0; x < N; x++) { re[off + x] = rowRe[x]; im[off + x] = rowIm[x]; }
    }
    // Columns
    for (let x = 0; x < N; x++) {
      for (let y = 0; y < N; y++) { rowRe[y] = re[y * N + x]; rowIm[y] = im[y * N + x]; }
      fft1d(rowRe, rowIm, inv);
      for (let y = 0; y < N; y++) { re[y * N + x] = rowRe[y]; im[y * N + x] = rowIm[y]; }
    }
  }

  // Centered 2D FFT: shifts origin before & after so (N/2, N/2) is DC
  function centeredFft2d(re, im, N, inv, rowRe, rowIm) {
    const half = N >> 1;
    // fftshift in-place (swap quadrants)
    function swapQuads() {
      for (let y = 0; y < half; y++) {
        const y2 = y + half;
        for (let x = 0; x < half; x++) {
          const x2 = x + half;
          const i1 = y * N + x, i2 = y2 * N + x2;
          const i3 = y * N + x2, i4 = y2 * N + x;
          let t = re[i1]; re[i1] = re[i2]; re[i2] = t;
          t = im[i1]; im[i1] = im[i2]; im[i2] = t;
          t = re[i3]; re[i3] = re[i4]; re[i4] = t;
          t = im[i3]; im[i3] = im[i4]; im[i4] = t;
        }
      }
    }
    swapQuads();
    fft2d(re, im, N, inv, rowRe, rowIm);
    swapQuads();
  }

  // Deterministic PRNG (Mulberry32) for reproducible initial phases
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ── Colormaps ────────────────────────────────────────────────────────────
  // Cyclic twilight-like colormap for phase in [0, 2π)
  function phaseColor(norm) {
    // norm in [0, 1) -> smooth cyclic HSL-like palette (deep indigo -> cyan -> warm gold -> magenta -> indigo)
    const t = ((norm % 1) + 1) % 1;
    const a = 2 * Math.PI * t;
    const r = Math.round(127.5 + 112 * Math.cos(a + 0.5));
    const g = Math.round(127.5 + 102 * Math.cos(a - 1.65));
    const b = Math.round(135.5 + 108 * Math.cos(a - 3.6));
    return [
      Math.max(0, Math.min(255, r)),
      Math.max(0, Math.min(255, g)),
      Math.max(0, Math.min(255, b))
    ];
  }

  // Inferno-like perceptual colormap for focal intensity [0, 1]
  function infernoColor(v) {
    const x = Math.max(0, Math.min(1, v));
    // 5-stop piecewise linear approximation of Inferno
    const stops = [
      [0.00, 8, 6, 22],
      [0.25, 86, 16, 110],
      [0.52, 187, 55, 84],
      [0.78, 249, 142, 9],
      [1.00, 252, 255, 164]
    ];
    for (let i = 0; i < stops.length - 1; i++) {
      const s0 = stops[i], s1 = stops[i + 1];
      if (x <= s1[0]) {
        const f = (x - s0[0]) / (s1[0] - s0[0]);
        return [
          Math.round(s0[1] + f * (s1[1] - s0[1])),
          Math.round(s0[2] + f * (s1[2] - s0[2])),
          Math.round(s0[3] + f * (s1[3] - s0[3]))
        ];
      }
    }
    return [252, 255, 164];
  }

  // ── Preset Trap Geometries (normalized coords in [-0.36, 0.36]) ──────────
  function getPresetTraps(name) {
    const pts = [];
    if (name === 'square4x4') {
      const sp = 0.11;
      for (let iy = -1.5; iy <= 1.5; iy += 1) {
        for (let ix = -1.5; ix <= 1.5; ix += 1) {
          pts.push({ x: ix * sp, y: iy * sp });
        }
      }
    } else if (name === 'offaxis3x3') {
      const sp = 0.095;
      for (let iy = -1; iy <= 1; iy++) {
        for (let ix = -1; ix <= 1; ix++) {
          pts.push({ x: 0.17 + ix * sp, y: -0.10 + iy * sp });
        }
      }
    } else if (name === 'kagome') {
      // 2x2 unit cells of Kagome lattice (12-18 sites)
      const a = 0.16;
      const a1 = [a, 0];
      const a2 = [0.5 * a, (Math.sqrt(3) / 2) * a];
      const basis = [
        [0, 0],
        [0.5 * a, 0],
        [0.25 * a, (Math.sqrt(3) / 4) * a]
      ];
      const raw = [];
      for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
          for (const b of basis) {
            const x = i * a1[0] + j * a2[0] + b[0];
            const y = i * a1[1] + j * a2[1] + b[1];
            if (Math.hypot(x, y) <= 0.27) raw.push({ x, y });
          }
        }
      }
      // Center
      const mx = raw.reduce((s, p) => s + p.x, 0) / raw.length;
      const my = raw.reduce((s, p) => s + p.y, 0) / raw.length;
      raw.forEach(p => pts.push({ x: p.x - mx, y: p.y - my }));
    } else if (name === 'honeycomb') {
      const a = 0.15;
      const a1 = [a * 1.5, a * Math.sqrt(3) / 2];
      const a2 = [a * 1.5, -a * Math.sqrt(3) / 2];
      const basis = [[0, 0], [a, 0]];
      const raw = [];
      for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
          for (const b of basis) {
            const x = i * a1[0] + j * a2[0] + b[0];
            const y = i * a1[1] + j * a2[1] + b[1];
            if (Math.hypot(x, y) <= 0.29) raw.push({ x, y });
          }
        }
      }
      const mx = raw.reduce((s, p) => s + p.x, 0) / raw.length;
      const my = raw.reduce((s, p) => s + p.y, 0) / raw.length;
      raw.forEach(p => pts.push({ x: p.x - mx, y: p.y - my }));
    } else if (name === 'ring12') {
      const R = 0.21;
      for (let k = 0; k < 12; k++) {
        const th = (2 * Math.PI * k) / 12;
        pts.push({ x: R * Math.cos(th), y: R * Math.sin(th) });
      }
    } else if (name === 'doublewell') {
      pts.push({ x: -0.10, y: 0 }, { x: 0.10, y: 0 });
    }
    return pts;
  }

  // ── Application State ────────────────────────────────────────────────────
  const state = {
    N: 128,
    algo: 'wgs',         // 'wgs' | 'gs'
    maxIter: 20,
    curIter: 0,
    waistRatio: 0.85,    // w_SLM / R_SLM
    zeroOrderPct: 5,     // % undiffracted DC leakage
    quantBits: 8,        // 0 = continuous, 8, 4, 2
    scaleMode: 'sqrt',   // 'sqrt' | 'linear' | 'log'
    wlNm: 852,
    fObjMm: 20,
    pitchUm: 8.0,
    traps: getPresetTraps('square4x4'), // array of {x, y} normalized in [-0.45, 0.45]
    // Solver arrays
    ampIn: null,
    phase: null,
    weights: null,
    re: null,
    im: null,
    rowRe: null,
    rowIm: null,
    focalInt: null,
    history: [], // {iter, uniformity, eff, cv}
    metrics: { uniformity: 0, cv: 0, eff: 0, zeroGhost: 0, minMax: 0 }
  };

  // DOM refs
  const cvsTarget = document.getElementById('slm-target-cvs');
  const cvsPhase  = document.getElementById('slm-phase-cvs');
  const cvsFocal  = document.getElementById('slm-focal-cvs');
  const chartEl   = document.getElementById('slm-conv-chart');
  let convChart   = null;

  function allocateBuffers() {
    const N = state.N;
    const N2 = N * N;
    state.ampIn = new Float64Array(N2);
    state.phase = new Float64Array(N2);
    state.re = new Float64Array(N2);
    state.im = new Float64Array(N2);
    state.rowRe = new Float64Array(N);
    state.rowIm = new Float64Array(N);
    state.focalInt = new Float64Array(N2);
    buildIncidentBeam();
  }

  function buildIncidentBeam() {
    const N = state.N;
    const half = N / 2;
    const w = state.waistRatio;
    let sumSq = 0;
    for (let y = 0; y < N; y++) {
      const ny = (y - half + 0.5) / half;
      for (let x = 0; x < N; x++) {
        const nx = (x - half + 0.5) / half;
        const r2 = nx * nx + ny * ny;
        // Circular pupil aperture of SLM + Gaussian amplitude
        const a = r2 <= 1.0 ? Math.exp(-r2 / (w * w)) : 0;
        state.ampIn[y * N + x] = a;
        sumSq += a * a;
      }
    }
    const norm = sumSq > 0 ? 1 / Math.sqrt(sumSq) : 1;
    for (let i = 0; i < N * N; i++) state.ampIn[i] *= norm;
  }

  function trapToPixel(pt) {
    const N = state.N;
    const px = Math.max(2, Math.min(N - 3, Math.round((pt.x + 0.5) * N)));
    const py = Math.max(2, Math.min(N - 3, Math.round((pt.y + 0.5) * N)));
    return { px, py, idx: py * N + px };
  }

  function quantizePhase(phi, bits) {
    if (!bits || bits <= 0) return phi;
    const levels = 1 << bits;
    const wrapped = ((phi % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const step = (2 * Math.PI) / levels;
    return Math.floor(wrapped / step) * step;
  }

  function resetSolver() {
    const N = state.N;
    const M = state.traps.length;
    state.curIter = 0;
    state.history = [];
    state.weights = new Float64Array(Math.max(1, M));
    state.weights.fill(1.0);

    // Initialize SLM phase via random-phase superposition of target spots (avoids symmetry stagnation)
    const rng = mulberry32(421337 + M * 97);
    state.re.fill(0);
    state.im.fill(0);
    if (M === 0) {
      state.phase.fill(0);
      evaluateFocalPlane();
      return;
    }
    for (let m = 0; m < M; m++) {
      const { idx } = trapToPixel(state.traps[m]);
      const phi0 = rng() * 2 * Math.PI;
      state.re[idx] += Math.cos(phi0);
      state.im[idx] += Math.sin(phi0);
    }
    centeredFft2d(state.re, state.im, N, true, state.rowRe, state.rowIm);
    for (let i = 0; i < N * N; i++) {
      state.phase[i] = Math.atan2(state.im[i], state.re[i]);
    }
    evaluateFocalPlane();
    recordHistory();
  }

  function stepSolver() {
    const N = state.N;
    const M = state.traps.length;
    if (M === 0) {
      evaluateFocalPlane();
      return;
    }

    // 1. Forward propagate SLM field (pure phase mask on incident beam)
    const bits = state.quantBits;
    for (let i = 0; i < N * N; i++) {
      const p = quantizePhase(state.phase[i], bits);
      const a = state.ampIn[i];
      state.re[i] = a * Math.cos(p);
      state.im[i] = a * Math.sin(p);
    }
    centeredFft2d(state.re, state.im, N, false, state.rowRe, state.rowIm);

    // 2. Sample focal-plane amplitudes & phases at the M trap sites
    const trapPix = state.traps.map(trapToPixel);
    const amps = new Float64Array(M);
    const phis = new Float64Array(M);
    let meanAmp = 0;
    for (let m = 0; m < M; m++) {
      const idx = trapPix[m].idx;
      const a = Math.hypot(state.re[idx], state.im[idx]);
      amps[m] = a;
      phis[m] = Math.atan2(state.im[idx], state.re[idx]);
      meanAmp += a;
    }
    meanAmp = meanAmp / M;

    // 3. Update weights (WGS vs GS)
    if (state.algo === 'wgs' && meanAmp > 1e-12) {
      let wSum = 0;
      for (let m = 0; m < M; m++) {
        state.weights[m] *= meanAmp / Math.max(amps[m], 1e-9);
        wSum += state.weights[m];
      }
      const invW = M / Math.max(wSum, 1e-12);
      for (let m = 0; m < M; m++) state.weights[m] *= invW;
    } else {
      state.weights.fill(1.0);
    }

    // 4. Enforce target amplitude constraint in focal plane (preserving phase)
    state.re.fill(0);
    state.im.fill(0);
    for (let m = 0; m < M; m++) {
      const idx = trapPix[m].idx;
      const w = state.weights[m];
      state.re[idx] += w * Math.cos(phis[m]);
      state.im[idx] += w * Math.sin(phis[m]);
    }

    // 5. Back-propagate to SLM plane & extract phase
    centeredFft2d(state.re, state.im, N, true, state.rowRe, state.rowIm);
    for (let i = 0; i < N * N; i++) {
      state.phase[i] = Math.atan2(state.im[i], state.re[i]);
    }

    state.curIter += 1;
    evaluateFocalPlane();
    recordHistory();
  }

  function evaluateFocalPlane() {
    const N = state.N;
    const N2 = N * N;
    const bits = state.quantBits;
    const eta0 = Math.max(0, Math.min(0.5, state.zeroOrderPct / 100));
    const cMod = Math.sqrt(1 - eta0);
    const cZero = Math.sqrt(eta0);

    for (let i = 0; i < N2; i++) {
      const p = quantizePhase(state.phase[i], bits);
      const a = state.ampIn[i];
      state.re[i] = a * (cMod * Math.cos(p) + cZero);
      state.im[i] = a * (cMod * Math.sin(p));
    }
    centeredFft2d(state.re, state.im, N, false, state.rowRe, state.rowIm);

    let totalPower = 0;
    for (let i = 0; i < N2; i++) {
      const I = state.re[i] * state.re[i] + state.im[i] * state.im[i];
      state.focalInt[i] = I;
      totalPower += I;
    }

    const M = state.traps.length;
    if (M === 0 || totalPower <= 0) {
      state.metrics = { uniformity: 0, cv: 0, eff: 0, zeroGhost: 0, minMax: 0 };
      return;
    }

    const trapPix = state.traps.map(trapToPixel);
    const trapInt = new Float64Array(M);
    let sumTrapPeak = 0;
    let sumTrapWin = 0;
    let minI = Infinity, maxI = -Infinity;
    let hasTrapAtDC = false;
    const half = N >> 1;

    for (let m = 0; m < M; m++) {
      const { px, py, idx } = trapPix[m];
      const Ip = state.focalInt[idx];
      trapInt[m] = Ip;
      sumTrapPeak += Ip;
      if (Ip < minI) minI = Ip;
      if (Ip > maxI) maxI = Ip;
      if (Math.abs(px - half) <= 1 && Math.abs(py - half) <= 1) hasTrapAtDC = true;
      // Integrate 3x3 neighborhood around each trap for physical diffraction efficiency
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const x = px + dx, y = py + dy;
          if (x >= 0 && x < N && y >= 0 && y < N) sumTrapWin += state.focalInt[y * N + x];
        }
      }
    }

    const meanI = sumTrapPeak / M;
    let varI = 0;
    for (let m = 0; m < M; m++) {
      const d = trapInt[m] - meanI;
      varI += d * d;
    }
    const stdI = Math.sqrt(varI / M);
    const cv = meanI > 0 ? (stdI / meanI) * 100 : 0;
    const uniformity = (maxI + minI) > 0 ? (1 - (maxI - minI) / (maxI + minI)) * 100 : 0;
    const minMax = maxI > 0 ? (minI / maxI) * 100 : 0;
    const eff = Math.min(100, (sumTrapWin / totalPower) * 100);

    // Zeroth-order ghost power in central 3x3 DC patch
    let dcPower = 0;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        dcPower += state.focalInt[(half + dy) * N + (half + dx)];
      }
    }
    const zeroGhost = hasTrapAtDC ? 0 : (dcPower / totalPower) * 100;

    state.metrics = { uniformity, cv, eff, zeroGhost, minMax };
  }

  function recordHistory() {
    state.history.push({
      iter: state.curIter,
      uniformity: state.metrics.uniformity,
      eff: state.metrics.eff,
      cv: state.metrics.cv
    });
  }

  function runFullWGS() {
    resetSolver();
    for (let k = 0; k < state.maxIter; k++) {
      stepSolver();
    }
    renderAll();
  }

  // ── Rendering ────────────────────────────────────────────────────────────
  function renderTargetCanvas() {
    if (!cvsTarget) return;
    const W = cvsTarget.width, H = cvsTarget.height;
    const ctx = cvsTarget.getContext('2d');
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

    ctx.fillStyle = isDark ? '#0b1020' : '#f8f5ec';
    ctx.fillRect(0, 0, W, H);

    // Subtle coordinate grid
    ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(100,116,139,0.16)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 8; i++) {
      const p = (i * W) / 8;
      ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, H); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(W, p); ctx.stroke();
    }

    // Center crosshair (0th order optical axis)
    ctx.strokeStyle = isDark ? 'rgba(248,113,113,0.45)' : 'rgba(220,38,38,0.4)';
    ctx.setLineDash([4, 3]);
    ctx.beginPath(); ctx.moveTo(W / 2, 0); ctx.lineTo(W / 2, H); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, H / 2); ctx.lineTo(W, H / 2); ctx.stroke();
    ctx.setLineDash([]);

    // Label 0th order
    ctx.fillStyle = isDark ? 'rgba(248,113,113,0.75)' : 'rgba(185,28,28,0.75)';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText('0th order', W / 2 + 5, H / 2 - 5);

    // Draw target traps
    state.traps.forEach((pt, idx) => {
      const cx = (pt.x + 0.5) * W;
      const cy = (pt.y + 0.5) * H;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 12);
      g.addColorStop(0, 'rgba(245,158,11,0.55)');
      g.addColorStop(1, 'rgba(245,158,11,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, 12, 0, 2 * Math.PI); ctx.fill();

      ctx.fillStyle = '#f59e0b';
      ctx.beginPath(); ctx.arc(cx, cy, 3.6, 0, 2 * Math.PI); ctx.fill();
      ctx.strokeStyle = isDark ? '#fff7ed' : '#78350f';
      ctx.lineWidth = 1;
      ctx.stroke();

      if (state.traps.length <= 24) {
        ctx.fillStyle = isDark ? 'rgba(226,232,240,0.7)' : 'rgba(51,65,85,0.75)';
        ctx.font = '9px "JetBrains Mono", monospace';
        ctx.fillText(String(idx + 1), cx + 5, cy - 4);
      }
    });
  }

  function renderPhaseCanvas() {
    if (!cvsPhase) return;
    const N = state.N;
    const off = document.createElement('canvas');
    off.width = N; off.height = N;
    const octx = off.getContext('2d');
    const img = octx.createImageData(N, N);
    const bits = state.quantBits;
    const half = N / 2;

    for (let y = 0; y < N; y++) {
      const ny = (y - half + 0.5) / half;
      for (let x = 0; x < N; x++) {
        const nx = (x - half + 0.5) / half;
        const i = y * N + x;
        const k = i * 4;
        if (nx * nx + ny * ny > 1.0) {
          img.data[k] = 15; img.data[k + 1] = 20; img.data[k + 2] = 30; img.data[k + 3] = 255;
        } else {
          const p = quantizePhase(state.phase[i], bits);
          const norm = (((p % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI);
          const rgb = phaseColor(norm);
          img.data[k] = rgb[0]; img.data[k + 1] = rgb[1]; img.data[k + 2] = rgb[2]; img.data[k + 3] = 255;
        }
      }
    }
    octx.putImageData(img, 0, 0);

    const ctx = cvsPhase.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, cvsPhase.width, cvsPhase.height);
    ctx.drawImage(off, 0, 0, cvsPhase.width, cvsPhase.height);
  }

  function renderFocalCanvas() {
    if (!cvsFocal) return;
    const N = state.N;
    const off = document.createElement('canvas');
    off.width = N; off.height = N;
    const octx = off.getContext('2d');
    const img = octx.createImageData(N, N);

    let maxI = 0;
    for (let i = 0; i < N * N; i++) {
      if (state.focalInt[i] > maxI) maxI = state.focalInt[i];
    }
    if (maxI <= 0) maxI = 1;

    for (let i = 0; i < N * N; i++) {
      const rel = state.focalInt[i] / maxI;
      let v = rel;
      if (state.scaleMode === 'sqrt') v = Math.sqrt(rel);
      else if (state.scaleMode === 'log') v = Math.log10(1 + 999 * rel) / 3;
      const rgb = infernoColor(v);
      const k = i * 4;
      img.data[k] = rgb[0]; img.data[k + 1] = rgb[1]; img.data[k + 2] = rgb[2]; img.data[k + 3] = 255;
    }
    octx.putImageData(img, 0, 0);

    const ctx = cvsFocal.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.clearRect(0, 0, cvsFocal.width, cvsFocal.height);
    ctx.drawImage(off, 0, 0, cvsFocal.width, cvsFocal.height);

    // Subtle target rings overlay
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1;
    state.traps.forEach(pt => {
      const cx = (pt.x + 0.5) * cvsFocal.width;
      const cy = (pt.y + 0.5) * cvsFocal.height;
      ctx.beginPath();
      ctx.arc(cx, cy, 5, 0, 2 * Math.PI);
      ctx.stroke();
    });
  }

  function updateMetricsUI() {
    const m = state.metrics;
    const elCount = document.getElementById('m-traps');
    const elUnif  = document.getElementById('m-unif');
    const elCv    = document.getElementById('m-cv');
    const elEff   = document.getElementById('m-eff');
    const elZero  = document.getElementById('m-zero');
    const elIter  = document.getElementById('m-iter');
    const elPitch = document.getElementById('m-pitch');
    const elFov   = document.getElementById('m-fov');

    if (elCount) elCount.textContent = String(state.traps.length);
    if (elUnif)  elUnif.textContent  = state.traps.length ? m.uniformity.toFixed(1) + '%' : '—';
    if (elCv)    elCv.textContent    = state.traps.length ? m.cv.toFixed(1) + '%' : '—';
    if (elEff)   elEff.textContent   = state.traps.length ? m.eff.toFixed(1) + '%' : '—';
    if (elZero)  elZero.textContent  = m.zeroGhost.toFixed(1) + '%';
    if (elIter)  elIter.textContent  = String(state.curIter);

    // Physical focal-plane pitch Δx = λ f / (N p_SLM) and FOV = λ f / p_SLM
    const lamM = state.wlNm * 1e-9;
    const fM   = state.fObjMm * 1e-3;
    const pM   = state.pitchUm * 1e-6;
    const fovUm = (lamM * fM / pM) * 1e6;
    const dxUm  = fovUm / state.N;
    if (elPitch) elPitch.textContent = dxUm.toFixed(2) + ' μm';
    if (elFov)   elFov.textContent   = fovUm.toFixed(0) + ' μm';

    const badge = document.getElementById('slm-status-badge');
    if (badge) {
      if (state.traps.length === 0) {
        badge.className = 'badge badge-caution';
        badge.textContent = 'Click the Target Traps canvas to place optical tweezers, or choose a preset.';
      } else if (m.uniformity >= 95 && m.zeroGhost < 8) {
        badge.className = 'badge badge-ok';
        badge.textContent = `✓ High-uniformity hologram (${m.uniformity.toFixed(1)}%, σ/Ī = ${m.cv.toFixed(1)}%) — ready for neutral-atom loading`;
      } else if (m.zeroGhost >= 8) {
        badge.className = 'badge badge-warn';
        badge.textContent = `⚠ Strong 0th-order ghost (${m.zeroGhost.toFixed(1)}% power) — shift array off-axis or block DC in intermediate Fourier plane`;
      } else {
        badge.className = 'badge badge-caution';
        badge.textContent = `Uniformity ${m.uniformity.toFixed(1)}% — switch to Weighted GS or add more iterations to equalize trap depths`;
      }
    }
  }

  function renderConvergenceChart() {
    if (!chartEl || !window.Chart) return;
    const labels = state.history.map(h => h.iter);
    const unif   = state.history.map(h => +h.uniformity.toFixed(2));
    const eff    = state.history.map(h => +h.eff.toFixed(2));
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const tickCol = isDark ? '#94a3b8' : '#5c503c';
    const gridCol = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(100,116,139,0.14)';

    if (convChart) convChart.destroy();
    convChart = new Chart(chartEl.getContext('2d'), {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Trap Uniformity (%)',
            data: unif,
            borderColor: '#0ea5e9',
            backgroundColor: 'rgba(14,165,233,0.12)',
            fill: true,
            tension: 0.25,
            pointRadius: 2
          },
          {
            label: 'Diffraction Efficiency η (%)',
            data: eff,
            borderColor: '#f59e0b',
            backgroundColor: 'transparent',
            borderDash: [5, 3],
            tension: 0.25,
            pointRadius: 2
          }
        ]
      },
      options: {
        responsive: true,
        animation: false,
        interaction: { mode: 'index', intersect: false },
        plugins: { legend: { labels: { color: tickCol, font: { size: 11 } } } },
        scales: {
          x: {
            title: { display: true, text: 'WGS / GS Iteration', color: tickCol, font: { size: 11 } },
            ticks: { color: tickCol },
            grid: { color: gridCol }
          },
          y: {
            min: 0, max: 100,
            title: { display: true, text: 'Percent (%)', color: tickCol, font: { size: 11 } },
            ticks: { color: tickCol },
            grid: { color: gridCol }
          }
        }
      }
    });
  }

  function renderAll() {
    renderTargetCanvas();
    renderPhaseCanvas();
    renderFocalCanvas();
    updateMetricsUI();
    renderConvergenceChart();
  }

  // ── Export 8-bit Grayscale Phase Mask PNG (0..255 = 0..2π) ──────────────
  function exportGrayscalePhasePNG() {
    const N = state.N;
    const c = document.createElement('canvas');
    c.width = N; c.height = N;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(N, N);
    const bits = state.quantBits;
    for (let i = 0; i < N * N; i++) {
      const p = quantizePhase(state.phase[i], bits);
      const norm = (((p % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)) / (2 * Math.PI);
      const g = Math.max(0, Math.min(255, Math.round(norm * 255)));
      const k = i * 4;
      img.data[k] = g; img.data[k + 1] = g; img.data[k + 2] = g; img.data[k + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const a = document.createElement('a');
    a.download = `slm-phase-mask-${N}x${N}-${state.traps.length}traps.png`;
    a.href = c.toDataURL('image/png');
    a.click();
  }

  // ── Canvas Interaction (Add / Remove Traps) ──────────────────────────────
  if (cvsTarget) {
    cvsTarget.addEventListener('click', function (ev) {
      const rect = cvsTarget.getBoundingClientRect();
      const x = (ev.clientX - rect.left) / rect.width - 0.5;
      const y = (ev.clientY - rect.top) / rect.height - 0.5;
      if (Math.abs(x) > 0.45 || Math.abs(y) > 0.45) return;

      // If clicking near an existing trap (or holding Shift), remove it
      let hit = -1, bestD = 0.032;
      state.traps.forEach((pt, idx) => {
        const d = Math.hypot(pt.x - x, pt.y - y);
        if (d < bestD) { bestD = d; hit = idx; }
      });
      if (hit >= 0) {
        state.traps.splice(hit, 1);
      } else if (!ev.shiftKey) {
        state.traps.push({ x, y });
      }
      runFullWGS();
    });

    cvsTarget.addEventListener('contextmenu', function (ev) {
      ev.preventDefault();
      const rect = cvsTarget.getBoundingClientRect();
      const x = (ev.clientX - rect.left) / rect.width - 0.5;
      const y = (ev.clientY - rect.top) / rect.height - 0.5;
      let hit = -1, bestD = 0.05;
      state.traps.forEach((pt, idx) => {
        const d = Math.hypot(pt.x - x, pt.y - y);
        if (d < bestD) { bestD = d; hit = idx; }
      });
      if (hit >= 0) {
        state.traps.splice(hit, 1);
        runFullWGS();
      }
    });
  }

  // ── Wire UI Controls ─────────────────────────────────────────────────────
  function bindControls() {
    document.querySelectorAll('[data-slm-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        const p = btn.getAttribute('data-slm-preset');
        state.traps = p === 'clear' ? [] : getPresetTraps(p);
        document.querySelectorAll('[data-slm-preset]').forEach(b => b.classList.toggle('is-active', b === btn));
        runFullWGS();
      });
    });

    const selAlgo = document.getElementById('slm-algo');
    if (selAlgo) selAlgo.addEventListener('change', () => { state.algo = selAlgo.value; runFullWGS(); });

    const selN = document.getElementById('slm-grid');
    if (selN) selN.addEventListener('change', () => {
      state.N = parseInt(selN.value, 10) || 128;
      allocateBuffers();
      runFullWGS();
    });

    const slIter = document.getElementById('slm-iter');
    if (slIter) slIter.addEventListener('input', () => {
      state.maxIter = parseInt(slIter.value, 10);
      document.getElementById('slm-iter-v').textContent = String(state.maxIter);
      runFullWGS();
    });

    const slWaist = document.getElementById('slm-waist');
    if (slWaist) slWaist.addEventListener('input', () => {
      state.waistRatio = parseFloat(slWaist.value);
      document.getElementById('slm-waist-v').textContent = state.waistRatio.toFixed(2);
      buildIncidentBeam();
      runFullWGS();
    });

    const slZero = document.getElementById('slm-zero');
    if (slZero) slZero.addEventListener('input', () => {
      state.zeroOrderPct = parseFloat(slZero.value);
      document.getElementById('slm-zero-v').textContent = state.zeroOrderPct.toFixed(0) + '%';
      evaluateFocalPlane();
      renderFocalCanvas();
      updateMetricsUI();
    });

    const selQuant = document.getElementById('slm-quant');
    if (selQuant) selQuant.addEventListener('change', () => {
      state.quantBits = parseInt(selQuant.value, 10);
      runFullWGS();
    });

    const selScale = document.getElementById('slm-scale');
    if (selScale) selScale.addEventListener('change', () => {
      state.scaleMode = selScale.value;
      renderFocalCanvas();
    });

    const inWl = document.getElementById('slm-wl');
    const inF  = document.getElementById('slm-fobj');
    const inP  = document.getElementById('slm-pitch');
    [inWl, inF, inP].forEach(el => {
      if (!el) return;
      el.addEventListener('input', () => {
        state.wlNm    = Math.max(200, parseFloat(inWl.value) || 852);
        state.fObjMm  = Math.max(1, parseFloat(inF.value) || 20);
        state.pitchUm = Math.max(1, parseFloat(inP.value) || 8.0);
        updateMetricsUI();
      });
    });

    const btnRun = document.getElementById('slm-run-btn');
    if (btnRun) btnRun.addEventListener('click', runFullWGS);

    const btnStep = document.getElementById('slm-step-btn');
    if (btnStep) btnStep.addEventListener('click', () => { stepSolver(); renderAll(); });

    const btnReset = document.getElementById('slm-reset-btn');
    if (btnReset) btnReset.addEventListener('click', () => { resetSolver(); renderAll(); });

    const btnExport = document.getElementById('slm-export-png');
    if (btnExport) btnExport.addEventListener('click', exportGrayscalePhasePNG);

    // Re-render on theme toggle
    const obs = new MutationObserver(() => {
      renderTargetCanvas();
      renderConvergenceChart();
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  // Expose pure solver for automated physics checks if needed
  window.AMOSlmHologram = { state, runFullWGS, stepSolver, resetSolver, getPresetTraps };

  // Initialize
  allocateBuffers();
  bindControls();
  runFullWGS();
})();
