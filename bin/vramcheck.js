#!/usr/bin/env node
/**
 * VRAMCheck CLI
 *
 * Usage:
 *   vramcheck [--vram <gb>] [--ram <gb>] [--bw <gbps>] [--unified]
 *             [--preset <id>] [--quant Q4_K_M|Q6_K|Q8_0|FP16]
 *             [--context 4096|8192|16384|32768|65536|131072]
 *             [--category all|chat|coding|reasoning|vision|image|audio]
 *             [--presets] [--json]
 */

import {
  HARDWARE_PRESETS,
  QUANT_PROFILES,
  detectHardware,
  inferGpuBandwidth,
  evaluateRig,
} from '../src/index.js';

const VERSION = '1.0.0';

function parseArgs(argv) {
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const k = arg.slice(2);
      const next = argv[i + 1];
      if (!next || next.startsWith('-')) flags[k] = true;
      else {
        flags[k] = next;
        i++;
      }
    } else if (arg === '-h') flags.help = true;
    else if (arg === '-v') flags.version = true;
    else if (arg === '-q') {
      flags.quant = argv[++i];
    } else if (arg === '-c') {
      flags.context = argv[++i];
    }
  }
  return flags;
}

function printHelp() {
  console.log(`
VRAMCheck v${VERSION} — Know which local AI models actually fit your GPU/Mac before downloading 40 GB.

Usage:
  vramcheck [options]

Options:
  --preset <id>        Simulate a known rig (run --presets to list all 14)
  --vram <gb>          Override GPU VRAM in GB
  --ram <gb>           Override System RAM in GB
  --bw <gbps>          Override memory bandwidth in GB/s
  --unified            Treat RAM as Apple Silicon unified memory
  -q, --quant <id>     Quantization: ${Object.keys(QUANT_PROFILES).join(', ')} (default: Q4_K_M)
  -c, --context <n>    Context window tokens (default: 8192; e.g. 16384, 32768, 131072)
  --category <name>    Filter: all, chat, coding, reasoning, vision, image, audio
  --presets            List all built-in GPU/Mac hardware presets
  --json               Output machine-readable JSON
  -v, --version        Show version
  -h, --help           Show help
`.trim());
}

function resolveHardware(flags) {
  if (flags.preset) {
    const found = HARDWARE_PRESETS.find((p) => p.id === String(flags.preset).toLowerCase());
    if (!found) {
      throw new Error(
        `Unknown preset "${flags.preset}". Available: ${HARDWARE_PRESETS.map((p) => p.id).join(', ')}`
      );
    }
    return { ...found };
  }

  if (flags.vram !== undefined || flags.ram !== undefined) {
    const vramGb = Number(flags.vram ?? 0);
    const ramGb = Number(flags.ram ?? Math.max(16, vramGb * 2));
    const unified = Boolean(flags.unified);
    const bw = Number(flags.bw ?? inferGpuBandwidth('', vramGb, unified));
    return {
      name: unified
        ? `Custom Unified Rig (${ramGb} GB Unified)`
        : `Custom Rig (${vramGb} GB VRAM / ${ramGb} GB RAM)`,
      vramGb,
      ramGb,
      bandwidthGbps: bw,
      unified,
    };
  }

  return detectHardware();
}

function statusBadge(s) {
  if (s === 'ideal') return '[IDEAL  ]';
  if (s === 'fits') return '[FITS   ]';
  if (s === 'offload') return '[OFFLOAD]';
  return '[NO FIT ]';
}

function main() {
  const flags = parseArgs(process.argv.slice(2));
  if (flags.version) {
    console.log(VERSION);
    return 0;
  }
  if (flags.help) {
    printHelp();
    return 0;
  }
  if (flags.presets) {
    if (flags.json) {
      console.log(JSON.stringify(HARDWARE_PRESETS, null, 2));
      return 0;
    }
    console.log('\nBuilt-in Hardware Presets:\n');
    for (const p of HARDWARE_PRESETS) {
      console.log(
        `  ${p.id.padEnd(18)} ${p.name.padEnd(40)} ${p.bandwidthGbps} GB/s`
      );
    }
    console.log('');
    return 0;
  }

  try {
    const hw = resolveHardware(flags);
    const report = evaluateRig(hw, {
      quant: flags.quant || 'Q4_K_M',
      context: Number(flags.context || 8192),
      category: flags.category || 'all',
    });

    if (flags.json) {
      console.log(JSON.stringify(report, null, 2));
      return 0;
    }

    console.log(`\nVRAMCheck v${VERSION} — ${hw.name}`);
    console.log(
      `  Memory: ${hw.vramGb} GB VRAM · ${hw.ramGb} GB RAM · ~${hw.bandwidthGbps} GB/s | Quant: ${report.options.quant} | Context: ${report.options.context.toLocaleString()} tok`
    );
    console.log(
      `  Summary: ${report.counts.ideal} Ideal · ${report.counts.fits} Fits · ${report.counts.offload} Offload · ${report.counts.noFit} Too Large\n`
    );

    const picks = Object.entries(report.topPicks);
    if (picks.length > 0) {
      console.log('  Recommended Top Pick Per Category:');
      for (const [cat, m] of picks) {
        const speed = m.estTokPerSec ? `~${m.estTokPerSec} tok/s` : m.placement;
        console.log(
          `    ${cat.padEnd(10)} -> ${m.name.padEnd(32)} ${String(m.totalGb + ' GB').padStart(8)}  ${speed.padEnd(14)}  ${m.cmd}`
        );
      }
      console.log('');
    }

    console.log('  Full Compatibility Matrix:');
    for (const r of report.results) {
      const speed = r.estTokPerSec ? `~${r.estTokPerSec} tok/s` : '—';
      const mem = `${r.totalGb} GB`;
      console.log(
        `    ${statusBadge(r.status)} ${r.category.padEnd(10)} ${r.name.padEnd(32)} ${mem.padStart(8)}  ${speed.padStart(11)}  ${r.placement}`
      );
    }
    console.log('');
    return 0;
  } catch (err) {
    console.error(`Error: ${err.message}`);
    return 1;
  }
}

process.exitCode = main();
