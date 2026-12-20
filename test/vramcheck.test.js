import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  MODEL_CATALOG,
  HARDWARE_PRESETS,
  evaluateModel,
  evaluateRig,
  inferGpuBandwidth,
} from '../src/index.js';
import { renderSiteHtml } from '../scripts/build-site.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLI = path.resolve(__dirname, '..', 'bin', 'vramcheck.js');

test('RTX 4090 (24 GB) fits Qwen 3 32B Q4_K_M at 8K context, rejects 70B dense on GPU', () => {
  const rtx4090 = HARDWARE_PRESETS.find((p) => p.id === 'rtx-3090-24');
  const qwen32 = MODEL_CATALOG.find((m) => m.id === 'qwen3-32b');
  const r1_70 = MODEL_CATALOG.find((m) => m.id === 'deepseek-r1-70b');

  const res32 = evaluateModel(qwen32, rtx4090, { quant: 'Q4_K_M', context: 8192 });
  assert.ok(res32.status === 'fits' || res32.status === 'ideal');
  assert.ok(res32.estTokPerSec > 20);

  const res70 = evaluateModel(r1_70, rtx4090, { quant: 'Q4_K_M', context: 8192 });
  assert.notEqual(res70.status, 'ideal');
  assert.notEqual(res70.status, 'fits');
});

test('MoE model (Qwen 3 30B-A3B) runs much faster than dense 32B on identical GPU', () => {
  const rtx4090 = HARDWARE_PRESETS.find((p) => p.id === 'rtx-3090-24');
  const moe = evaluateModel(MODEL_CATALOG.find((m) => m.id === 'qwen3-30b-a3b'), rtx4090);
  const dense = evaluateModel(MODEL_CATALOG.find((m) => m.id === 'qwen3-32b'), rtx4090);
  assert.ok(moe.estTokPerSec > dense.estTokPerSec * 3);
});

test('larger context length increases KV-cache memory predictably', () => {
  const mac64 = HARDWARE_PRESETS.find((p) => p.id === 'mac-m4-max-64');
  const m = MODEL_CATALOG.find((x) => x.id === 'qwen3-32b');
  const c8k = evaluateModel(m, mac64, { context: 8192 });
  const c128k = evaluateModel(m, mac64, { context: 131072 });
  assert.ok(c128k.kvCacheGb > c8k.kvCacheGb * 10);
});

test('CLI --preset and --json return structured compatibility matrix', () => {
  const out = execFileSync(process.execPath, [CLI, '--preset', 'mac-m4-max-64', '--json'], {
    encoding: 'utf8',
  });
  const parsed = JSON.parse(out);
  assert.ok(parsed.counts.ideal >= 10);
  assert.ok(parsed.topPicks.Coding);
  assert.ok(parsed.topPicks.Chat);
});

test('inferGpuBandwidth and interactive HTML builder work cleanly', () => {
  assert.equal(inferGpuBandwidth('NVIDIA GeForce RTX 5090', 32, false), 1792);
  assert.equal(inferGpuBandwidth('Apple M4 Max', 48, true), 546);
  const html = renderSiteHtml();
  assert.ok(html.startsWith('<!DOCTYPE html>'));
  assert.ok(html.includes('VRAMCheck'));
  assert.ok(evaluateRig(HARDWARE_PRESETS[0]).results.length === MODEL_CATALOG.length);
});
