#!/usr/bin/env node
/**
 * Chilun UI Official MCP Server (Model Context Protocol 2024-11-05, JSON-RPC 2.0 over stdio)
 * Works out of the box with Cursor, Claude Desktop / Claude Code, Windsurf, Cline, and Antigravity.
 *
 * Environment variables:
 *   CHILUN_API_URL     — Chilun registry API base URL (default: https://ui.chilunlab.com)
 *   CHILUN_LICENSE_KEY — Optional Pro / Enterprise license key (or reads ~/.chilun-ui/config.json)
 */
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline';

const SERVER_INFO = { name: 'chilun-ui-mcp', version: '1.0.0' };
const PROTOCOL_VERSION = '2024-11-05';
const GLOBAL_CFG_FILE = path.join(os.homedir(), '.chilun-ui', 'config.json');

function readGlobalConfig() {
  try {
    if (fs.existsSync(GLOBAL_CFG_FILE)) {
      return JSON.parse(fs.readFileSync(GLOBAL_CFG_FILE, 'utf8'));
    }
  } catch {
    // ignore
  }
  return {};
}

function getApiUrl() {
  return (
    process.env.CHILUN_API_URL ||
    readGlobalConfig().apiUrl ||
    'https://ui.chilunlab.com'
  ).replace(/\/+$/, '');
}

function getLicenseKey() {
  return (process.env.CHILUN_LICENSE_KEY || readGlobalConfig().licenseKey || '').trim();
}

async function apiRequest(route, opts = {}) {
  const url = `${getApiUrl()}${route}`;
  const key = getLicenseKey();
  const headers = {
    Accept: 'application/json',
    ...(key ? { 'X-Chilun-License': key } : {}),
    ...(opts.headers || {}),
  };
  const res = await fetch(url, { ...opts, headers });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

const TOOLS = [
  {
    name: 'search_ui_components',
    description:
      'Search Chilun UI interactive React + Tailwind CSS components by English or Chinese keyword, category, or tier (free/pro).',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search keyword in English or Chinese (e.g. "border", "marquee", "按钮", "chart")',
        },
        category: {
          type: 'string',
          description: 'Optional category ID (e.g. "components", "special-effects", "buttons", "backgrounds", "text-animations")',
        },
        tier: {
          type: 'string',
          enum: ['all', 'free', 'pro'],
          description: 'Filter by free open-source core or Pro pack (default: "all")',
        },
        limit: {
          type: 'number',
          description: 'Maximum results to return (default: 15, max: 50)',
        },
      },
      required: ['query'],
    },
  },
  {
    name: 'list_component_categories',
    description: 'List all Chilun UI component categories with total Free and Pro counts.',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
  {
    name: 'get_component_prompt',
    description:
      'Get the curated LLM engineering prompt for a specific Chilun UI component (free components unlocked by default; Pro components require CHILUN_LICENSE_KEY).',
    inputSchema: {
      type: 'object',
      properties: {
        componentId: {
          type: 'string',
          description: 'Component slug ID, e.g. "border-beam", "marquee", "animated-theme-toggler"',
        },
        lang: {
          type: 'string',
          enum: ['zh', 'en'],
          description: 'Prompt language: "zh" (Chinese) or "en" (English). Defaults to "en".',
        },
        mode: {
          type: 'string',
          enum: ['full', 'quick'],
          description: 'Prompt detail level for Chinese prompts (default: "full").',
        },
      },
      required: ['componentId'],
    },
  },
  {
    name: 'get_component_source',
    description:
      'Retrieve drop-in TypeScript component source code, companion CSS keyframes, usage example, and peer dependencies for a Chilun UI component.',
    inputSchema: {
      type: 'object',
      properties: {
        componentId: {
          type: 'string',
          description: 'Component slug ID, e.g. "border-beam", "marquee", "dock"',
        },
      },
      required: ['componentId'],
    },
  },
  {
    name: 'check_license_status',
    description: 'Verify current CHILUN_LICENSE_KEY status and unlocked tier (free / pro / enterprise).',
    inputSchema: {
      type: 'object',
      properties: {},
    },
  },
];

async function callTool(name, args = {}) {
  if (name === 'list_component_categories') {
    const { ok, data } = await apiRequest('/api/registry/index');
    if (!ok) return textResult(`Registry error: ${data.message || 'Unavailable'}`, true);
    const lines = [
      `Chilun UI Registry — ${data.total} Interactive Motion Components (${data.freeCount} Free Open-Source / ${data.proCount} Pro)`,
      '',
      ...data.categories.map((cat) => {
        const items = data.items.filter((i) => i.category === cat.id);
        const free = items.filter((i) => i.tier === 'free').length;
        const pro = items.filter((i) => i.tier === 'pro').length;
        return `- \`${cat.id}\` (${cat.labelEn} / ${cat.label}): ${items.length} total (${free} free, ${pro} pro)`;
      }),
    ];
    return textResult(lines.join('\n'));
  }

  if (name === 'search_ui_components') {
    const q = String(args.query || '').trim().toLowerCase();
    const tier = args.tier || 'all';
    const limit = Math.max(1, Math.min(50, Number(args.limit) || 15));
    const { ok, data } = await apiRequest('/api/registry/index');
    if (!ok) return textResult(`Registry error: ${data.message || 'Unavailable'}`, true);

    let items = data.items || [];
    if (args.category) items = items.filter((i) => i.category === args.category);
    if (tier !== 'all') items = items.filter((i) => i.tier === tier);
    if (q) {
      items = items.filter((i) =>
        `${i.id} ${i.title} ${i.zhTitle} ${i.zhDesc} ${i.enDesc} ${i.category}`
          .toLowerCase()
          .includes(q)
      );
    }

    if (items.length === 0) {
      return textResult(`No components matched "${q}". Try broader terms like "button", "border", "text", "card", or "background".`);
    }

    const lines = [
      `Found ${items.length} matching component(s) (showing up to ${limit}):`,
      '',
      ...items.slice(0, limit).map(
        (i) =>
          `- **${i.id}** [${i.tier.toUpperCase()}] — ${i.title} (${i.zhTitle}): ${i.enDesc || i.zhDesc}`
      ),
      '',
      'Use `get_component_source` or `get_component_prompt` with any `componentId` above.',
    ];
    return textResult(lines.join('\n'));
  }

  if (name === 'get_component_prompt') {
    const id = String(args.componentId || '').trim();
    const lang = args.lang === 'zh' ? 'zh' : 'en';
    const mode = args.mode === 'quick' ? 'quick' : 'full';
    const { status, ok, data } = await apiRequest(`/api/registry/item/${encodeURIComponent(id)}`);
    if (status === 402 && data.locked) {
      return textResult(
        [
          `[PRO LOCKED] "${id}" (${data.title} / ${data.zhTitle}) requires a Chilun UI Pro License Key.`,
          '',
          'Preview:',
          lang === 'zh' ? data.previewPromptZh : data.previewPromptEn,
          '',
          'How to unlock:',
          '1. Configure `CHILUN_LICENSE_KEY="CHILUN-PRO-XXXX-XXXX-XXXX"` in your MCP server env, OR run `npx chilun-ui activate <KEY>`.',
          '2. Contact chilunlab@163.com to obtain a Pro or Enterprise license key.',
        ].join('\n')
      );
    }
    if (!ok) return textResult(`Component "${id}" error: ${data.message || status}`, true);
    const promptText =
      lang === 'en' ? data.prompts?.en : mode === 'quick' ? data.prompts?.quick : data.prompts?.full;
    return textResult(promptText || 'No prompt available.');
  }

  if (name === 'get_component_source') {
    const id = String(args.componentId || '').trim();
    const { status, ok, data } = await apiRequest(`/api/registry/item/${encodeURIComponent(id)}`);
    if (status === 402 && data.locked) {
      return textResult(
        `[PRO LOCKED] "${id}" (${data.title}) is a Pro component. Set CHILUN_LICENSE_KEY in your MCP config or run \`npx chilun-ui activate <KEY>\` to unlock full source code.`
      );
    }
    if (!ok) return textResult(`Component "${id}" error: ${data.message || status}`, true);

    const sections = [
      `# ${data.title} (${data.zhTitle}) [${data.tier.toUpperCase()}]`,
      `Dependencies: ${(data.dependencies || []).length ? data.dependencies.join(', ') : 'None (pure React + Tailwind CSS)'}`,
      `CLI equivalent: \`npx chilun-ui add ${data.id}\``,
    ];

    for (const f of data.files || []) {
      sections.push('', `## Component File: \`${f.filename}\``, '```tsx', f.content, '```');
    }

    if (data.cssSnippet && data.cssSnippet.trim()) {
      sections.push('', '## Companion CSS Keyframes', '```css', data.cssSnippet.trim(), '```');
    }

    const firstDemo = Object.values(data.demos || {})[0];
    if (firstDemo?.content) {
      sections.push('', `## Usage Example: \`${firstDemo.filename}\``, '```tsx', firstDemo.content, '```');
    }

    return textResult(sections.join('\n'));
  }

  if (name === 'check_license_status') {
    const key = getLicenseKey();
    if (!key) {
      return textResult(
        `Active Plan: FREE (120 open-source components unlocked).\nRegistry: ${getApiUrl()}\nSet CHILUN_LICENSE_KEY to unlock all 50 Pro widgets, charts, and full prompt packs.`
      );
    }
    const { ok, data } = await apiRequest('/api/license/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: key }),
    });
    if (ok && data.valid) {
      return textResult(
        `Active Plan: ${String(data.plan).toUpperCase()} (All 170+ components & Pro prompt packs unlocked!)\nRegistry: ${getApiUrl()}`
      );
    }
    return textResult(`License key is invalid or revoked. Falling back to FREE tier.\nRegistry: ${getApiUrl()}`);
  }

  return textResult(`Unknown tool: ${name}`, true);
}

function textResult(text, isError = false) {
  return {
    content: [{ type: 'text', text }],
    ...(isError ? { isError: true } : {}),
  };
}

function sendJson(obj) {
  process.stdout.write(JSON.stringify(obj) + '\n');
}

async function handleRequest(msg) {
  const { id, method, params } = msg;
  // Ignore notifications (no id)
  if (id === undefined || id === null) return;

  try {
    if (method === 'initialize') {
      sendJson({
        jsonrpc: '2.0',
        id,
        result: {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: { tools: {}, resources: {} },
          serverInfo: SERVER_INFO,
        },
      });
      return;
    }

    if (method === 'ping') {
      sendJson({ jsonrpc: '2.0', id, result: {} });
      return;
    }

    if (method === 'tools/list') {
      sendJson({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
      return;
    }

    if (method === 'tools/call') {
      const result = await callTool(params?.name, params?.arguments || {});
      sendJson({ jsonrpc: '2.0', id, result });
      return;
    }

    if (method === 'resources/list') {
      sendJson({
        jsonrpc: '2.0',
        id,
        result: {
          resources: [
            {
              uri: 'chilun://catalog/index',
              name: 'Chilun UI Component Index',
              description: 'Complete searchable index of Chilun UI interactive React components (Free + Pro)',
              mimeType: 'application/json',
            },
          ],
        },
      });
      return;
    }

    if (method === 'resources/read') {
      if (params?.uri === 'chilun://catalog/index') {
        const { data } = await apiRequest('/api/registry/index');
        sendJson({
          jsonrpc: '2.0',
          id,
          result: {
            contents: [
              {
                uri: 'chilun://catalog/index',
                mimeType: 'application/json',
                text: JSON.stringify(data, null, 2),
              },
            ],
          },
        });
        return;
      }
      sendJson({
        jsonrpc: '2.0',
        id,
        error: { code: -32602, message: `Unknown resource URI: ${params?.uri}` },
      });
      return;
    }

    sendJson({
      jsonrpc: '2.0',
      id,
      error: { code: -32601, message: `Method not found: ${method}` },
    });
  } catch (err) {
    sendJson({
      jsonrpc: '2.0',
      id,
      error: { code: -32603, message: err?.message || 'Internal server error' },
    });
  }
}

const rl = readline.createInterface({ input: process.stdin, terminal: false });
rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  try {
    const parsed = JSON.parse(trimmed);
    handleRequest(parsed);
  } catch {
    // Ignore malformed lines
  }
});
