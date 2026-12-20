/**
 * VRAMCheck — Physics-Based Local AI Memory, KV-Cache & Speed Calculator
 */

import { MODEL_CATALOG, QUANT_PROFILES } from './catalog.js';

/**
 * Computes exact memory breakdown (weights + KV-cache + runtime overhead)
 * and bandwidth-limited generation speed (`tok/s`) for a given model & rig.
 */
export function evaluateModel(model, hw, options = {}) {
  const contextLen = Math.min(
    Number(options.context || 8192),
    model.maxContext || 32_768
  );
  const quantId = options.quant || 'Q4_K_M';
  const quant = QUANT_PROFILES[quantId] || QUANT_PROFILES.Q4_K_M;

  // Effective usable accelerator memory (unified memory keeps ~20% headroom for OS)
  const usableVramGb = hw.unified
    ? Math.max(0, Number((hw.ramGb * 0.78).toFixed(1)))
    : Number(hw.vramGb || 0);
  const usableRamGb = Math.max(0, Number(((hw.ramGb || 16) * 0.82).toFixed(1)));

  // Non-LLM media models (Image / Audio / Music)
  if (model.fixedVramGb !== undefined) {
    const requiredGb = model.fixedVramGb;
    let status = 'no-fit';
    let placement = 'Insufficient Memory';
    if (usableVramGb >= model.recommendedVramGb) {
      status = 'ideal';
      placement = hw.unified ? 'Unified Memory (Fast)' : 'Full GPU VRAM';
    } else if (usableVramGb >= requiredGb) {
      status = 'fits';
      placement = hw.unified ? 'Unified Memory' : 'GPU VRAM (Tight)';
    } else if (usableRamGb >= requiredGb + 2 && model.category === 'Audio') {
      status = 'offload';
      placement = 'CPU RAM (Works)';
    }

    return {
      ...model,
      quant: 'Native',
      contextLen: null,
      weightsGb: requiredGb,
      kvCacheGb: 0,
      totalGb: requiredGb,
      estTokPerSec: null,
      status,
      placement,
    };
  }

  // LLM memory physics
  const weightsGb = Number(((model.paramsB * quant.bits) / 8 * 1.06).toFixed(2));
  // Assume Q8 KV-cache quantization (0.55x of FP16) for modern Ollama/llama.cpp defaults
  const kvCacheGb = Number(
    ((model.kvBytesPerToken * contextLen * 0.55) / 1024 ** 3).toFixed(2)
  );
  const runtimeOverheadGb = 0.65;
  const totalGb = Number((weightsGb + kvCacheGb + runtimeOverheadGb).toFixed(2));

  // Bandwidth-bound decode speed (active weights streamed per token; ~0.72 efficiency)
  const activeWeightsGb = (model.activeParamsB * quant.bits) / 8;
  const gpuBw = Number(hw.bandwidthGbps || 250);
  const cpuBw = 55;

  let status = 'no-fit';
  let placement = 'Too Large';
  let estTokPerSec = 0;

  if (usableVramGb >= totalGb * 1.12) {
    status = 'ideal';
    placement = hw.unified ? 'Unified GPU (Optimal)' : '100% GPU VRAM';
    estTokPerSec = Math.round((gpuBw * 0.72) / Math.max(0.4, activeWeightsGb));
  } else if (usableVramGb >= totalGb) {
    status = 'fits';
    placement = hw.unified ? 'Unified GPU (Tight)' : '100% GPU VRAM (Tight)';
    estTokPerSec = Math.round((gpuBw * 0.65) / Math.max(0.4, activeWeightsGb));
  } else if (usableVramGb + usableRamGb * 0.7 >= totalGb && usableVramGb > 0 && !hw.unified) {
    // Hybrid GPU + CPU offload (much slower due to PCIe / DDR bandwidth)
    const gpuFraction = Math.min(0.85, usableVramGb / totalGb);
    const effectiveBw = cpuBw / Math.max(0.2, 1 - gpuFraction * 0.75);
    status = 'offload';
    placement = `Hybrid (${Math.round(gpuFraction * 100)}% GPU / CPU Offload)`;
    estTokPerSec = Math.max(2, Math.round((effectiveBw * 0.6) / Math.max(0.4, activeWeightsGb)));
  } else if (usableRamGb >= totalGb) {
    status = 'offload';
    placement = 'CPU RAM Only (Slow)';
    estTokPerSec = Math.max(1, Math.round((cpuBw * 0.55) / Math.max(0.4, activeWeightsGb)));
  }

  // Cap unrealistically high theoretical numbers for tiny models
  if (estTokPerSec > 260) estTokPerSec = 260;

  return {
    ...model,
    quant: quant.id,
    contextLen,
    weightsGb,
    kvCacheGb,
    totalGb,
    estTokPerSec,
    status,
    placement,
  };
}

export function evaluateRig(hw, options = {}) {
  const categoryFilter = options.category ? String(options.category).toLowerCase() : null;
  const models = MODEL_CATALOG.filter((m) =>
    categoryFilter && categoryFilter !== 'all'
      ? m.category.toLowerCase() === categoryFilter
      : true
  );

  const results = models.map((m) => evaluateModel(m, hw, options));

  const rank = { ideal: 0, fits: 1, offload: 2, 'no-fit': 3 };
  results.sort((a, b) => {
    if (rank[a.status] !== rank[b.status]) return rank[a.status] - rank[b.status];
    return (b.paramsB || b.fixedVramGb || 0) - (a.paramsB || a.fixedVramGb || 0);
  });

  // Top pick per category (highest capability model that fits cleanly on GPU/Unified)
  const topPicks = {};
  for (const r of results) {
    if ((r.status === 'ideal' || r.status === 'fits') && !topPicks[r.category]) {
      topPicks[r.category] = r;
    }
  }

  return {
    hardware: hw,
    options: {
      quant: options.quant || 'Q4_K_M',
      context: Number(options.context || 8192),
      category: options.category || 'all',
    },
    counts: {
      ideal: results.filter((r) => r.status === 'ideal').length,
      fits: results.filter((r) => r.status === 'fits').length,
      offload: results.filter((r) => r.status === 'offload').length,
      noFit: results.filter((r) => r.status === 'no-fit').length,
    },
    topPicks,
    results,
  };
}
