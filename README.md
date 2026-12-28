<div align="center">

# ⚙️ 齿轮组件库 · Chilun UI

**面向 AI 编程时代的极简交互组件库与工程提示词引擎**

11,997+ 实时可交互 UI 资产 · 每项附带精准 LLM 复刻提示词 · 原生支持 CLI 一键安装与 MCP 协议接入

<p align="center">
  <a href="https://ui.chilunlab.com"><strong>🌐 在线体验（ui.chilunlab.com）</strong></a> ·
  <a href="./README.md"><strong>简体中文</strong></a> ·
  <a href="./README.en.md">English</a>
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

## ✨ 为什么做齿轮组件库？

在使用 **Cursor、Claude Code、Antigravity、Windsurf、ChatGPT** 写前端页面时，开发者最常遇到两个痛点：

1. **看见炫酷特效，却不知道怎么用提示词准确描述给大模型**——写太笼统模型生成廉价模板，写太长又耗时；
2. **传统组件库只给代码片段，缺乏全链路视觉资产**——配色、渐变、图标、字体、底纹、品牌规范散落在十几个网站里。

**齿轮组件库（Chilun UI）** 用一套极简黑白单色工作台，将 **实时预览 + 高密度 AI 复刻提示词 + Drop-in 源码 + `npx` CLI + MCP Server** 合为一体：

- **所见即所得**：拒绝假截图，全部组件、微动效、渐变、图标、字体均在浏览器实时渲染交互。
- **提示词工程标准**：每一项资产均提供精炼、结构化的中英文 LLM 提示词（含核心实现机制、Props 契约与配套 CSS），粘贴给主流大模型即可一次还原。
- **开箱即用 CLI & MCP**：支持 `npx chilun-ui add border-beam` 一键写入代码，也支持以 MCP 插件形式直接接入 Cursor / Claude / Antigravity，让 AI 自己检索并安装组件。
- **原生双语 & 圆形视图过渡主题**：右上角一键切换纯中文 / 纯英文界面，基于浏览器 View Transitions API 实现丝滑圆形扩散明暗切换。

---

## 📦 六大资产矩阵（共 11,997 项实测资产）

| 板块 | 资产规模 | 包含内容 |
| :--- | :---: | :--- |
| **交互组件** (`Components`) | **1,592** | 170 款 React + Motion 动态交互特效 · 475 款 Web/App/小程序标准组件 · 842 款 Shadow DOM 微动效 · 105 款纯 CSS 关键帧 |
| **界面规范** (`Patterns`) | **987** | 817 套响应式落地页/仪表盘区块 · 36 套 Web/App/小程序交互流程 · 134 套知名品牌 `DESIGN.md` 设计语言规范 |
| **色彩方案** (`Colors`) | **1,587** | 1,008 套双语精选调色板 · 540 款多角度流光渐变 · 39 组 Tailwind v4 OKLCH & Open Color 色阶 · 实时品牌 50–950 色阶与 WCAG 对比度生成器 |
| **矢量图标** (`Icons`) | **4,126** | 本地离线内置 14 大主流矢量图标集 · 实时调色与缩放 · 一键导出 SVG / React TSX 源码 |
| **字体排版** (`Typography`) | **2,401** | 8 套精选标题/正文/等宽搭配 · 12 款优质中文字体 · 2,381 款全球字体目录 · 实时输入试写与 `@theme` 代码 |
| **插画纹理** (`Graphics`) | **1,304** | 1,072 幅一键换色矢量插画与图腾 · 232 款零图片依赖 SVG / CSS 无缝平铺几何底纹 |

---

## 🚀 三种极速使用方式

### 方式一：网页端预览 + 一键复制 AI 提示词

浏览任意组件或设计资产 → 查看实时交互效果 → 复制精炼的「完整提示词」或「附带源码复制」 → 直接粘贴到 **Cursor / Claude / Antigravity / Windsurf** 生成目标界面。

---

### 方式二：CLI 一键安装组件（`npx chilun-ui`）

> 位于 [`packages/chilun-ui`](packages/chilun-ui)，零第三方依赖，支持 Vite / Next.js / React + Tailwind CSS 项目。

```bash
# 1. 初始化配置文件 chilun.json 与 cn() 工具函数
npx chilun-ui init

# 2. 检索或查看可用组件列表（120 款核心基础组件永久免费）
npx chilun-ui list --free
npx chilun-ui search border

# 3. 一键安装组件源码与配套 CSS 关键帧到项目
npx chilun-ui add border-beam marquee animated-theme-toggler

# 4. 直接在终端输出 LLM 复刻提示词（支持中英文）
npx chilun-ui prompt border-beam --en

# 5. （可选）激活 Pro / 企业版授权码解锁全部 50 款扩展微件与图表
npx chilun-ui activate CHILUN-PRO-XXXX-XXXX-XXXX
```

---

### 方式三：作为 MCP 插件接入主流 AI 编程工具（零配置直连）

> 位于 [`packages/chilun-mcp`](packages/chilun-mcp)（npm 包名 `chilun-ui-mcp`），默认直连 `https://ui.chilunlab.com`，如已执行 `npx chilun-ui activate` 会自动共享本机 Pro 权限。

#### 1. Cursor / Antigravity / Windsurf / Trae / 通义灵码 / Qoder / Cline / Claude Desktop
粘贴到对应客户端的 MCP 配置文件（如 `.cursor/mcp.json`、`~/.gemini/config/mcp_config.json`）：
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

#### 2. 腾讯 WorkBuddy / CodeBuddy · Cherry Studio · 通用单服务弹窗
在「添加 MCP 服务器」弹窗中，名称填 `chilun-ui`，JSON 框粘贴单服务配置（不要外层 `mcpServers`）：
```json
{
  "type": "stdio",
  "command": "npx",
  "args": ["-y", "chilun-ui-mcp"]
}
```
*(如直接编辑 `~/.codebuddy/.mcp.json` 文件，则与上方一样外层包一层 `"mcpServers": { "chilun-ui": ... }`。)*

#### 3. Claude Code / OpenAI Codex CLI（终端一行安装）
```bash
# Claude Code
claude mcp add chilun-ui -- npx -y chilun-ui-mcp

# OpenAI Codex CLI
codex mcp add chilun-ui -- npx -y chilun-ui-mcp
```

#### 4. VS Code / GitHub Copilot（`.vscode/mcp.json`）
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

> 如需在配置文件中手动指定 Pro 授权码，在 `"chilun-ui"` 内加入 `"env": { "CHILUN_LICENSE_KEY": "CHILUN-PRO-XXXX-XXXX-XXXX" }` 即可。

接入后，直接在 AI 对话框里说：
> *“用 `chilun-ui` 帮我搜索一个流光边框特效，获取源码并集成到我的定价卡片里。”*

**内置 5 个 MCP 工具**：
- `search_ui_components` — 按中英文关键词、分类、免费/Pro 级别检索组件
- `list_component_categories` — 查看全部分类与数量统计
- `get_component_prompt` — 获取指定组件的中英文 LLM 工程复刻提示词
- `get_component_source` — 获取完整 TSX 源码、配套 CSS 关键帧、使用示例与依赖列表
- `check_license_status` — 查询当前 `CHILUN_LICENSE_KEY` 的授权等级

#### 在线试用与质量评分（Glama MCP 目录）

[![Chilun UI MCP server](https://glama.ai/mcp/servers/@chilunlab/chilun-ui/badge)](https://glama.ai/mcp/servers/@chilunlab/chilun-ui)

安装前，你可以在 [Glama MCP 服务器主页](https://glama.ai/mcp/servers/@chilunlab/chilun-ui) 直接：
- 浏览全部 5 个 MCP 工具 Schema 并查看服务器质量评分；
- 使用 [MCP Inspector](https://glama.ai/mcp/inspector) 在线交互调试 `chilun-ui-mcp`。

---

## 🛠️ 本地开发与私有部署

### 环境要求
- **Node.js** `>= 18.0`（推荐 20+）
- **MySQL** `>= 8.0`（用于邮箱验证码登录、会话持久化、赞赏致谢墙与 Pro 授权码校验）

### 1. 克隆并安装依赖

```bash
git clone https://github.com/chilunlab/chilun-ui.git
# 国内镜像：git clone https://gitee.com/chilunlab/chilun-ui.git
cd chilun-ui
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env` 并填写您的数据库连接与可选发信配置：

```bash
cp .env.example .env
```

```env
PORT=3001

# MySQL 8.0（启动后端时自动创建 chilun_ui 库与全部 4 张表）
MYSQL_HOST=127.0.0.1
MYSQL_PORT=3306
MYSQL_USER=root
MYSQL_PASSWORD=your-password
MYSQL_DATABASE=chilun_ui
AUTH_SECRET=replace-with-64-char-random-secret

# 邮箱验证码 SMTP（支持 163 / QQ / 阿里云邮件推送 / Resend，不填则运行在本地联调模式）
SMTP_HOST=smtp.163.com
SMTP_PORT=465
SMTP_SECURE=true
SMTP_USER=your-email@163.com
SMTP_PASS=your-smtp-auth-code
SMTP_FROM=your-email@163.com

# 赞赏收款码与双通道自动发码 Webhook（国内爱发电 + 海外 Creem）
CONTACT_EMAIL=chilunlab@163.com
SPONSOR_AFDIAN_URL=https://ifdian.net/a/chilunlab
AFDIAN_WEBHOOK_SECRET=
CREEM_API_KEY=
CREEM_WEBHOOK_SECRET=
CREEM_STORE_URL=https://www.creem.io/stores/chilun-ui
```

> ⚠️ **安全提示**：`.env` 已在 `.gitignore` 中忽略，请勿将真实数据库密码与 SMTP 授权码提交至公开仓库。

### 3. 启动服务

```bash
# 终端 1：启动后端 API 服务（端口 3001，自动建库建表）
npm run server

# 终端 2：启动前端开发服务（端口 5173，自动代理 /api -> 3001）
npm run dev
```

访问 `http://localhost:5173` 即可预览完整站点。

### 4. 生成 Pro / 企业版激活码（管理员工具）

```bash
# 生成 5 个 Pro 永久激活码并写入 MySQL
npm run license:gen -- --plan pro --count 5 --seats 1 --note "batch-01"

# 生成企业团队多席位激活码（10 人共用，有效期 365 天）
npm run license:gen -- --plan enterprise --count 1 --seats 10 --days 365 --note "enterprise-team"
```

---

## 💎 开源模式与 Pro 授权说明

| 能力对比 | 开源免费版 (`MIT`) | Pro / 企业版 (`License Key`) |
| :--- | :---: | :---: |
| 120 款核心基础动效组件 + 全部标准组件 / 配色 / 图标 / 字体 / 底纹 | ✅ 永久免费 | ✅ 全量解锁 |
| 50 款 Pro 扩展微件、动态数据图表与 AI 专属组件 | 仅预览 | ✅ 完整源码 + 提示词 |
| `npx chilun-ui` CLI 安装与 MCP Server 接入 | ✅ 120 款免费 | ✅ 全量 170+ 解锁 |
| 商用项目授权与持续更新 | ✅ 支持 | ✅ 永久/多席位商用 |

---

## 💼 高颜值定制开发与赞赏支持

本项目由 **CHILUN LAB · 郑州驰轮网络科技工作室** 开源维护。

- **官网 / SaaS / 小程序高颜值定制咨询**：如果您需要品牌官网升级、AI 产品前端界面、SaaS 控制台或微信小程序定制开发，欢迎直接联系：[chilunlab@163.com](mailto:chilunlab@163.com)
- **Pro 授权与赞赏支持**：
  - 🇨🇳 国内（微信 / 支付宝）：官方爱发电主页 [ifdian.net/a/chilunlab](https://ifdian.net/a/chilunlab)（¥18/月 · ¥99 永久买断）
  - 🌍 海外（Visa / Mastercard / Apple Pay / Google Pay）：官方 Creem 商店 [creem.io/stores/chilun-ui](https://www.creem.io/stores/chilun-ui)（$5/mo · $29 Lifetime）
  - 欢迎点亮右上角 **Star ⭐** 支持项目持续进化 ☕！

---

## 📄 开源协议

核心框架与基础组件基于 [MIT License](./LICENSE) 开源。
