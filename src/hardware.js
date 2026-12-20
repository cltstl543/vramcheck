/**
 * VRAMCheck — Zero-Dependency Cross-Platform Hardware Detector
 *
 * Detects CPU, RAM, and GPU/VRAM across Windows, macOS (Apple Silicon unified
 * memory), and Linux (NVIDIA / AMD) using native OS tools only.
 */

import os from 'node:os';
import { execSync } from 'node:child_process';

function tryExec(cmd) {
  try {
    return execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 4000 }).trim();
  } catch {
    return '';
  }
}

export function inferGpuBandwidth(gpuName = '', vramGb = 0, unified = false) {
  const n = gpuName.toLowerCase();
  if (unified) {
    if (n.includes('ultra')) return 800;
    if (n.includes('max')) return 546;
    if (n.includes('pro')) return 273;
    return 120;
  }
  if (n.includes('5090')) return 1792;
  if (n.includes('5080')) return 960;
  if (n.includes('4090')) return 1008;
  if (n.includes('3090')) return 936;
  if (n.includes('4080') || n.includes('5070 ti')) return 717;
  if (n.includes('4070') || n.includes('3080')) return 504;
  if (n.includes('3060')) return 360;
  if (n.includes('4060')) return 272;
  if (n.includes('7900 xtx')) return 960;
  if (n.includes('7900 xt')) return 800;
  if (vramGb >= 24) return 900;
  if (vramGb >= 16) return 600;
  if (vramGb >= 12) return 400;
  if (vramGb >= 8) return 272;
  return 55;
}

export function detectHardware() {
  const platform = os.platform();
  const arch = os.arch();
  const ramGb = Math.max(1, Math.round(os.totalmem() / 1024 ** 3));
  const cpuModel = os.cpus()?.[0]?.model?.trim() || 'Unknown CPU';
  const cpuCores = os.cpus()?.length || 1;

  // Apple Silicon unified memory
  if (platform === 'darwin' && arch === 'arm64') {
    const unifiedVram = Math.round(ramGb * 0.78);
    return {
      name: `${cpuModel} (${ramGb} GB Unified)`,
      platform,
      cpuModel,
      cpuCores,
      gpuName: cpuModel,
      vramGb: unifiedVram,
      ramGb,
      bandwidthGbps: inferGpuBandwidth(cpuModel, unifiedVram, true),
      unified: true,
    };
  }

  // NVIDIA GPU via nvidia-smi (Windows / Linux)
  const smi = tryExec('nvidia-smi --query-gpu=name,memory.total --format=csv,noheader,nounits');
  if (smi) {
    const lines = smi.split(/\r?\n/).filter(Boolean);
    const parsed = lines.map((line) => {
      const [namePart, memPart] = line.split(',').map((s) => s.trim());
      return { name: namePart || 'NVIDIA GPU', vramGb: Math.round((Number(memPart) || 0) / 1024) };
    });
    const totalVram = parsed.reduce((s, g) => s + g.vramGb, 0);
    const label = parsed.length > 1 ? `${parsed.length}x ${parsed[0].name}` : parsed[0].name;
    return {
      name: `${label} (${totalVram} GB VRAM / ${ramGb} GB RAM)`,
      platform,
      cpuModel,
      cpuCores,
      gpuName: label,
      vramGb: totalVram,
      ramGb,
      bandwidthGbps: inferGpuBandwidth(parsed[0].name, totalVram, false),
      unified: false,
    };
  }

  // Windows WMI fallback for AMD/Intel GPUs
  if (platform === 'win32') {
    const psOut = tryExec(
      'powershell -NoProfile -Command "Get-CimInstance Win32_VideoController | Select-Object -First 1 Name,AdapterRAM | ConvertTo-Json"'
    );
    if (psOut) {
      try {
        const obj = JSON.parse(psOut);
        const gpuName = obj.Name || 'Integrated GPU';
        const vramGb = Math.max(0, Math.round((Number(obj.AdapterRAM) || 0) / 1024 ** 3));
        return {
          name: `${gpuName} (${vramGb} GB VRAM / ${ramGb} GB RAM)`,
          platform,
          cpuModel,
          cpuCores,
          gpuName,
          vramGb,
          ramGb,
          bandwidthGbps: inferGpuBandwidth(gpuName, vramGb, false),
          unified: false,
        };
      } catch {}
    }
  }

  // CPU-only fallback
  return {
    name: `CPU Only — ${cpuModel} (${ramGb} GB RAM)`,
    platform,
    cpuModel,
    cpuCores,
    gpuName: 'None detected',
    vramGb: 0,
    ramGb,
    bandwidthGbps: 55,
    unified: false,
  };
}
