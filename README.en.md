<div align="center">

# ⚙️ Chilun UI

**AI-Native Interactive UI Asset Library & Engineering Prompt Engine**

11,997+ live interactive assets · Curated LLM reproduction prompts · Drop-in CLI (`npx chilun-ui`) · Official MCP Server for Cursor, Claude & Antigravity

<p align="center">
  <a href="https://ui.chilunlab.com"><strong>🌐 Live Demo (ui.chilunlab.com)</strong></a> ·
  <a href="./README.md">简体中文</a> ·
  <a href="./README.en.md"><strong>English</strong></a>
</p>

<p align="center">
  <a href="https://github.com/chilunlab/chilun-ui/stargazers"><img src="https://img.shields.io/github/stars/chilunlab/chilun-ui?style=flat-square&color=09090b&logo=github" alt="GitHub Stars" /></a>
  <img src="https://img.shields.io/badge/Assets-11%2C997%2B-09090b?style=flat-square" alt="11,997+ Assets" />
  <img src="https://img.shields.io/badge/React-19-09090b?style=flat-square&logo=react&logoColor=white" alt="React 19" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4-09090b?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
  <img src="https://img.shields.io/badge/TypeScript-5.8-09090b?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/MCP-Ready-10b981?style=flat-square" alt="MCP Ready" />
  <a href="https://glama.ai/mcp/servers/@chilunlab/chilun-ui"><img src="https://glama.ai/mcp/servers/@chilunlab/chilun-ui/badges/score.svg" alt="Glama MCP Server" /></a>
  <img src="https://img.shields.io/badge/License-MIT-09090b?style=flat-square" alt="MIT License" />
</p>

<br />

<a href="https://ui.chilunlab.com">
  <img src="./public/og-cover.png" alt="Chilun UI — 11,997+ Interactive UI Assets, AI Prompts, CLI & MCP" width="100%" />
</a>

</div>

---

## ✨ Why Chilun UI?

When building interfaces with **Cursor, Claude Code, Antigravity, or Windsurf**, developers face two recurring bottlenecks:

1. Seeing an extraordinary UI interaction but struggling to describe its exact mechanics, props, and CSS keyframes in a prompt.
2. Jumping across a dozen separate sites for components, palettes, gradients, icons, font pairings, and geometric textures.

**Chilun UI** unifies **live interactive previews + high-signal LLM engineering prompts + drop-in TypeScript source + CLI + MCP Server** in a single minimalist monochrome studio:

- **100% Live Previews** — Zero static mockups; every animation, micro-interaction, color ramp, font pairing, and SVG asset renders interactively in real time.
- **LLM-Ready Engineering Prompts** — Every asset ships with clean, bilingual (EN/ZH) prompts covering core animation mechanics, TypeScript Props, and companion CSS keyframes.
- **Zero-Friction CLI & MCP** — Install components via `npx chilun-ui add border-beam` or connect `chilun-ui-mcp` so your AI coding agent searches and fetches verified code directly.
- **Circular View-Transition Theme & Bilingual UI** — Instant light/dark circular reveal and one-click EN/ZH toggle.

---

## 📦 6 Curated Asset Hubs (11,997 Verified Assets)

| Hub | Count | What's Inside |
| :--- | :---: | :--- |
| **Components** | **1,592** | 170 live React + Motion effects · 475 cross-platform standard components · 842 Shadow DOM micro-effects · 105 pure CSS keyframes |
| **Patterns** | **987** | 817 responsive UI blocks · 36 interactive Web/Mobile/Mini-App UX flows · 134 brand `DESIGN.md` design system specs |
| **Colors** | **1,587** | 1,008 curated palettes · 540 multi-angle gradients · 39 Tailwind v4 OKLCH & Open Color scales · Live 50–950 brand ramp & WCAG contrast generator |
| **Icons** | **4,126** | 14 bundled offline vector icon libraries · Live tinting & sizing · One-click SVG & React JSX export |
| **Typography** | **2,401** | 8 curated pairings · 12 CJK fonts · 2,381 global web fonts · Live specimen editor & Tailwind `@theme` CSS |
| **Graphics** | **1,304** | 1,072 tintable vector illustrations & pictograms · 232 zero-image SVG/CSS seamless geometric background patterns |

---

## 🚀 Quick Start (3 Ways to Use)

### 1. CLI Installer (`npx chilun-ui`)

```bash
# Initialize chilun.json & cn() helper
npx chilun-ui init

# Browse free open-source components (120 core components free forever)
npx chilun-ui list --free
npx chilun-ui search border

# Add component TSX + CSS keyframes directly into your repo
npx chilun-ui add border-beam marquee animated-theme-toggler

# Print the LLM-ready English engineering prompt
npx chilun-ui prompt border-beam --en

# Activate a Pro license key to unlock all 50 extended Pro widgets & charts
npx chilun-ui activate CHILUN-PRO-XXXX-XXXX-XXXX
```

### 2. MCP Server (Cursor / Antigravity / Claude Code / Windsurf / Trae / WorkBuddy / VS Code)

Connects to `https://ui.chilunlab.com` automatically and auto-loads any local Pro key saved via `npx chilun-ui activate`:

- **Cursor / Antigravity / Windsurf / Trae / Qoder / Cline / Claude Desktop** (`.cursor/mcp.json` or `~/.gemini/config/mcp_config.json`):
```json
{
  "mcpServers": {
    "chilun-ui": {
      "command": "npx",
      "args": ["-y", "chilun-ui-mcp"]
    }
  }
}
```

- **Claude Code / OpenAI Codex CLI** (one-line setup):
```bash
claude mcp add chilun-ui -- npx -y chilun-ui-mcp
# or Codex CLI:
codex mcp add chilun-ui -- npx -y chilun-ui-mcp
```

- **VS Code / GitHub Copilot** (`.vscode/mcp.json`):
```json
{
  "servers": {
    "chilun-ui": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "chilun-ui-mcp"]
    }
  }
}
```

- **WorkBuddy / Cherry Studio / GUI single-server modals** (Name: `chilun-ui`, no outer `mcpServers` wrapper):
```json
{
  "type": "stdio",
  "command": "npx",
  "args": ["-y", "chilun-ui-mcp"]
}
```

Available MCP tools: `search_ui_components`, `list_component_categories`, `get_component_prompt`, `get_component_source`, `check_license_status`.

#### Try Online on Glama

[![Chilun UI MCP server](https://glama.ai/mcp/servers/@chilunlab/chilun-ui/badge)](https://glama.ai/mcp/servers/@chilunlab/chilun-ui)

Before installing, visit the [Chilun UI Glama MCP server listing](https://glama.ai/mcp/servers/@chilunlab/chilun-ui) to:
- browse the server's 5 tools and check its quality score;
- test the server online using [MCP Inspector](https://glama.ai/mcp/inspector).

### 3. Self-Host the Full Stack (React 19 + Express + MySQL 8.0)

```bash
git clone https://github.com/chilunlab/chilun-ui.git
cd chilun-ui
npm install
cp .env.example .env   # Fill in MySQL 8.0 & optional SMTP / Creem credentials

# Terminal 1: Start Express API (auto-creates database & 5 tables on boot)
npm run server

# Terminal 2: Start Vite frontend (http://localhost:5173)
npm run dev
```

Generate Pro / Enterprise license keys in MySQL:

```bash
npm run license:gen -- --plan pro --count 5 --seats 1 --note "creem-batch"
```

---

## 💼 Pro License, Custom Development & Sponsorship

Maintained by **CHILUN LAB (Zhengzhou Chilun Studio)**.

- **Global Pro Store (Visa / Mastercard / Apple Pay / Google Pay)**: [creem.io/stores/chilun-ui](https://www.creem.io/stores/chilun-ui) (`$5/mo` Monthly or `$29` Lifetime — instant email delivery & automatic account Pro upgrade).
- **China (WeChat / Alipay)**: [ifdian.net/a/chilunlab](https://ifdian.net/a/chilunlab) (`¥18/mo` or `¥99` Lifetime).
- **Need a bespoke Website, SaaS Dashboard, or Mini-Program?** Reach out directly at [chilunlab@163.com](mailto:chilunlab@163.com).
- **Support open-source development**: Star the repository or use the in-app **Sponsor / Pro** panel!

## 📄 License

Core platform and open-source components are released under the [MIT License](./LICENSE).
