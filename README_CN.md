<div align="center">

# VRAMCheck

**一条命令测清你的显卡或 Mac 到底能流畅跑哪些本地 AI 模型 —— 别再白下 40 GB 模型结果爆显存。**

自动探测硬件 · 精确权重 + KV-Cache 显存计算 · MoE 真实速度估算 · 免安装在线计算器 · 零依赖

[![在线硬件选型计算器](https://img.shields.io/badge/在线计算器-选显卡/Mac_秒出结果-34D399?style=for-the-badge)](https://cltstl543.github.io/vramcheck/)
[![CI](https://github.com/cltstl543/vramcheck/actions/workflows/ci.yml/badge.svg)](https://github.com/cltstl543/vramcheck/actions/workflows/ci.yml)
[![零依赖](https://img.shields.io/badge/运行时依赖-0-38BDF8.svg)](#)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

[English](README.md) | 简体中文

</div>

---

## 为什么做 VRAMCheck？

很多人想在自己电脑上跑本地大模型，最烦的就是：**拉了 20 多 GB 的权重，一开 32K 上下文直接 OOM 爆显存，或者掉进内存里慢成 1.8 tok/s 幻灯片。**

**VRAMCheck 用真实显存与带宽公式，100ms 告诉你电脑到底能跑啥：**
- **跨平台自动硬件检测**：自动识别 Windows / macOS（Apple Silicon 统一内存）/ Linux 显卡显存与内存，零外部依赖。
- **把 KV-Cache 算进去**：不再只看模型文件大小，支持切换 `4K → 128K` 上下文和 `Q4_K_M / Q6_K / Q8_0 / FP16` 量化精度。
- **区分 MoE 激活参数**：精准算出像 `Qwen 3 30B-A3B` 这类 MoE 模型为什么占 30B 的空间却能跑出 3B 的速度。
- **覆盖全栈本地 AI（22 个主流开源模型）**：对话、编程、推理、多模态视觉、生图（FLUX）、语音与音乐生成（Whisper / Kokoro TTS / ACE Music），每条附一键可复制运行命令。

👉 **[不想装命令行？直接打开在线交互计算器选你的显卡/Mac →](https://cltstl543.github.io/vramcheck/)**

---

## 一行命令运行

```bash
# macOS / Linux（自动探测本机硬件）
curl -fsSL https://raw.githubusercontent.com/cltstl543/vramcheck/main/install.sh | sh

# Windows PowerShell
irm https://raw.githubusercontent.com/cltstl543/vramcheck/main/install.ps1 | iex
```

买显卡/买 Mac 前也可以直接模拟任意配置：

```bash
# 模拟 24 GB RTX 3090/4090 开 16K 上下文
node ~/.vramcheck/bin/vramcheck.js --preset rtx-3090-24 --context 16384

# 模拟 64 GB MacBook Pro M4 Max 跑编程模型（Q6_K）
node ~/.vramcheck/bin/vramcheck.js --preset mac-m4-max-64 --category coding --quant Q6_K
```

---

## License

基于 [MIT](LICENSE) 开源，欢迎提 PR 补充最新开源模型与显卡预设。如果帮你省下了折腾爆显存的时间，欢迎点一颗 **★ Star**！
