/**
 * VRAMCheck — Zero-CDN Live Interactive GPU / Mac Calculator Site Builder
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MODEL_CATALOG, HARDWARE_PRESETS, QUANT_PROFILES } from '../src/catalog.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT_PATH = path.join(ROOT, 'docs', 'index.html');

export function renderSiteHtml() {
  const modelsJson = JSON.stringify(MODEL_CATALOG).replace(/</g, '\\u003c');
  const presetsJson = JSON.stringify(HARDWARE_PRESETS).replace(/</g, '\\u003c');
  const quantsJson = JSON.stringify(QUANT_PROFILES).replace(/</g, '\\u003c');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>VRAMCheck — What Local AI Models Fit Your GPU or Mac?</title>
  <style>
    :root {
      --bg: #0a0c10;
      --surface: #121620;
      --border: rgba(255,255,255,0.1);
      --text: #f3f6fa;
      --muted: #919caf;
      --ideal: #34d399;
      --fits: #38bdf8;
      --offload: #fbbf24;
      --nofit: #f87171;
      --mono: 'JetBrains Mono', 'Cascadia Code', ui-monospace, monospace;
      --sans: 'Inter', 'Segoe UI', system-ui, sans-serif;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      background: radial-gradient(880px 420px at 82% -10%, rgba(56, 189, 248, 0.13), transparent 60%), var(--bg);
      color: var(--text);
      font-family: var(--sans);
      line-height: 1.5;
    }
    .wrap { max-width: 1180px; margin: 0 auto; padding: 32px 22px 72px; }
    header {
      display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 14px;
      padding-bottom: 20px; border-bottom: 1px solid var(--border);
    }
    .brand { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 21px; }
    .tag { font-family: var(--mono); font-size: 11px; padding: 4px 10px; border-radius: 999px; background: rgba(56,189,248,0.14); color: var(--fits); font-weight: 700; }
    .btn {
      display: inline-flex; align-items: center; gap: 6px; padding: 8px 15px; border-radius: 8px;
      background: var(--ideal); color: #041d13; text-decoration: none; font-size: 13px; font-weight: 700; border: 0; cursor: pointer;
    }
    .hero { padding: 30px 0 22px; max-width: 780px; }
    .hero h1 { margin: 0 0 10px; font-size: clamp(30px, 4.4vw, 50px); line-height: 1.08; letter-spacing: -0.03em; }
    .hero p { margin: 0; color: var(--muted); font-size: 17px; }
    .controls {
      display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 14px;
      background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 18px; margin: 22px 0;
    }
    label { display: flex; flex-direction: column; gap: 6px; font-size: 12px; color: var(--muted); font-family: var(--mono); }
    select, input[type="number"] {
      padding: 9px 11px; border-radius: 8px; border: 1px solid var(--border);
      background: #0b0e14; color: var(--text); font-family: var(--mono); font-size: 13px;
    }
    .pills { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px; }
    .pill {
      border: 1px solid var(--border); background: var(--surface); color: var(--muted);
      font-family: var(--mono); font-size: 12px; padding: 6px 12px; border-radius: 999px; cursor: pointer;
    }
    .pill.active { border-color: var(--fits); color: var(--fits); background: rgba(56,189,248,0.12); }
    .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin-bottom: 20px; }
    .stat { background: var(--surface); border: 1px solid var(--border); border-radius: 10px; padding: 14px 16px; }
    .stat-num { font-family: var(--mono); font-size: 26px; font-weight: 800; }
    .stat-lbl { font-size: 12px; color: var(--muted); }
    .table-wrap { overflow-x: auto; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; }
    table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
    th, td { text-align: left; padding: 12px 14px; border-bottom: 1px solid var(--border); }
    th { font-family: var(--mono); font-size: 11px; text-transform: uppercase; color: var(--muted); }
    .badge { font-family: var(--mono); font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 6px; white-space: nowrap; }
    .b-ideal { background: rgba(52,211,153,0.14); color: var(--ideal); }
    .b-fits { background: rgba(56,189,248,0.14); color: var(--fits); }
    .b-offload { background: rgba(251,191,36,0.14); color: var(--offload); }
    .b-no-fit { background: rgba(248,113,113,0.14); color: var(--nofit); }
    .mono { font-family: var(--mono); }
    .muted { color: var(--muted); font-size: 12px; }
    .copy-btn {
      font-family: var(--mono); font-size: 11px; padding: 4px 8px; border-radius: 6px;
      border: 1px solid var(--border); background: #0b0e14; color: var(--text); cursor: pointer;
    }
    .copy-btn:hover { border-color: var(--ideal); color: var(--ideal); }
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div class="brand">
        <span>VRAMCheck</span>
        <span class="tag">PHYSICS-BASED · ZERO DEPS</span>
      </div>
      <a class="btn" href="https://github.com/cltstl543/vramcheck" target="_blank" rel="noopener">Star on GitHub ★</a>
    </header>

    <section class="hero">
      <h1>Which local AI models actually fit your GPU or Mac?</h1>
      <p>Exact weights + KV-cache memory math, MoE-aware tok/s estimates, and 1-click Ollama commands across Chat, Coding, Reasoning, Vision, Image &amp; Audio models.</p>
    </section>

    <div class="controls">
      <label>Hardware Preset
        <select id="preset"></select>
      </label>
      <label>VRAM / Unified GPU (GB)
        <input id="vram" type="number" min="0" max="512" value="24" />
      </label>
      <label>System RAM (GB)
        <input id="ram" type="number" min="4" max="1024" value="64" />
      </label>
      <label>Bandwidth (GB/s)
        <input id="bw" type="number" min="20" max="4000" value="1008" />
      </label>
      <label>Quantization
        <select id="quant"></select>
      </label>
      <label>Context Window
        <select id="ctx">
          <option value="4096">4K tokens</option>
          <option value="8192" selected>8K tokens</option>
          <option value="16384">16K tokens</option>
          <option value="32768">32K tokens</option>
          <option value="65536">64K tokens</option>
          <option value="131072">128K tokens</option>
        </select>
      </label>
    </div>

    <div class="pills" id="cat-pills"></div>
    <div class="summary" id="summary"></div>

    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Status</th>
            <th>Model</th>
            <th>Category</th>
            <th>Total Mem (Weights + KV)</th>
            <th>Est. Speed</th>
            <th>Placement</th>
            <th>Run Command</th>
          </tr>
        </thead>
        <tbody id="rows"></tbody>
      </table>
    </div>
  </div>

  <script>
    const MODELS = ${modelsJson};
    const PRESETS = ${presetsJson};
    const QUANTS = ${quantsJson};
    let activeCat = 'All';

    const presetEl = document.getElementById('preset');
    const vramEl = document.getElementById('vram');
    const ramEl = document.getElementById('ram');
    const bwEl = document.getElementById('bw');
    const quantEl = document.getElementById('quant');
    const ctxEl = document.getElementById('ctx');
    const pillsEl = document.getElementById('cat-pills');
    const summaryEl = document.getElementById('summary');
    const rowsEl = document.getElementById('rows');

    PRESETS.forEach((p) => {
      const opt = document.createElement('option');
      opt.value = p.id;
      opt.textContent = p.name;
      if (p.id === 'rtx-3090-24') opt.selected = true;
      presetEl.appendChild(opt);
    });
    Object.values(QUANTS).forEach((q) => {
      const opt = document.createElement('option');
      opt.value = q.id;
      opt.textContent = q.label;
      quantEl.appendChild(opt);
    });

    const cats = ['All', 'Chat', 'Coding', 'Reasoning', 'Vision', 'Image', 'Audio'];
    function renderPills() {
      pillsEl.innerHTML = '';
      cats.forEach((c) => {
        const b = document.createElement('button');
        b.className = 'pill' + (c === activeCat ? ' active' : '');
        b.textContent = c;
        b.addEventListener('click', () => { activeCat = c; renderPills(); compute(); });
        pillsEl.appendChild(b);
      });
    }

    presetEl.addEventListener('change', () => {
      const p = PRESETS.find((x) => x.id === presetEl.value);
      if (!p) return;
      vramEl.value = p.vramGb;
      ramEl.value = p.ramGb;
      bwEl.value = p.bandwidthGbps;
      compute();
    });
    [vramEl, ramEl, bwEl, quantEl, ctxEl].forEach((el) => el.addEventListener('input', compute));

    function evalModel(m, hw, quant, ctx) {
      const usableVram = hw.unified ? hw.ramGb * 0.78 : hw.vramGb;
      const usableRam = hw.ramGb * 0.82;
      if (m.fixedVramGb !== undefined) {
        let status = 'no-fit', placement = 'Insufficient Memory';
        if (usableVram >= m.recommendedVramGb) { status = 'ideal'; placement = hw.unified ? 'Unified Memory' : 'Full GPU VRAM'; }
        else if (usableVram >= m.fixedVramGb) { status = 'fits'; placement = 'GPU VRAM (Tight)'; }
        else if (usableRam >= m.fixedVramGb + 2 && m.category === 'Audio') { status = 'offload'; placement = 'CPU RAM'; }
        return { ...m, weightsGb: m.fixedVramGb, kvGb: 0, totalGb: m.fixedVramGb, tokS: null, status, placement };
      }
      const cLen = Math.min(ctx, m.maxContext || 32768);
      const weightsGb = Number(((m.paramsB * quant.bits) / 8 * 1.06).toFixed(2));
      const kvGb = Number(((m.kvBytesPerToken * cLen * 0.55) / (1024 ** 3)).toFixed(2));
      const totalGb = Number((weightsGb + kvGb + 0.65).toFixed(2));
      const activeGb = (m.activeParamsB * quant.bits) / 8;
      let status = 'no-fit', placement = 'Too Large', tokS = 0;
      if (usableVram >= totalGb * 1.12) { status = 'ideal'; placement = hw.unified ? 'Unified GPU (Optimal)' : '100% GPU VRAM'; tokS = Math.round((hw.bw * 0.72) / Math.max(0.4, activeGb)); }
      else if (usableVram >= totalGb) { status = 'fits'; placement = 'GPU VRAM (Tight)'; tokS = Math.round((hw.bw * 0.65) / Math.max(0.4, activeGb)); }
      else if (usableVram + usableRam * 0.7 >= totalGb && usableVram > 0 && !hw.unified) {
        const gf = Math.min(0.85, usableVram / totalGb);
        const ebw = 55 / Math.max(0.2, 1 - gf * 0.75);
        status = 'offload'; placement = 'Hybrid (' + Math.round(gf * 100) + '% GPU)'; tokS = Math.max(2, Math.round((ebw * 0.6) / Math.max(0.4, activeGb)));
      } else if (usableRam >= totalGb) {
        status = 'offload'; placement = 'CPU RAM Only'; tokS = Math.max(1, Math.round((55 * 0.55) / Math.max(0.4, activeGb)));
      }
      if (tokS > 260) tokS = 260;
      return { ...m, weightsGb, kvGb, totalGb, tokS, status, placement };
    }

    function compute() {
      const p = PRESETS.find((x) => x.id === presetEl.value);
      const hw = { vramGb: Number(vramEl.value) || 0, ramGb: Number(ramEl.value) || 16, bw: Number(bwEl.value) || 100, unified: Boolean(p?.unified && Number(vramEl.value) === p.vramGb) };
      const quant = QUANTS[quantEl.value] || QUANTS.Q4_K_M;
      const ctx = Number(ctxEl.value) || 8192;
      const list = MODELS.filter((m) => activeCat === 'All' || m.category === activeCat).map((m) => evalModel(m, hw, quant, ctx));
      const rank = { ideal: 0, fits: 1, offload: 2, 'no-fit': 3 };
      list.sort((a, b) => rank[a.status] - rank[b.status] || (b.paramsB || b.fixedVramGb) - (a.paramsB || a.fixedVramGb));

      const counts = { ideal: 0, fits: 0, offload: 0, 'no-fit': 0 };
      list.forEach((r) => counts[r.status]++);
      summaryEl.innerHTML =
        '<div class="stat"><div class="stat-num" style="color:var(--ideal)">' + counts.ideal + '</div><div class="stat-lbl">Ideal Fit (Fast GPU)</div></div>' +
        '<div class="stat"><div class="stat-num" style="color:var(--fits)">' + counts.fits + '</div><div class="stat-lbl">Tight GPU Fit</div></div>' +
        '<div class="stat"><div class="stat-num" style="color:var(--offload)">' + counts.offload + '</div><div class="stat-lbl">Hybrid / CPU Offload</div></div>' +
        '<div class="stat"><div class="stat-num" style="color:var(--nofit)">' + counts['no-fit'] + '</div><div class="stat-lbl">Too Large</div></div>';

      rowsEl.innerHTML = list.map((r) => {
        const memDetail = r.kvGb > 0 ? (r.weightsGb + ' + ' + r.kvGb + ' KV') : 'Fixed working mem';
        const speed = r.tokS ? ('~' + r.tokS + ' tok/s') : '—';
        return '<tr>' +
          '<td><span class="badge b-' + r.status + '">' + r.status.toUpperCase() + '</span></td>' +
          '<td><strong>' + r.name + '</strong><div class="muted">' + r.note + '</div></td>' +
          '<td class="mono">' + r.category + '</td>' +
          '<td class="mono"><strong>' + r.totalGb + ' GB</strong><div class="muted">' + memDetail + '</div></td>' +
          '<td class="mono">' + speed + '</td>' +
          '<td class="muted">' + r.placement + '</td>' +
          '<td><button class="copy-btn" data-cmd="' + r.cmd.replace(/"/g, '&quot;') + '">' + r.cmd + '</button></td>' +
        '</tr>';
      }).join('');

      document.querySelectorAll('.copy-btn').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const orig = btn.textContent;
          try { await navigator.clipboard.writeText(btn.dataset.cmd); btn.textContent = 'Copied!'; setTimeout(() => (btn.textContent = orig), 1200); } catch {}
        });
      });
    }

    renderPills();
    compute();
  </script>
</body>
</html>
`;
}

export function buildSite() {
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, renderSiteHtml(), 'utf8');
  return OUT_PATH;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = buildSite();
  console.log(`Built interactive VRAMCheck calculator: ${out}`);
}
