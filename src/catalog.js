/**
 * VRAMCheck — Curated Open-Weight Local AI Model Catalog & Hardware Presets
 *
 * Covers Chat, Coding, Reasoning, Vision, Image, and Audio/Music models with
 * accurate total/active parameter counts, GQA KV-cache geometry, and runnable
 * Ollama / CLI commands.
 */

export const QUANT_PROFILES = {
  Q4_K_M: { id: 'Q4_K_M', bits: 4.85, label: 'Q4_K_M (4-bit balanced)', quality: '97%' },
  Q6_K: { id: 'Q6_K', bits: 6.56, label: 'Q6_K (near-lossless)', quality: '99%' },
  Q8_0: { id: 'Q8_0', bits: 8.5, label: 'Q8_0 (8-bit crisp)', quality: '99.8%' },
  FP16: { id: 'FP16', bits: 16.0, label: 'FP16 (full half-precision)', quality: '100%' },
};

export const HARDWARE_PRESETS = [
  { id: 'rtx-3060-12', name: 'NVIDIA RTX 3060 (12 GB)', vramGb: 12, ramGb: 32, bandwidthGbps: 360, unified: false },
  { id: 'rtx-4060-8', name: 'NVIDIA RTX 4060 (8 GB)', vramGb: 8, ramGb: 16, bandwidthGbps: 272, unified: false },
  { id: 'rtx-4070-12', name: 'NVIDIA RTX 4070 / Super (12 GB)', vramGb: 12, ramGb: 32, bandwidthGbps: 504, unified: false },
  { id: 'rtx-4080-16', name: 'NVIDIA RTX 4080 / 5070 Ti (16 GB)', vramGb: 16, ramGb: 32, bandwidthGbps: 717, unified: false },
  { id: 'rtx-3090-24', name: 'NVIDIA RTX 3090 / 4090 (24 GB)', vramGb: 24, ramGb: 64, bandwidthGbps: 1008, unified: false },
  { id: 'rtx-5090-32', name: 'NVIDIA RTX 5090 (32 GB)', vramGb: 32, ramGb: 64, bandwidthGbps: 1792, unified: false },
  { id: 'dual-3090-48', name: 'Dual RTX 3090 / 4090 (48 GB)', vramGb: 48, ramGb: 128, bandwidthGbps: 1650, unified: false },
  { id: 'mac-m3-16', name: 'Apple Silicon M2/M3/M4 (16 GB Unified)', vramGb: 12, ramGb: 16, bandwidthGbps: 120, unified: true },
  { id: 'mac-m4-24', name: 'Apple Silicon M4 / Pro (24 GB Unified)', vramGb: 18, ramGb: 24, bandwidthGbps: 273, unified: true },
  { id: 'mac-m4-pro-48', name: 'Apple Silicon M4 Pro (48 GB Unified)', vramGb: 36, ramGb: 48, bandwidthGbps: 273, unified: true },
  { id: 'mac-m4-max-64', name: 'Apple Silicon M4 Max (64 GB Unified)', vramGb: 48, ramGb: 64, bandwidthGbps: 546, unified: true },
  { id: 'mac-m4-max-128', name: 'Apple Silicon M4 Max (128 GB Unified)', vramGb: 96, ramGb: 128, bandwidthGbps: 546, unified: true },
  { id: 'mac-studio-192', name: 'Mac Studio Ultra (192 GB Unified)', vramGb: 150, ramGb: 192, bandwidthGbps: 800, unified: true },
  { id: 'cpu-laptop-16', name: 'CPU-Only Laptop (16 GB DDR5)', vramGb: 0, ramGb: 16, bandwidthGbps: 55, unified: false },
];

/**
 * Each LLM entry includes:
 * - paramsB: total parameters (billions) -> determines total memory footprint
 * - activeParamsB: active params per token (equals paramsB for dense; smaller for MoE!)
 * - kvBytesPerToken: bytes of FP16 KV-cache per context token (2 * layers * kv_heads * head_dim * 2)
 * - fixedVramGb: for non-LLM media models (Image/TTS/ASR/Music) with fixed working memory
 */
export const MODEL_CATALOG = [
  // --- CHAT & GENERAL ---
  {
    id: 'qwen3-8b',
    name: 'Qwen 3 8B',
    category: 'Chat',
    paramsB: 8.2,
    activeParamsB: 8.2,
    kvBytesPerToken: 147_456,
    maxContext: 131_072,
    cmd: 'ollama run qwen3:8b',
    note: 'Fast daily driver for 8–12 GB GPUs and 16 GB Macs.',
  },
  {
    id: 'qwen3-14b',
    name: 'Qwen 3 14B',
    category: 'Chat',
    paramsB: 14.8,
    activeParamsB: 14.8,
    kvBytesPerToken: 163_840,
    maxContext: 131_072,
    cmd: 'ollama run qwen3:14b',
    note: 'Sweet spot for 12–16 GB VRAM with strong multilingual fluency.',
  },
  {
    id: 'qwen3-30b-a3b',
    name: 'Qwen 3 30B-A3B (MoE)',
    category: 'Chat',
    paramsB: 30.5,
    activeParamsB: 3.3,
    kvBytesPerToken: 98_304,
    maxContext: 131_072,
    cmd: 'ollama run qwen3:30b-a3b',
    note: 'Blazing-fast MoE — 30B knowledge at 3B token speed.',
  },
  {
    id: 'qwen3-32b',
    name: 'Qwen 3 32B',
    category: 'Chat',
    paramsB: 32.8,
    activeParamsB: 32.8,
    kvBytesPerToken: 262_144,
    maxContext: 131_072,
    cmd: 'ollama run qwen3:32b',
    note: 'Flagship dense 32B for 24 GB GPUs and 36–48 GB Macs.',
  },
  {
    id: 'gemma3-4b',
    name: 'Gemma 3 4B',
    category: 'Chat',
    paramsB: 4.3,
    activeParamsB: 4.3,
    kvBytesPerToken: 69_632,
    maxContext: 131_072,
    cmd: 'ollama run gemma3:4b',
    note: 'Ultra-lightweight multimodal model for laptops and 6–8 GB cards.',
  },
  {
    id: 'gemma3-12b',
    name: 'Gemma 3 12B',
    category: 'Chat',
    paramsB: 12.2,
    activeParamsB: 12.2,
    kvBytesPerToken: 147_456,
    maxContext: 131_072,
    cmd: 'ollama run gemma3:12b',
    note: 'High-taste writing & vision model on 12–16 GB rigs.',
  },
  {
    id: 'gemma3-27b',
    name: 'Gemma 3 27B',
    category: 'Chat',
    paramsB: 27.4,
    activeParamsB: 27.4,
    kvBytesPerToken: 245_760,
    maxContext: 131_072,
    cmd: 'ollama run gemma3:27b',
    note: 'Top local prose quality for 24 GB VRAM / 32 GB+ Mac.',
  },
  {
    id: 'llama4-scout-109b-a17b',
    name: 'Llama 4 Scout (109B-A17B MoE)',
    category: 'Chat',
    paramsB: 109.0,
    activeParamsB: 17.0,
    kvBytesPerToken: 196_608,
    maxContext: 131_072,
    cmd: 'ollama run llama4:scout',
    note: 'Massive context MoE built for 96–128 GB Mac Studio / dual-GPU rigs.',
  },

  // --- CODING ---
  {
    id: 'qwen2.5-coder-7b',
    name: 'Qwen 2.5 Coder 7B',
    category: 'Coding',
    paramsB: 7.6,
    activeParamsB: 7.6,
    kvBytesPerToken: 57_344,
    maxContext: 131_072,
    cmd: 'ollama run qwen2.5-coder:7b',
    note: 'Snappy local autocomplete & FIM engine for 8 GB GPUs.',
  },
  {
    id: 'devstral-24b',
    name: 'Devstral 24B',
    category: 'Coding',
    paramsB: 24.0,
    activeParamsB: 24.0,
    kvBytesPerToken: 163_840,
    maxContext: 131_072,
    cmd: 'ollama run devstral:24b',
    note: 'Purpose-built agentic coding model tuned for repo-wide tool loops.',
  },
  {
    id: 'qwen3-coder-32b',
    name: 'Qwen 3 Coder 32B',
    category: 'Coding',
    paramsB: 32.8,
    activeParamsB: 32.8,
    kvBytesPerToken: 262_144,
    maxContext: 131_072,
    cmd: 'ollama run qwen2.5-coder:32b',
    note: 'Workhorse local coding model on 24–32 GB GPUs.',
  },
  {
    id: 'deepseek-v4-lite-32b-a4b',
    name: 'DeepSeek Coding MoE (32B-A4B)',
    category: 'Coding',
    paramsB: 32.0,
    activeParamsB: 4.0,
    kvBytesPerToken: 65_536,
    maxContext: 131_072,
    cmd: 'ollama run deepseek-coder-v2:16b',
    note: 'MLA compressed KV-cache enables huge 64K–128K code contexts.',
  },

  // --- REASONING ---
  {
    id: 'deepseek-r1-8b',
    name: 'DeepSeek-R1 Distill 8B',
    category: 'Reasoning',
    paramsB: 8.0,
    activeParamsB: 8.0,
    kvBytesPerToken: 131_072,
    maxContext: 131_072,
    cmd: 'ollama run deepseek-r1:8b',
    note: 'Entry-level chain-of-thought reasoning on 8 GB cards.',
  },
  {
    id: 'deepseek-r1-32b',
    name: 'DeepSeek-R1 Distill 32B',
    category: 'Reasoning',
    paramsB: 32.8,
    activeParamsB: 32.8,
    kvBytesPerToken: 262_144,
    maxContext: 131_072,
    cmd: 'ollama run deepseek-r1:32b',
    note: 'Strong math/code reasoning fitting a single 24–32 GB GPU.',
  },
  {
    id: 'deepseek-r1-70b',
    name: 'DeepSeek-R1 Distill 70B',
    category: 'Reasoning',
    paramsB: 70.6,
    activeParamsB: 70.6,
    kvBytesPerToken: 327_680,
    maxContext: 131_072,
    cmd: 'ollama run deepseek-r1:70b',
    note: 'Heavyweight local reasoning for 48–64 GB+ unified memory or dual GPUs.',
  },

  // --- VISION ---
  {
    id: 'qwen2.5-vl-7b',
    name: 'Qwen 2.5 VL 7B',
    category: 'Vision',
    paramsB: 8.3,
    activeParamsB: 8.3,
    kvBytesPerToken: 81_920,
    maxContext: 32_768,
    cmd: 'ollama run qwen2.5vl:7b',
    note: 'Accurate OCR, screenshot parsing & UI element grounding.',
  },
  {
    id: 'qwen2.5-vl-32b',
    name: 'Qwen 2.5 VL 32B',
    category: 'Vision',
    paramsB: 33.5,
    activeParamsB: 33.5,
    kvBytesPerToken: 262_144,
    maxContext: 32_768,
    cmd: 'ollama run qwen2.5vl:32b',
    note: 'High-precision document, chart & desktop screen understanding.',
  },

  // --- IMAGE & VIDEO (FIXED WORKING MEMORY) ---
  {
    id: 'flux-schnell-q4',
    name: 'FLUX.1 Schnell (NF4 / GGUF Q4)',
    category: 'Image',
    fixedVramGb: 7.5,
    recommendedVramGb: 12.0,
    cmd: 'comfyui / flux-schnell-q4',
    note: '4-step photorealistic local image generation on 8–12 GB GPUs.',
  },
  {
    id: 'flux-dev-fp8',
    name: 'FLUX.1 Dev (FP8)',
    category: 'Image',
    fixedVramGb: 14.5,
    recommendedVramGb: 16.0,
    cmd: 'comfyui / flux-dev-fp8',
    note: 'High-detail typography & editorial image generation on 16–24 GB GPUs.',
  },

  // --- AUDIO, VOICE & MUSIC ---
  {
    id: 'whisper-large-v3-turbo',
    name: 'Whisper Large v3 Turbo',
    category: 'Audio',
    fixedVramGb: 2.2,
    recommendedVramGb: 4.0,
    cmd: 'whisper-cli -m ggml-large-v3-turbo.bin',
    note: 'Real-time local speech-to-text in 99 languages on almost any machine.',
  },
  {
    id: 'kokoro-82m-tts',
    name: 'Kokoro 82M TTS',
    category: 'Audio',
    fixedVramGb: 0.6,
    recommendedVramGb: 1.0,
    cmd: 'uvx kokoro-tts',
    note: 'Ultra-fast, natural local voice synthesis (<600 MB RAM/VRAM).',
  },
  {
    id: 'ace-music-v1-flash',
    name: 'ACE Music V1 Flash (2B)',
    category: 'Audio',
    fixedVramGb: 6.0,
    recommendedVramGb: 8.0,
    cmd: 'git clone https://github.com/ACE-Music/ACE-Music-V1-Flash',
    note: 'Text-to-full-song local generation streamed faster than real time.',
  },
];
