#!/usr/bin/env node
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const GLOBAL_CFG_DIR = path.join(os.homedir(), '.chilun-ui');
const GLOBAL_CFG_FILE = path.join(GLOBAL_CFG_DIR, 'config.json');
const LOCAL_CFG_FILE = path.join(process.cwd(), 'chilun.json');
const DEFAULT_API_URL = 'https://ui.chilunlab.com';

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

function writeGlobalConfig(patch) {
  const next = { ...readGlobalConfig(), ...patch };
  fs.mkdirSync(GLOBAL_CFG_DIR, { recursive: true });
  fs.writeFileSync(GLOBAL_CFG_FILE, JSON.stringify(next, null, 2) + '\n', 'utf8');
  return next;
}

function readLocalConfig() {
  try {
    if (fs.existsSync(LOCAL_CFG_FILE)) {
      return JSON.parse(fs.readFileSync(LOCAL_CFG_FILE, 'utf8'));
    }
  } catch {
    // ignore
  }
  return {
    componentsDir: 'src/components/chilun',
    cssFile: 'src/styles/chilun-animations.css',
    utilsFile: 'src/lib/utils.ts',
  };
}

function getApiUrl() {
  const globalCfg = readGlobalConfig();
  const localCfg = readLocalConfig();
  return (
    process.env.CHILUN_API_URL ||
    localCfg.apiUrl ||
    globalCfg.apiUrl ||
    DEFAULT_API_URL
  ).replace(/\/+$/, '');
}

function getLicenseKey() {
  return (process.env.CHILUN_LICENSE_KEY || readGlobalConfig().licenseKey || '').trim();
}

function maskKey(k) {
  if (!k) return '(none)';
  if (k.length <= 12) return '****';
  return `${k.slice(0, 10)}...${k.slice(-4)}`;
}

async function apiFetch(route, opts = {}) {
  const url = `${getApiUrl()}${route}`;
  const key = getLicenseKey();
  const headers = {
    Accept: 'application/json',
    ...(key ? { 'X-Chilun-License': key } : {}),
    ...(opts.headers || {}),
  };
  let res;
  try {
    res = await fetch(url, { ...opts, headers });
  } catch (err) {
    console.error(`\n[chilun-ui] Unable to reach registry at ${url}`);
    console.error(`Hint: Check network connectivity or set a custom registry via:\n  npx chilun-ui config set-url https://ui.chilunlab.com\n`);
    process.exit(1);
  }
  const data = await res.json().catch(() => ({}));
  return { status: res.status, ok: res.ok, data };
}

function printHelp() {
  console.log(`
Chilun UI CLI (齿轮组件库) v1.0.0

Usage:
  npx chilun-ui init                           Create chilun.json & cn() helper
  npx chilun-ui list [--free|--pro] [--cat X]  List available UI components
  npx chilun-ui search <keyword>               Search components (ZH / EN)
  npx chilun-ui add <id...> [--yes]            Install component TSX + CSS into project
  npx chilun-ui prompt <id> [--en|--quick]     Print LLM-ready engineering prompt
  npx chilun-ui activate <LICENSE_KEY>         Activate Pro / Enterprise license key
  npx chilun-ui whoami                         Show current license tier & registry URL
  npx chilun-ui config set-url <URL>           Point CLI to a custom Chilun registry URL

Examples:
  npx chilun-ui add border-beam marquee
  npx chilun-ui prompt animated-theme-toggler --en
  npx chilun-ui activate CHILUN-PRO-XXXX-XXXX-XXXX
`);
}

async function cmdInit() {
  const cfg = {
    $schema: 'https://chilun.tech/schema/chilun.json',
    componentsDir: 'src/components/chilun',
    cssFile: 'src/styles/chilun-animations.css',
    utilsFile: 'src/lib/utils.ts',
    apiUrl: getApiUrl(),
  };
  fs.writeFileSync(LOCAL_CFG_FILE, JSON.stringify(cfg, null, 2) + '\n', 'utf8');
  console.log(`✓ Created ${path.relative(process.cwd(), LOCAL_CFG_FILE)}`);

  const utilsPath = path.resolve(process.cwd(), cfg.utilsFile);
  if (!fs.existsSync(utilsPath)) {
    fs.mkdirSync(path.dirname(utilsPath), { recursive: true });
    fs.writeFileSync(
      utilsPath,
      `import { clsx, type ClassValue } from "clsx"\nimport { twMerge } from "tailwind-merge"\n\nexport function cn(...inputs: ClassValue[]) {\n  return twMerge(clsx(inputs))\n}\n`,
      'utf8'
    );
    console.log(`✓ Created ${cfg.utilsFile}`);
  } else {
    console.log(`• Kept existing ${cfg.utilsFile}`);
  }
  console.log(`\nReady! Try installing a free component:\n  npx chilun-ui add border-beam\n`);
}

async function cmdList(args) {
  const onlyFree = args.includes('--free');
  const onlyPro = args.includes('--pro');
  const catIdx = args.findIndex((a) => a === '--cat' || a === '--category');
  const catFilter = catIdx >= 0 ? args[catIdx + 1] : null;

  const { ok, data } = await apiFetch('/api/registry/index');
  if (!ok || !data.items) {
    console.error('Failed to fetch registry index.');
    process.exit(1);
  }

  let list = data.items;
  if (onlyFree) list = list.filter((i) => i.tier === 'free');
  if (onlyPro) list = list.filter((i) => i.tier === 'pro');
  if (catFilter) list = list.filter((i) => i.category === catFilter);

  console.log(
    `\nChilun UI Registry — ${list.length} components (${data.freeCount} Free / ${data.proCount} Pro)\n`
  );
  for (const item of list) {
    const tag = item.tier === 'pro' ? '[PRO] ' : '[FREE]';
    console.log(`  ${tag} ${item.id.padEnd(28)} ${item.zhTitle} (${item.title})`);
  }
  console.log(`\nInstall any component: npx chilun-ui add <id>\n`);
}

async function cmdSearch(args) {
  const q = args.join(' ').trim().toLowerCase();
  if (!q) {
    console.error('Usage: npx chilun-ui search <keyword>');
    process.exit(1);
  }
  const { ok, data } = await apiFetch('/api/registry/index');
  if (!ok || !data.items) {
    console.error('Failed to fetch registry index.');
    process.exit(1);
  }
  const hits = data.items.filter((i) =>
    `${i.id} ${i.title} ${i.zhTitle} ${i.zhDesc} ${i.enDesc} ${i.category}`.toLowerCase().includes(q)
  );
  console.log(`\nFound ${hits.length} component(s) matching "${q}":\n`);
  for (const item of hits.slice(0, 30)) {
    const tag = item.tier === 'pro' ? '[PRO] ' : '[FREE]';
    console.log(`  ${tag} ${item.id.padEnd(28)} ${item.zhTitle} — ${item.zhDesc}`);
  }
  console.log('');
}

async function cmdAdd(args) {
  const ids = args.filter((a) => !a.startsWith('-'));
  if (ids.length === 0) {
    console.error('Usage: npx chilun-ui add <component-id> [component-id...]');
    process.exit(1);
  }

  const localCfg = readLocalConfig();
  const targetDir = path.resolve(process.cwd(), localCfg.componentsDir || 'src/components/chilun');
  const cssPath = path.resolve(process.cwd(), localCfg.cssFile || 'src/styles/chilun-animations.css');
  const allDeps = new Set();

  for (const id of ids) {
    const { status, ok, data } = await apiFetch(`/api/registry/item/${encodeURIComponent(id)}`);
    if (status === 402 && data.locked) {
      console.error(`\n🔒 "${id}" (${data.zhTitle}) is a Chilun UI Pro component.`);
      console.error(`   Preview: ${data.zhDesc}`);
      console.error(`   Activate Pro key: npx chilun-ui activate CHILUN-PRO-XXXX-XXXX-XXXX`);
      console.error(`   Need a Pro key? Contact chilunlab@163.com\n`);
      continue;
    }
    if (!ok) {
      console.error(`✗ Failed to fetch "${id}": ${data.message || status}`);
      continue;
    }

    fs.mkdirSync(targetDir, { recursive: true });
    for (const file of data.files || []) {
      const outPath = path.join(targetDir, file.filename || `${id}.tsx`);
      fs.writeFileSync(outPath, file.content, 'utf8');
      console.log(`✓ Installed ${path.relative(process.cwd(), outPath)} [${data.tier.toUpperCase()}]`);
    }

    if (data.cssSnippet && data.cssSnippet.trim()) {
      fs.mkdirSync(path.dirname(cssPath), { recursive: true });
      const marker = `/* chilun-ui: ${id} */`;
      const existingCss = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf8') : '';
      if (!existingCss.includes(marker)) {
        const block = `\n${marker}\n${data.cssSnippet.trim()}\n`;
        fs.appendFileSync(cssPath, block, 'utf8');
        console.log(`✓ Appended CSS keyframes to ${path.relative(process.cwd(), cssPath)}`);
      }
    }

    for (const dep of data.dependencies || []) {
      if (dep && !dep.startsWith('.') && !dep.startsWith('@/')) allDeps.add(dep);
    }
  }

  if (allDeps.size > 0) {
    console.log(`\nMake sure peer dependencies are installed:\n  npm install ${[...allDeps].join(' ')}\n`);
  }
}

async function cmdPrompt(args) {
  const isEn = args.includes('--en');
  const isQuick = args.includes('--quick');
  const id = args.find((a) => !a.startsWith('-'));
  if (!id) {
    console.error('Usage: npx chilun-ui prompt <component-id> [--en|--quick]');
    process.exit(1);
  }
  const { status, ok, data } = await apiFetch(`/api/registry/item/${encodeURIComponent(id)}`);
  if (status === 402 && data.locked) {
    console.error(`\n🔒 "${id}" (${data.zhTitle}) requires a Pro license key for full prompt.`);
    console.error(`   Run: npx chilun-ui activate CHILUN-PRO-XXXX-XXXX-XXXX\n`);
    process.exit(2);
  }
  if (!ok) {
    console.error(`✗ ${data.message || 'Component not found'}`);
    process.exit(1);
  }
  const p = isEn ? data.prompts?.en : isQuick ? data.prompts?.quick : data.prompts?.full;
  console.log(p || '');
}

async function cmdActivate(args) {
  const key = (args[0] || '').trim().toUpperCase();
  if (!key) {
    console.error('Usage: npx chilun-ui activate CHILUN-PRO-XXXX-XXXX-XXXX');
    process.exit(1);
  }
  const { ok, data } = await apiFetch('/api/license/verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: key }),
  });
  if (!ok || !data.valid) {
    console.error(`✗ Invalid or revoked license key: ${maskKey(key)}`);
    process.exit(1);
  }
  writeGlobalConfig({ licenseKey: key, plan: data.plan });
  console.log(`✓ Activated Chilun UI ${String(data.plan).toUpperCase()} (${maskKey(key)})`);
  console.log(`  Saved to ${GLOBAL_CFG_FILE} — both CLI and MCP now have full Pro access.`);
}

async function cmdWhoami() {
  const key = getLicenseKey();
  const apiUrl = getApiUrl();
  console.log(`\nChilun UI CLI Status`);
  console.log(`  Registry URL : ${apiUrl}`);
  console.log(`  License Key  : ${maskKey(key)}`);
  if (key) {
    const { ok, data } = await apiFetch('/api/license/verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: key }),
    });
    console.log(`  Active Plan  : ${ok && data.valid ? String(data.plan).toUpperCase() : 'INVALID / FREE'}`);
  } else {
    console.log(`  Active Plan  : FREE (120 open-source components unlocked)`);
  }
  console.log('');
}

async function cmdConfig(args) {
  if (args[0] === 'set-url' && args[1]) {
    const clean = args[1].replace(/\/+$/, '');
    writeGlobalConfig({ apiUrl: clean });
    console.log(`✓ Updated Chilun registry URL to ${clean}`);
    return;
  }
  console.error('Usage: npx chilun-ui config set-url <https://ui.chilunlab.com>');
  process.exit(1);
}

async function main() {
  const [cmd, ...rest] = process.argv.slice(2);
  if (!cmd || cmd === '-h' || cmd === '--help' || cmd === 'help') {
    printHelp();
    return;
  }
  switch (cmd) {
    case 'init':
      return cmdInit();
    case 'list':
    case 'ls':
      return cmdList(rest);
    case 'search':
      return cmdSearch(rest);
    case 'add':
    case 'install':
      return cmdAdd(rest);
    case 'prompt':
      return cmdPrompt(rest);
    case 'activate':
    case 'login':
      return cmdActivate(rest);
    case 'whoami':
    case 'status':
      return cmdWhoami();
    case 'config':
      return cmdConfig(rest);
    default:
      console.error(`Unknown command: ${cmd}`);
      printHelp();
      process.exit(1);
  }
}

main().catch((err) => {
  console.error(err?.message || err);
  process.exit(1);
});
