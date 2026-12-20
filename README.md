<div align="center">

# VRAMCheck

**Know which local AI models actually fit your GPU or Mac — before downloading 40 GB.**

1-command hardware X-ray · Real Weights + KV-Cache math · MoE-aware `tok/s` estimates · Live Web Calculator · Zero Dependencies

[![Live Web Calculator](https://img.shields.io/badge/Live_Calculator-Pick_Your_GPU_or_Mac-34D399?style=for-the-badge)](https://cltstl543.github.io/vramcheck/)
[![CI](https://github.com/cltstl543/vramcheck/actions/workflows/ci.yml/badge.svg)](https://github.com/cltstl543/vramcheck/actions/workflows/ci.yml)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0-38BDF8.svg)](#)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

English | [简体中文](README_CN.md)

</div>

---

## Why VRAMCheck?

Everyone running local AI models hits the same frustrating loop: download a 20 GB model, hit OOM or crawl at 1.8 tok/s because **KV-cache at 32K context** blew past your VRAM, delete, repeat.

**VRAMCheck calculates exact memory & speed physics for your exact machine in 100 ms:**
- **Auto-detects Windows / macOS (Apple Silicon unified memory) / Linux (NVIDIA & CPU)** — zero external dependencies.
- **Real KV-Cache Math**: Models weights + GQA/MLA KV-cache across `4K → 128K` context windows and `Q4_K_M / Q6_K / Q8_0 / FP16` quantizations.
- **MoE-Aware Speed (`tok/s`)**: Properly separates *total parameters* (memory footprint) from *active parameters* (memory-bandwidth decode speed), so MoE models like `Qwen 3 30B-A3B` show their true speed advantage.
- **Full Local AI Stack (22 curated models)**: Chat, Coding, Reasoning, Vision, Image (`FLUX`), and Audio/Music (`Whisper`, `Kokoro TTS`, `ACE Music`).

👉 **[Don't want to install anything? Try the Live Interactive Web Calculator →](https://cltstl543.github.io/vramcheck/)**

---

## Run in One Line

```bash
# macOS / Linux (auto-detects your GPU / Apple Silicon unified memory)
curl -fsSL https://raw.githubusercontent.com/cltstl543/vramcheck/main/install.sh | sh

# Windows PowerShell
irm https://raw.githubusercontent.com/cltstl543/vramcheck/main/install.ps1 | iex
```

Or simulate any GPU / Mac rig before buying hardware:

```bash
# Simulate a 24 GB RTX 3090/4090 at 16K context
node ~/.vramcheck/bin/vramcheck.js --preset rtx-3090-24 --context 16384

# Simulate a 64 GB MacBook Pro M4 Max for Coding models at Q6_K
node ~/.vramcheck/bin/vramcheck.js --preset mac-m4-max-64 --category coding --quant Q6_K

# Custom rig JSON output (for scripts & coding agents)
node ~/.vramcheck/bin/vramcheck.js --vram 16 --ram 32 --context 32768 --json
```

---

## Real Terminal Output (`--preset rtx-3090-24 --context 16384`)

```text
VRAMCheck v1.0.0 — NVIDIA RTX 3090 / 4090 (24 GB)
  Memory: 24 GB VRAM · 64 GB RAM · ~1008 GB/s | Quant: Q4_K_M | Context: 16,384 tok
  Summary: 15 Ideal · 4 Fits · 2 Offload · 1 Too Large

  Recommended Top Pick Per Category:
    Chat       -> Qwen 3 30B-A3B (MoE)             21.08 GB  ~260 tok/s      ollama run qwen3:30b-a3b
    Coding     -> Devstral 24B                     17.45 GB  ~50 tok/s       ollama run devstral:24b
    Image      -> FLUX.1 Dev (FP8)                  14.5 GB  Full GPU VRAM   comfyui / flux-dev-fp8
    Vision     -> Qwen 2.5 VL 7B                    6.67 GB  ~144 tok/s      ollama run qwen2.5vl:7b
    Reasoning  -> DeepSeek-R1 Distill 8B            6.89 GB  ~150 tok/s      ollama run deepseek-r1:8b
    Audio      -> ACE Music V1 Flash (2B)              6 GB  Full GPU VRAM   git clone https://github.com/ACE-Music/ACE-Music-V1-Flash
```

---

## More Zero-Dep Open-Source Tools by `cltstl543`

- **[Awesome Rattle](https://github.com/cltstl543/awesome-rattle)** — Auto-updated (12h) ecosystem hub & cheatsheet for Anthropic's Rattle language.
- **[DeckCraft](https://github.com/cltstl543/deckcraft)** — Keynote-grade interactive HTML decks with 12 WCAG-AAA themes & Anti-Slop linter.
- **[TokenGuard](https://github.com/cltstl543/tokenguard)** — Repo context-bloat X-ray, offline multi-agent spend auditor & stdio MCP server.

---

## License

[MIT](LICENSE) — Pull requests to add new open-weight models or GPU presets are very welcome!
