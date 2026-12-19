/* ==========================================================================
   AMO Toolkit — 2D Optical Bench & Gaussian Beam-Path Builder (ABCD Matrices)
   Live complex q-parameter propagation, aperture clipping & AOM rise-time
   diagnostics, interactive optic editor, and publication-ready white-bg
   wavelength-color-coded 2D SVG / PNG schematic export.
   ========================================================================== */
(function () {
  'use strict';

  // ── Wavelength to AMO Color Mapping ──────────────────────────────────────
  function wavelengthColor(nm) {
    if (nm < 415) return { hex: '#7c3aed', name: 'Violet (UV/Yb)' };
    if (nm < 445) return { hex: '#6366f1', name: 'Indigo (Rydberg)' };
    if (nm < 495) return { hex: '#2563eb', name: 'Blue (Sr/Ca)' };
    if (nm < 570) return { hex: '#16a34a', name: 'Green (532/556)' };
    if (nm < 610) return { hex: '#d97706', name: 'Amber (Na D2)' };
    if (nm < 700) return { hex: '#dc2626', name: 'Red (Li/Sr clock)' };
    if (nm < 810) return { hex: '#b91c1c', name: 'Deep Red (Rb 780)' };
    if (nm < 900) return { hex: '#991b1b', name: 'Crimson (Cs 852)' };
    return { hex: '#be185d', name: 'NIR (1064 nm)' };
  }

  function hexToRgba(hex, alpha) {
    const h = hex.replace('#', '');
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  // ── Complex arithmetic helpers for q = re + i*im ─────────────────────────
  function cDiv(ar, ai, br, bi) {
    const d = br * br + bi * bi;
    return [(ar * br + ai * bi) / d, (ai * br - ar * bi) / d];
  }

  function qToBeam(qr, qi, lamMm, M2) {
    // 1/q = 1/R - i * (M2 * lam) / (pi * w^2)
    const [invRe, invIm] = cDiv(1, 0, qr, qi);
    const w2 = -(M2 * lamMm) / (Math.PI * Math.min(invIm, -1e-18));
    const w = Math.sqrt(Math.max(0, w2));
    const R = Math.abs(invRe) > 1e-12 ? 1 / invRe : Infinity;
    return { w, R };
  }

  function applyABCD(qr, qi, A, B, C, D) {
    const numRe = A * qr + B;
    const numIm = A * qi;
    const denRe = C * qr + D;
    const denIm = C * qi;
    return cDiv(numRe, numIm, denRe, denIm);
  }

  // ── Presets ──────────────────────────────────────────────────────────────
  const PRESETS = {
    slm4f: {
      name: 'SLM-to-Objective 4f Tweezer Path',
      wlNm: 852,
      w0Mm: 2.0,
      M2: 1.05,
      benchLenMm: 1260,
      elements: [
        { id: 'e1', type: 'lens', label: 'L1 (Relay)', z: 200, f: 200, D: 25.4 },
        { id: 'e2', type: 'iris', label: '0th-Order Filter', z: 400, D: 12.0 },
        { id: 'e3', type: 'lens', label: 'L2 (2× Expand)', z: 800, f: 400, D: 50.8 },
        { id: 'e4', type: 'objective', label: 'High-NA Obj', z: 1200, f: 20, D: 22.0 }
      ]
    },
    telescope3x: {
      name: '3× Keplerian 4f Beam Expander',
      wlNm: 780,
      w0Mm: 1.0,
      M2: 1.0,
      benchLenMm: 420,
      elements: [
        { id: 'e1', type: 'lens', label: 'L1 (f=50)', z: 80, f: 50, D: 25.4 },
        { id: 'e2', type: 'lens', label: 'L2 (f=150)', z: 280, f: 150, D: 25.4 },
        { id: 'e3', type: 'iris', label: 'Output Iris', z: 380, D: 18.0 }
      ]
    },
    aomRelay: {
      name: 'Single/Double-Pass AOM Relay',
      wlNm: 780,
      w0Mm: 0.9,
      M2: 1.05,
      benchLenMm: 520,
      elements: [
        { id: 'e1', type: 'pbs', label: 'λ/2 + PBS', z: 60, D: 12.7, hwpDeg: 10 },
        { id: 'e2', type: 'lens', label: 'L1 (Focus)', z: 140, f: 150, D: 25.4 },
        { id: 'e3', type: 'aom', label: 'TeO₂ AOM', z: 290, D: 2.0, vs: 4200 },
        { id: 'e4', type: 'lens', label: 'L2 (Collim.)', z: 440, f: 150, D: 25.4 }
      ]
    },
    cavityMatch: {
      name: 'Fiber-to-Cavity Mode Matching (Sr 461 nm)',
      wlNm: 461,
      w0Mm: 0.55,
      M2: 1.05,
      benchLenMm: 560,
      elements: [
        { id: 'e1', type: 'lens', label: 'L1 (Match 1)', z: 110, f: 100, D: 25.4 },
        { id: 'e2', type: 'lens', label: 'L2 (Match 2)', z: 330, f: 200, D: 25.4 },
        { id: 'e3', type: 'mirror', label: 'Cavity IC', z: 510, f: 1000, D: 12.7 }
      ]
    }
  };

  let nextIdCounter = 20;

  const state = {
    presetKey: 'slm4f',
    wlNm: 852,
    w0Mm: 2.0,
    M2: 1.05,
    benchLenMm: 1260,
    elements: [],
    selectedId: null,
    trace: null
  };

  function cloneElements(list) {
    return list.map(e => Object.assign({}, e));
  }

  function loadPreset(key) {
    const p = PRESETS[key] || PRESETS.slm4f;
    state.presetKey = key;
    state.wlNm = p.wlNm;
    state.w0Mm = p.w0Mm;
    state.M2 = p.M2;
    state.benchLenMm = p.benchLenMm;
    state.elements = cloneElements(p.elements);
    state.selectedId = state.elements.length ? state.elements[0].id : null;
    syncGlobalInputs();
    recomputeAndRender();
  }

  // ── Core ABCD Ray/Gaussian Propagation Engine ────────────────────────────
  function propagateBench() {
    const lamMm = state.wlNm * 1e-6;
    const M2 = Math.max(1.0, state.M2);
    const w0 = Math.max(0.02, state.w0Mm);
    const zR0 = (Math.PI * w0 * w0) / (M2 * lamMm);

    // Sort elements by z ascending
    const sorted = state.elements.slice().sort((a, b) => a.z - b.z);
    const maxZ = Math.max(state.benchLenMm, sorted.length ? sorted[sorted.length - 1].z + 60 : 400);

    let qr = 0;
    let qi = zR0;
    let curZ = 0;
    let totalTransmission = 1.0;
    let powerFraction = 1.0;

    const samples = []; // { z, w }
    const waists = [];  // { z, w0, zR }
    const elemReports = []; // per-element diagnostics
    const warnings = [];

    function sampleSegment(zStart, zEnd, q0r, q0i) {
      const len = zEnd - zStart;
      if (len <= 0) return;
      const steps = Math.max(12, Math.min(180, Math.round(len / 4)));
      for (let i = 0; i <= steps; i++) {
        const dz = (len * i) / steps;
        const { w } = qToBeam(q0r + dz, q0i, lamMm, M2);
        samples.push({ z: zStart + dz, w });
      }
      // Check if an internal waist lies within (zStart, zEnd]
      const zWaistRel = -q0r;
      if (zWaistRel > 1e-4 && zWaistRel <= len) {
        const wLocal = Math.sqrt((M2 * lamMm * q0i) / Math.PI);
        waists.push({ z: zStart + zWaistRel, w0: wLocal, zR: q0i });
      }
    }

    for (const el of sorted) {
      const zEl = Math.max(curZ, el.z);
      const dz = zEl - curZ;
      sampleSegment(curZ, zEl, qr, qi);
      qr += dz;
      curZ = zEl;

      const beamAtEl = qToBeam(qr, qi, lamMm, M2);
      const wAtEl = beamAtEl.w;
      const D = Math.max(0.2, el.D || 25.4);
      const a = D / 2;
      const ratio = a / Math.max(wAtEl, 1e-9);
      const clipLoss = Math.exp(-2 * ratio * ratio);
      const trans = 1 - clipLoss;
      totalTransmission *= trans;

      const rep = {
        el,
        z: zEl,
        w: wAtEl,
        clipPct: clipLoss * 100,
        aomRiseNs: null,
        pbsTransPct: null
      };

      if (ratio < 1.5) {
        warnings.push(`${el.label} clips ${(clipLoss * 100).toFixed(1)}% (w=${wAtEl.toFixed(2)} mm vs a=${a.toFixed(1)} mm)`);
      }

      if (el.type === 'lens' || el.type === 'mirror' || el.type === 'objective') {
        const f = Math.abs(el.f) < 1e-3 ? 100 : el.f;
        [qr, qi] = applyABCD(qr, qi, 1, 0, -1 / f, 1);
      } else if (el.type === 'aom') {
        const vs = el.vs || 4200; // m/s
        const dMeters = 2 * wAtEl * 1e-3;
        rep.aomRiseNs = (0.65 * dMeters / vs) * 1e9;
      } else if (el.type === 'pbs') {
        const rad = ((el.hwpDeg || 0) * Math.PI) / 180;
        const tPbs = Math.pow(Math.cos(2 * rad), 2);
        rep.pbsTransPct = tPbs * 100;
        powerFraction *= tPbs;
      }

      elemReports.push(rep);
    }

    // Final free-space propagation to maxZ
    sampleSegment(curZ, maxZ, qr, qi);
    const endBeam = qToBeam(qr + (maxZ - curZ), qi, lamMm, M2);

    // Find tightest waist across the entire path
    let minWaist = { z: 0, w0, zR: zR0 };
    for (const wt of waists) {
      if (wt.w0 < minWaist.w0) minWaist = wt;
    }

    // Effective NA at tightest waist: NA_eff ≈ λ / (π w0)
    const naEff = (M2 * lamMm) / (Math.PI * Math.max(minWaist.w0, 1e-6));

    // Max beam radius for vertical scaling
    let maxW = w0;
    for (const s of samples) {
      if (s.w > maxW && Number.isFinite(s.w)) maxW = s.w;
    }

    return {
      maxZ,
      samples,
      waists,
      elemReports,
      endBeam,
      minWaist,
      naEff,
      totalClipPct: (1 - totalTransmission) * 100,
      powerFractionPct: powerFraction * totalTransmission * 100,
      warnings,
      maxW: Math.min(maxW, 45)
    };
  }

  // ── Canvas Renderer (Interactive 2D Optical Bench) ───────────────────────
  const cvs = document.getElementById('bench-cvs');
  let hitRegions = [];

  function drawBenchCanvas() {
    if (!cvs || !state.trace) return;
    const dpr = window.devicePixelRatio || 1;
    const W = cvs.clientWidth || 860;
    const H = 340;
    cvs.width = Math.round(W * dpr);
    cvs.height = Math.round(H * dpr);
    const ctx = cvs.getContext('2d');
    ctx.scale(dpr, dpr);

    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const tr = state.trace;
    const col = wavelengthColor(state.wlNm);

    // Background (clean lab table)
    ctx.fillStyle = isDark ? '#0c1322' : '#fcfbf7';
    ctx.fillRect(0, 0, W, H);

    const padL = 56, padR = 34, padT = 36, padB = 46;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const midY = padT + plotH / 2;

    const zToX = z => padL + (z / tr.maxZ) * plotW;
    const wMaxScale = Math.max(tr.maxW * 1.35, 3.0);
    const wToDy = w => Math.min(plotH * 0.48, (w / wMaxScale) * (plotH * 0.44));

    // Subtle optical breadboard hole grid
    ctx.fillStyle = isDark ? 'rgba(148,163,184,0.16)' : 'rgba(100,116,139,0.18)';
    for (let gx = padL; gx <= W - padR; gx += 28) {
      for (let gy = padT; gy <= H - padB; gy += 28) {
        ctx.beginPath(); ctx.arc(gx, gy, 1.1, 0, 2 * Math.PI); ctx.fill();
      }
    }

    // Optical axis
    ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.35)' : 'rgba(71,85,105,0.35)';
    ctx.setLineDash([6, 4]);
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(padL, midY); ctx.lineTo(W - padR, midY); ctx.stroke();
    ctx.setLineDash([]);

    // Gaussian 1/e² beam envelope
    if (tr.samples.length > 1) {
      ctx.beginPath();
      ctx.moveTo(zToX(tr.samples[0].z), midY - wToDy(tr.samples[0].w));
      for (let i = 1; i < tr.samples.length; i++) {
        ctx.lineTo(zToX(tr.samples[i].z), midY - wToDy(tr.samples[i].w));
      }
      for (let i = tr.samples.length - 1; i >= 0; i--) {
        ctx.lineTo(zToX(tr.samples[i].z), midY + wToDy(tr.samples[i].w));
      }
      ctx.closePath();
      ctx.fillStyle = hexToRgba(col.hex, isDark ? 0.24 : 0.18);
      ctx.fill();

      // Top & bottom beam edges
      ctx.strokeStyle = col.hex;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      tr.samples.forEach((s, i) => {
        const x = zToX(s.z), y = midY - wToDy(s.w);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();

      ctx.beginPath();
      tr.samples.forEach((s, i) => {
        const x = zToX(s.z), y = midY + wToDy(s.w);
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      });
      ctx.stroke();
    }

    // Source (Fiber Collimator) at z = 0
    ctx.fillStyle = isDark ? '#334155' : '#475569';
    ctx.fillRect(padL - 22, midY - 14, 22, 28);
    ctx.fillStyle = col.hex;
    ctx.fillRect(padL - 3, midY - 10, 3, 20);
    ctx.fillStyle = isDark ? '#e2e8f0' : '#1e293b';
    ctx.font = '600 10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('Fiber', padL - 11, midY - 20);
    ctx.fillText(`${state.wlNm}nm`, padL - 11, midY + 26);

    // Draw optical elements & record hit regions
    hitRegions = [];
    tr.elemReports.forEach(rep => {
      const el = rep.el;
      const x = zToX(el.z);
      const isSel = el.id === state.selectedId;
      const halfH = Math.max(26, Math.min(plotH * 0.45, wToDy((el.D || 25.4) / 2)));
      hitRegions.push({ id: el.id, x, yMin: padT, yMax: H - padB });

      if (isSel) {
        ctx.fillStyle = isDark ? 'rgba(56,189,248,0.12)' : 'rgba(2,132,199,0.09)';
        ctx.fillRect(x - 16, padT - 4, 32, plotH + 8);
      }

      const strokeCol = rep.clipPct > 1.5
        ? '#ef4444'
        : (isSel ? '#0284c7' : (isDark ? '#cbd5e1' : '#0f172a'));

      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = isSel ? 2.4 : 1.7;

      if (el.type === 'lens') {
        const convex = (el.f || 100) > 0;
        const bulge = convex ? 7 : -5;
        ctx.beginPath();
        ctx.moveTo(x, midY - halfH);
        ctx.quadraticCurveTo(x + bulge, midY, x, midY + halfH);
        ctx.quadraticCurveTo(x - bulge, midY, x, midY - halfH);
        ctx.fillStyle = isDark ? 'rgba(56,189,248,0.16)' : 'rgba(14,165,233,0.14)';
        ctx.fill();
        ctx.stroke();
      } else if (el.type === 'mirror') {
        ctx.beginPath();
        ctx.moveTo(x, midY - halfH);
        ctx.quadraticCurveTo(x + 6, midY, x, midY + halfH);
        ctx.stroke();
        // Hatching on back of mirror
        ctx.lineWidth = 1;
        for (let hy = midY - halfH + 4; hy < midY + halfH; hy += 7) {
          ctx.beginPath(); ctx.moveTo(x + 3, hy); ctx.lineTo(x + 9, hy - 4); ctx.stroke();
        }
      } else if (el.type === 'aom') {
        const bw = 20, bh = Math.max(24, halfH * 0.75);
        ctx.fillStyle = isDark ? 'rgba(245,158,11,0.2)' : 'rgba(245,158,11,0.18)';
        ctx.fillRect(x - bw / 2, midY - bh, bw, bh * 2);
        ctx.strokeRect(x - bw / 2, midY - bh, bw, bh * 2);
        // Acoustic piezo top cap
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(x - bw / 2 + 2, midY - bh - 5, bw - 4, 5);
      } else if (el.type === 'iris') {
        const gap = Math.max(5, Math.min(plotH * 0.42, wToDy((el.D || 10) / 2)));
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x, padT + 4); ctx.lineTo(x, midY - gap);
        ctx.moveTo(x, midY + gap); ctx.lineTo(x, H - padB - 4);
        ctx.stroke();
      } else if (el.type === 'pbs') {
        const s = 16;
        ctx.fillStyle = isDark ? 'rgba(168,85,247,0.16)' : 'rgba(147,51,234,0.12)';
        ctx.fillRect(x - s, midY - s, s * 2, s * 2);
        ctx.strokeRect(x - s, midY - s, s * 2, s * 2);
        ctx.beginPath(); ctx.moveTo(x - s, midY - s); ctx.lineTo(x + s, midY + s); ctx.stroke();
      } else if (el.type === 'objective') {
        const bw = 22, bh = Math.max(26, halfH * 0.85);
        ctx.fillStyle = isDark ? 'rgba(45,212,191,0.18)' : 'rgba(15,118,110,0.14)';
        ctx.beginPath();
        ctx.moveTo(x - bw / 2, midY - bh);
        ctx.lineTo(x + bw / 2, midY - bh * 0.7);
        ctx.lineTo(x + bw / 2, midY + bh * 0.7);
        ctx.lineTo(x - bw / 2, midY + bh);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // Labels
      ctx.fillStyle = isSel ? '#0284c7' : (isDark ? '#f1f5f9' : '#0f172a');
      ctx.font = '600 10.5px "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(el.label, x, padT - 12);

      ctx.fillStyle = isDark ? '#94a3b8' : '#475569';
      ctx.font = '10px "JetBrains Mono", monospace';
      const sub = (el.type === 'lens' || el.type === 'mirror' || el.type === 'objective')
        ? `f=${el.f}mm`
        : (el.type === 'aom' ? `${rep.aomRiseNs ? rep.aomRiseNs.toFixed(0) : '—'}ns` : `Ø${el.D}mm`);
      ctx.fillText(sub, x, H - padB + 15);
    });

    // Waist markers
    tr.waists.forEach(wt => {
      const x = zToX(wt.z);
      ctx.fillStyle = col.hex;
      ctx.beginPath(); ctx.arc(x, midY, 3.2, 0, 2 * Math.PI); ctx.fill();
      ctx.font = '600 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      const wTxt = wt.w0 < 0.05 ? `${(wt.w0 * 1000).toFixed(1)}μm` : `${wt.w0.toFixed(2)}mm`;
      ctx.fillText(`w₀=${wTxt}`, x, midY + 18);
    });

    // Z axis ruler
    ctx.strokeStyle = isDark ? 'rgba(148,163,184,0.35)' : 'rgba(71,85,105,0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(padL, H - 18); ctx.lineTo(W - padR, H - 18); ctx.stroke();
    ctx.fillStyle = isDark ? '#94a3b8' : '#475569';
    ctx.font = '9.5px "JetBrains Mono", monospace';
    const nTicks = 6;
    for (let i = 0; i <= nTicks; i++) {
      const zVal = Math.round((tr.maxZ * i) / nTicks);
      const tx = zToX(zVal);
      ctx.beginPath(); ctx.moveTo(tx, H - 21); ctx.lineTo(tx, H - 15); ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillText(`${zVal} mm`, tx, H - 5);
    }
  }

  // ── Publication-Ready White-Background 2D SVG Schematic Generator ────────
  function buildCleanSchematicSVG() {
    const tr = state.trace;
    const col = wavelengthColor(state.wlNm);
    const W = 1200, H = 440;
    const padL = 95, padR = 65, padT = 82, padB = 82;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const midY = padT + plotH / 2;

    const zToX = z => padL + (z / tr.maxZ) * plotW;
    const wMaxScale = Math.max(tr.maxW * 1.35, 3.0);
    const wToDy = w => Math.min(plotH * 0.46, (w / wMaxScale) * (plotH * 0.42));

    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

    // Beam envelope SVG path
    let topPts = '', botPts = '';
    tr.samples.forEach((s, i) => {
      const x = zToX(s.z).toFixed(1);
      const yT = (midY - wToDy(s.w)).toFixed(1);
      const yB = (midY + wToDy(s.w)).toFixed(1);
      topPts += (i === 0 ? `M ${x} ${yT}` : ` L ${x} ${yT}`);
      botPts = ` L ${x} ${yB}` + botPts;
    });
    const beamFillPath = topPts + botPts + ' Z';
    const botStrokePath = tr.samples.map((s, i) => `${i === 0 ? 'M' : 'L'} ${zToX(s.z).toFixed(1)} ${(midY + wToDy(s.w)).toFixed(1)}`).join(' ');

    // Elements SVG markup
    let elemsSvg = '';
    tr.elemReports.forEach(rep => {
      const el = rep.el;
      const x = zToX(el.z);
      const halfH = Math.max(34, Math.min(plotH * 0.46, wToDy((el.D || 25.4) / 2)));
      const stroke = rep.clipPct > 1.5 ? '#dc2626' : '#0f172a';

      if (el.type === 'lens') {
        const b = (el.f || 100) > 0 ? 9 : -6;
        elemsSvg += `<path d="M ${x.toFixed(1)} ${(midY - halfH).toFixed(1)} Q ${(x + b).toFixed(1)} ${midY.toFixed(1)} ${x.toFixed(1)} ${(midY + halfH).toFixed(1)} Q ${(x - b).toFixed(1)} ${midY.toFixed(1)} ${x.toFixed(1)} ${(midY - halfH).toFixed(1)} Z" fill="#e0f2fe" fill-opacity="0.72" stroke="${stroke}" stroke-width="2"/>`;
      } else if (el.type === 'mirror') {
        elemsSvg += `<path d="M ${x.toFixed(1)} ${(midY - halfH).toFixed(1)} Q ${(x + 8).toFixed(1)} ${midY.toFixed(1)} ${x.toFixed(1)} ${(midY + halfH).toFixed(1)}" fill="none" stroke="${stroke}" stroke-width="2.5"/>`;
      } else if (el.type === 'aom') {
        const bw = 26, bh = Math.max(30, halfH * 0.7);
        elemsSvg += `<rect x="${(x - bw / 2).toFixed(1)}" y="${(midY - bh).toFixed(1)}" width="${bw}" height="${(bh * 2).toFixed(1)}" fill="#fef3c7" stroke="${stroke}" stroke-width="2" rx="2"/>`;
        elemsSvg += `<rect x="${(x - bw / 2 + 3).toFixed(1)}" y="${(midY - bh - 6).toFixed(1)}" width="${bw - 6}" height="6" fill="#d97706"/>`;
      } else if (el.type === 'iris') {
        const gap = Math.max(6, Math.min(plotH * 0.42, wToDy((el.D || 10) / 2)));
        elemsSvg += `<line x1="${x.toFixed(1)}" y1="${padT}" x2="${x.toFixed(1)}" y2="${(midY - gap).toFixed(1)}" stroke="${stroke}" stroke-width="3.2"/>`;
        elemsSvg += `<line x1="${x.toFixed(1)}" y1="${(midY + gap).toFixed(1)}" x2="${x.toFixed(1)}" y2="${(H - padB).toFixed(1)}" stroke="${stroke}" stroke-width="3.2"/>`;
      } else if (el.type === 'pbs') {
        const s = 20;
        elemsSvg += `<rect x="${(x - s).toFixed(1)}" y="${(midY - s).toFixed(1)}" width="${s * 2}" height="${s * 2}" fill="#f3e8ff" stroke="${stroke}" stroke-width="2"/>`;
        elemsSvg += `<line x1="${(x - s).toFixed(1)}" y1="${(midY - s).toFixed(1)}" x2="${(x + s).toFixed(1)}" y2="${(midY + s).toFixed(1)}" stroke="${stroke}" stroke-width="1.6"/>`;
      } else if (el.type === 'objective') {
        const bw = 28, bh = Math.max(32, halfH * 0.85);
        elemsSvg += `<polygon points="${(x - bw / 2).toFixed(1)},${(midY - bh).toFixed(1)} ${(x + bw / 2).toFixed(1)},${(midY - bh * 0.7).toFixed(1)} ${(x + bw / 2).toFixed(1)},${(midY + bh * 0.7).toFixed(1)} ${(x - bw / 2).toFixed(1)},${(midY + bh).toFixed(1)}" fill="#ccfbf1" stroke="${stroke}" stroke-width="2"/>`;
      }

      const spec = (el.type === 'lens' || el.type === 'mirror' || el.type === 'objective')
        ? `f = ${el.f} mm`
        : (el.type === 'aom' ? `τ ≈ ${rep.aomRiseNs ? rep.aomRiseNs.toFixed(0) : '—'} ns` : `Ø ${el.D} mm`);

      elemsSvg += `<text x="${x.toFixed(1)}" y="${(padT - 18).toFixed(1)}" text-anchor="middle" font-family="Inter, Helvetica, Arial, sans-serif" font-size="13" font-weight="600" fill="#0f172a">${esc(el.label)}</text>`;
      elemsSvg += `<text x="${x.toFixed(1)}" y="${(H - padB + 22).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11.5" fill="#334155">${esc(spec)}</text>`;
      elemsSvg += `<text x="${x.toFixed(1)}" y="${(H - padB + 37).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#64748b">z = ${el.z} mm</text>`;
    });

    // Waist callouts
    let waistsSvg = '';
    tr.waists.forEach(wt => {
      const x = zToX(wt.z);
      const wTxt = wt.w0 < 0.05 ? `${(wt.w0 * 1000).toFixed(1)} μm` : `${wt.w0.toFixed(2)} mm`;
      waistsSvg += `<circle cx="${x.toFixed(1)}" cy="${midY.toFixed(1)}" r="4" fill="${col.hex}"/>`;
      waistsSvg += `<text x="${x.toFixed(1)}" y="${(midY + 24).toFixed(1)}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="11" font-weight="600" fill="${col.hex}">w₀ = ${esc(wTxt)}</text>`;
    });

    // Z ruler ticks
    let rulerSvg = `<line x1="${padL}" y1="${H - 22}" x2="${W - padR}" y2="${H - 22}" stroke="#94a3b8" stroke-width="1"/>`;
    for (let i = 0; i <= 6; i++) {
      const zVal = Math.round((tr.maxZ * i) / 6);
      const tx = zToX(zVal).toFixed(1);
      rulerSvg += `<line x1="${tx}" y1="${H - 26}" x2="${tx}" y2="${H - 18}" stroke="#64748b" stroke-width="1"/>`;
      rulerSvg += `<text x="${tx}" y="${H - 6}" text-anchor="middle" font-family="JetBrains Mono, monospace" font-size="10.5" fill="#475569">${zVal} mm</text>`;
    }

    const title = PRESETS[state.presetKey] ? PRESETS[state.presetKey].name : 'Custom Optical Beam Path';
    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
  <rect width="${W}" height="${H}" fill="#ffffff"/>
  <!-- Header & Wavelength Legend -->
  <text x="36" y="34" font-family="Inter, Helvetica, Arial, sans-serif" font-size="16" font-weight="700" fill="#0f172a">${esc(title)}</text>
  <rect x="${W - 255}" y="16" width="220" height="26" rx="13" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1"/>
  <circle cx="${W - 237}" cy="29" r="5" fill="${col.hex}"/>
  <text x="${W - 224}" y="33" font-family="JetBrains Mono, monospace" font-size="11.5" font-weight="600" fill="#0f172a">λ = ${state.wlNm} nm · w₀,in = ${state.w0Mm} mm</text>
  <!-- Optical axis -->
  <line x1="${padL}" y1="${midY}" x2="${W - padR}" y2="${midY}" stroke="#94a3b8" stroke-width="1" stroke-dasharray="6 4"/>
  <!-- Gaussian 1/e² beam envelope -->
  <path d="${beamFillPath}" fill="${col.hex}" fill-opacity="0.16" stroke="none"/>
  <path d="${topPts}" fill="none" stroke="${col.hex}" stroke-width="2.1"/>
  <path d="${botStrokePath}" fill="none" stroke="${col.hex}" stroke-width="2.1"/>
  <!-- Fiber Collimator Source -->
  <rect x="${padL - 34}" y="${midY - 18}" width="34" height="36" rx="3" fill="#334155"/>
  <rect x="${padL - 4}" y="${midY - 13}" width="4" height="26" fill="${col.hex}"/>
  <text x="${padL - 17}" y="${midY - 26}" text-anchor="middle" font-family="Inter, Helvetica, Arial, sans-serif" font-size="12" font-weight="600" fill="#0f172a">Collimator</text>
  <!-- Optical Elements -->
  ${elemsSvg}
  <!-- Waist Callouts -->
  ${waistsSvg}
  <!-- Distance Scale -->
  ${rulerSvg}
</svg>`;
  }

  function downloadSchematicSVG() {
    const svgText = buildCleanSchematicSVG();
    const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.download = `optical-bench-${state.wlNm}nm.svg`;
    a.href = url;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function downloadSchematicPNG() {
    const svgText = buildCleanSchematicSVG();
    const img = new Image();
    const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    img.onload = function () {
      const c = document.createElement('canvas');
      c.width = 2400; c.height = 880; // 2x retina print quality
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      const a = document.createElement('a');
      a.download = `optical-bench-${state.wlNm}nm-2x.png`;
      a.href = c.toDataURL('image/png');
      a.click();
    };
    img.src = url;
  }

  // ── UI Rendering (Element List, Inspector, Readouts) ─────────────────────
  function renderElementList() {
    const host = document.getElementById('bench-elem-list');
    if (!host) return;
    const sorted = state.elements.slice().sort((a, b) => a.z - b.z);
    if (!sorted.length) {
      host.innerHTML = '<div style="font-size:.8rem;color:var(--text-muted);padding:.5rem 0">No optical elements yet — click an optic button above to add one.</div>';
      return;
    }
    host.innerHTML = sorted.map(el => {
      const sel = el.id === state.selectedId ? ' is-selected' : '';
      const meta = (el.type === 'lens' || el.type === 'mirror' || el.type === 'objective')
        ? `z=${el.z} mm · f=${el.f} mm · Ø${el.D} mm`
        : (el.type === 'aom' ? `z=${el.z} mm · v_s=${el.vs} m/s · Ø${el.D} mm`
          : (el.type === 'pbs' ? `z=${el.z} mm · λ/2=${el.hwpDeg || 0}°` : `z=${el.z} mm · Ø${el.D} mm`));
      return `<button type="button" class="elem-row${sel}" data-select-id="${el.id}">
        <span class="elem-row-name">${el.label}</span>
        <span class="elem-row-meta">${meta}</span>
      </button>`;
    }).join('');

    host.querySelectorAll('[data-select-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedId = btn.getAttribute('data-select-id');
        renderElementList();
        renderInspector();
        drawBenchCanvas();
      });
    });
  }

  function renderInspector() {
    const box = document.getElementById('bench-inspector');
    if (!box) return;
    const el = state.elements.find(e => e.id === state.selectedId);
    if (!el) {
      box.innerHTML = '<p style="font-size:.82rem;color:var(--text-muted);margin:0">Click any element on the bench or list to edit its parameters.</p>';
      return;
    }

    const hasFocal = (el.type === 'lens' || el.type === 'mirror' || el.type === 'objective');
    const isAom = el.type === 'aom';
    const isPbs = el.type === 'pbs';

    box.innerHTML = `
      <div class="insp-grid">
        <div class="ctrl-field">
          <label for="insp-label">Label</label>
          <input type="text" id="insp-label" value="${el.label}">
        </div>
        <div class="ctrl-field">
          <label for="insp-z">Position z (mm)</label>
          <input type="number" id="insp-z" value="${el.z}" min="5" max="3000" step="5">
        </div>
        <div class="ctrl-field">
          <label for="insp-d">Clear Aperture Ø (mm)</label>
          <input type="number" id="insp-d" value="${el.D}" min="0.5" max="100" step="0.5">
        </div>
        ${hasFocal ? `<div class="ctrl-field">
          <label for="insp-f">Focal Length f (mm)</label>
          <input type="number" id="insp-f" value="${el.f}" min="-1000" max="2000" step="5">
        </div>` : ''}
        ${isAom ? `<div class="ctrl-field">
          <label for="insp-vs">Acoustic Velocity v_s (m/s)</label>
          <input type="number" id="insp-vs" value="${el.vs || 4200}" min="600" max="7000" step="50">
        </div>` : ''}
        ${isPbs ? `<div class="ctrl-field">
          <label for="insp-hwp">λ/2 Plate Angle (°)</label>
          <input type="number" id="insp-hwp" value="${el.hwpDeg || 0}" min="0" max="90" step="1">
        </div>` : ''}
      </div>
      <div style="margin-top:.65rem;display:flex;justify-content:flex-end">
        <button type="button" class="bench-btn danger" id="insp-del">Remove Element</button>
      </div>
    `;

    const bindNum = (id, key) => {
      const inp = document.getElementById(id);
      if (!inp) return;
      inp.addEventListener('input', () => {
        const v = parseFloat(inp.value);
        if (Number.isFinite(v)) {
          el[key] = v;
          recomputeAndRender(true);
        }
      });
    };
    const inpLbl = document.getElementById('insp-label');
    if (inpLbl) inpLbl.addEventListener('input', () => { el.label = inpLbl.value || el.type; recomputeAndRender(true); });
    bindNum('insp-z', 'z');
    bindNum('insp-d', 'D');
    bindNum('insp-f', 'f');
    bindNum('insp-vs', 'vs');
    bindNum('insp-hwp', 'hwpDeg');

    const delBtn = document.getElementById('insp-del');
    if (delBtn) delBtn.addEventListener('click', () => {
      state.elements = state.elements.filter(e => e.id !== el.id);
      state.selectedId = state.elements.length ? state.elements[0].id : null;
      recomputeAndRender();
    });
  }

  function renderReadouts() {
    const tr = state.trace;
    if (!tr) return;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };

    const mw = tr.minWaist;
    set('b-minw', mw.w0 < 0.05 ? `${(mw.w0 * 1000).toFixed(2)} μm` : `${mw.w0.toFixed(3)} mm`);
    set('b-minw-z', `at z = ${mw.z.toFixed(1)} mm (z_R = ${mw.zR < 0.1 ? (mw.zR * 1000).toFixed(1) + ' μm' : mw.zR.toFixed(1) + ' mm'})`);
    set('b-endw', `${tr.endBeam.w.toFixed(2)} mm`);
    set('b-na', tr.naEff.toFixed(3));
    set('b-clip', `${tr.totalClipPct.toFixed(2)}%`);
    set('b-pwr', `${tr.powerFractionPct.toFixed(1)}%`);

    const aomRep = tr.elemReports.find(r => r.aomRiseNs != null);
    set('b-aom', aomRep ? `${aomRep.aomRiseNs.toFixed(0)} ns` : '—');

    const badge = document.getElementById('bench-status');
    if (badge) {
      if (tr.warnings.length) {
        badge.className = 'badge badge-warn';
        badge.textContent = '⚠ Aperture clipping: ' + tr.warnings.join(' · ');
      } else {
        badge.className = 'badge badge-ok';
        badge.textContent = `✓ Clean Gaussian propagation across ${state.elements.length} optics (< 1% clipping, ${tr.waists.length} focal waist${tr.waists.length === 1 ? '' : 's'})`;
      }
    }
  }

  function syncGlobalInputs() {
    const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v; };
    setVal('bench-wl', state.wlNm);
    setVal('bench-w0', state.w0Mm);
    setVal('bench-m2', state.M2);
    setVal('bench-len', state.benchLenMm);
  }

  function recomputeAndRender(skipInspector) {
    state.trace = propagateBench();
    drawBenchCanvas();
    renderReadouts();
    renderElementList();
    if (!skipInspector) renderInspector();
  }

  function addElement(type) {
    const maxZ = state.elements.reduce((m, e) => Math.max(m, e.z), 0);
    const zNew = Math.min(state.benchLenMm - 40, Math.max(60, maxZ + 80));
    const id = 'el_' + (nextIdCounter++);
    const defaults = {
      lens:      { type: 'lens', label: 'Thin Lens', z: zNew, f: 150, D: 25.4 },
      mirror:    { type: 'mirror', label: 'Curved Mirror', z: zNew, f: 250, D: 25.4 },
      aom:       { type: 'aom', label: 'TeO₂ AOM', z: zNew, D: 2.0, vs: 4200 },
      iris:      { type: 'iris', label: 'Iris', z: zNew, D: 10.0 },
      pbs:       { type: 'pbs', label: 'λ/2 + PBS', z: zNew, D: 12.7, hwpDeg: 0 },
      objective: { type: 'objective', label: 'Objective', z: zNew, f: 20, D: 22.0 }
    };
    const item = Object.assign({ id }, defaults[type] || defaults.lens);
    state.elements.push(item);
    state.selectedId = id;
    recomputeAndRender();
  }

  // ── Bind Events ──────────────────────────────────────────────────────────
  function bindEvents() {
    document.querySelectorAll('[data-bench-preset]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-bench-preset]').forEach(b => b.classList.toggle('is-active', b === btn));
        loadPreset(btn.getAttribute('data-bench-preset'));
      });
    });

    document.querySelectorAll('[data-add-optic]').forEach(btn => {
      btn.addEventListener('click', () => addElement(btn.getAttribute('data-add-optic')));
    });

    const bindGlobal = (id, key, minV) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        const v = parseFloat(el.value);
        if (Number.isFinite(v) && v >= minV) {
          state[key] = v;
          recomputeAndRender(true);
        }
      });
    };
    bindGlobal('bench-wl', 'wlNm', 200);
    bindGlobal('bench-w0', 'w0Mm', 0.05);
    bindGlobal('bench-m2', 'M2', 1.0);
    bindGlobal('bench-len', 'benchLenMm', 100);

    const btnSvg = document.getElementById('bench-export-svg');
    if (btnSvg) btnSvg.addEventListener('click', downloadSchematicSVG);
    const btnPng = document.getElementById('bench-export-png');
    if (btnPng) btnPng.addEventListener('click', downloadSchematicPNG);

    if (cvs) {
      cvs.addEventListener('click', ev => {
        const rect = cvs.getBoundingClientRect();
        const cx = ev.clientX - rect.left;
        let best = null, bestD = 24;
        for (const h of hitRegions) {
          const d = Math.abs(h.x - cx);
          if (d < bestD) { bestD = d; best = h.id; }
        }
        if (best) {
          state.selectedId = best;
          renderElementList();
          renderInspector();
          drawBenchCanvas();
        }
      });
    }

    window.addEventListener('resize', drawBenchCanvas);
    const obs = new MutationObserver(drawBenchCanvas);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  window.AMOOpticalBench = { state, propagateBench, loadPreset, buildCleanSchematicSVG };

  bindEvents();
  loadPreset('slm4f');
})();
