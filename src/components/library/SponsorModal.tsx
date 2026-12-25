import React, { useEffect, useState } from 'react';
import {
  Briefcase,
  Check,
  CheckCircle2,
  Coffee,
  Copy,
  ExternalLink,
  Heart,
  KeyRound,
  Loader2,
  Mail,
  QrCode,
  Sparkles,
  Terminal,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export type SponsorModalTab = 'tip' | 'pro' | 'wall';

interface SponsorConfig {
  wechatQrUrl: string | null;
  alipayQrUrl: string | null;
  wechatAmountQrs?: Record<string, string>;
  alipayAmountQrs?: Record<string, string>;
  afdianUrl: string | null;
  creemStoreUrl?: string | null;
  creemMonthlyUrl?: string | null;
  creemLifetimeUrl?: string | null;
  creemApiEnabled?: boolean;
  githubSponsorsUrl: string | null;
  proCheckoutUrl: string | null;
  contactEmail: string;
  payeeName: string;
}

interface SponsorRecord {
  id: number;
  nickname: string;
  channel: 'wechat' | 'alipay' | 'afdian' | 'other';
  amountYuan: number;
  message: string;
  website: string;
  createdAt: string;
}

const AMOUNT_PRESETS = [
  { value: 6, zh: '一杯美式', en: 'Espresso' },
  { value: 18, zh: '一杯拿铁', en: 'Latte', popular: true },
  { value: 66, zh: '助力服务器', en: 'Server Fuel' },
  { value: 188, zh: '企业致谢', en: 'Company Shoutout' },
] as const;

type McpClientId = 'cursor' | 'workbuddy' | 'domestic' | 'claudecode' | 'vscode' | 'form';

const MCP_CLIENTS: {
  id: McpClientId;
  zh: string;
  en: string;
  hintZh: string;
  hintEn: string;
}[] = [
  {
    id: 'cursor',
    zh: 'Cursor / Antigravity',
    en: 'Cursor / Antigravity',
    hintZh: '粘贴到 .cursor/mcp.json、~/.gemini/config/mcp_config.json（Antigravity）或 Windsurf / Claude Desktop 配置',
    hintEn: 'Paste into .cursor/mcp.json, ~/.gemini/config/mcp_config.json (Antigravity), Windsurf, or Claude Desktop',
  },
  {
    id: 'workbuddy',
    zh: 'WorkBuddy / 腾讯',
    en: 'WorkBuddy / CodeBuddy',
    hintZh: '在 WorkBuddy「添加 MCP → JSON」弹窗中名称填 chilun-ui 并粘贴下方内容（编辑 ~/.codebuddy/.mcp.json 时请外层加 mcpServers）',
    hintEn: 'Paste in WorkBuddy / CodeBuddy "Add MCP → JSON" modal (Name: chilun-ui). Wrap with "mcpServers" when editing ~/.codebuddy/.mcp.json',
  },
  {
    id: 'domestic',
    zh: 'Trae / 灵码 / Qoder',
    en: 'Trae / Lingma / Qoder',
    hintZh: '适用于字节 Trae（手动 JSON）、阿里通义灵码、Qoder、Cline / Roo Code 等标准 MCP 客户端',
    hintEn: 'Works with ByteDance Trae, Tongyi Lingma, Qoder, Cline & Roo Code MCP JSON settings',
  },
  {
    id: 'claudecode',
    zh: 'Claude Code / Codex',
    en: 'Claude Code / Codex',
    hintZh: '直接在终端运行下面任意一行命令即可一键完成接入，无需手动编辑 JSON',
    hintEn: 'Run one terminal command to connect instantly without editing JSON manually',
  },
  {
    id: 'vscode',
    zh: 'VS Code Copilot',
    en: 'VS Code Copilot',
    hintZh: '粘贴到项目根目录 .vscode/mcp.json（VS Code 原生格式使用 "servers" 根键）',
    hintEn: 'Paste into .vscode/mcp.json in your workspace (VS Code uses root key "servers")',
  },
  {
    id: 'form',
    zh: 'Cherry Studio / 通用弹窗',
    en: 'Cherry Studio / Generic',
    hintZh: '适用于自带独立「名称」框的弹窗/可视化表单（Cherry Studio、DeepChat 等）：名称 chilun-ui · 命令 npx · 参数 -y chilun-ui-mcp',
    hintEn: 'For GUI modals with a separate Name field (Cherry Studio / DeepChat): Name = chilun-ui · Command = npx · Args = -y chilun-ui-mcp',
  },
];

function buildMcpSnippet(client: McpClientId, includeProKey: boolean): string {
  const envBlock = includeProKey
    ? `,\n      "env": {\n        "CHILUN_LICENSE_KEY": "CHILUN-PRO-XXXX-XXXX-XXXX"\n      }`
    : '';
  const flatEnvBlock = includeProKey
    ? `,\n  "env": {\n    "CHILUN_LICENSE_KEY": "CHILUN-PRO-XXXX-XXXX-XXXX"\n  }`
    : '';

  switch (client) {
    case 'cursor':
    case 'domestic':
      return `{
  "mcpServers": {
    "chilun-ui": {
      "command": "npx",
      "args": ["-y", "chilun-ui-mcp"]${envBlock}
    }
  }
}`;
    case 'workbuddy':
      return `{
  "type": "stdio",
  "command": "npx",
  "args": ["-y", "chilun-ui-mcp"]${flatEnvBlock}
}`;
    case 'claudecode':
      return includeProKey
        ? `# Claude Code\nclaude mcp add -e CHILUN_LICENSE_KEY=CHILUN-PRO-XXXX-XXXX-XXXX chilun-ui -- npx -y chilun-ui-mcp\n\n# OpenAI Codex CLI\ncodex mcp add chilun-ui --env CHILUN_LICENSE_KEY=CHILUN-PRO-XXXX-XXXX-XXXX -- npx -y chilun-ui-mcp`
        : `# Claude Code\nclaude mcp add chilun-ui -- npx -y chilun-ui-mcp\n\n# OpenAI Codex CLI\ncodex mcp add chilun-ui -- npx -y chilun-ui-mcp`;
    case 'vscode':
      return `{
  "servers": {
    "chilun-ui": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "chilun-ui-mcp"]${envBlock}
    }
  }
}`;
    case 'form':
      return `{
  "command": "npx",
  "args": ["-y", "chilun-ui-mcp"]${flatEnvBlock}
}`;
  }
}

export function SponsorModal({
  initialTab = 'tip',
  onClose,
}: {
  initialTab?: SponsorModalTab;
  onClose: () => void;
}) {
  const { locale, isEn, t } = useI18n();
  const { user, isAuthenticated, isPro, activateLicense, openLogin } = useAuth();

  const [tab, setTab] = useState<SponsorModalTab>(initialTab);
  const [channel, setChannel] = useState<'wechat' | 'alipay'>('wechat');
  const [amount, setAmount] = useState<number>(18);
  const [customMode, setCustomMode] = useState(false);
  const [customVal, setCustomVal] = useState('28');

  const [config, setConfig] = useState<SponsorConfig | null>(null);
  const [sponsors, setSponsors] = useState<SponsorRecord[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loadingWall, setLoadingWall] = useState(false);

  const [showNoteForm, setShowNoteForm] = useState(false);
  const [nickname, setNickname] = useState(user?.nickname || '');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const [licenseKey, setLicenseKey] = useState('');
  const [activating, setActivating] = useState(false);
  const [licenseMsg, setLicenseMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [mcpClient, setMcpClient] = useState<McpClientId>('cursor');
  const [includeMcpKey, setIncludeMcpKey] = useState(false);
  const [creemLoadingTier, setCreemLoadingTier] = useState<'monthly' | 'lifetime' | null>(null);

  useEffect(() => {
    if (user?.nickname && !nickname) {
      setNickname(user.nickname);
    }
  }, [user, nickname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const fetchSponsors = async () => {
    setLoadingWall(true);
    try {
      const res = await fetch('/api/sponsors');
      if (res.ok) {
        const data = (await res.json()) as {
          totalCount: number;
          items: SponsorRecord[];
        };
        setTotalCount(data.totalCount || 0);
        setSponsors(data.items || []);
      }
    } catch {
      // ignore
    } finally {
      setLoadingWall(false);
    }
  };

  useEffect(() => {
    fetch('/api/sponsor/config')
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.ok) setConfig(d);
      })
      .catch(() => {});
    fetchSponsors();
  }, []);

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 1600);
  };

  const effectiveAmount = customMode ? Number(customVal) || 0 : amount;
  const amountQrMap = channel === 'wechat' ? config?.wechatAmountQrs : config?.alipayAmountQrs;
  const fixedAmountQrUrl = !customMode ? amountQrMap?.[String(amount)] || null : null;
  const fallbackQrUrl = channel === 'wechat' ? config?.wechatQrUrl : config?.alipayQrUrl;
  const activeQrUrl = fixedAmountQrUrl || fallbackQrUrl;
  const isFixedAmountQr = Boolean(fixedAmountQrUrl);
  const contactEmail = config?.contactEmail || 'chilunlab@163.com';

  const handleSubmitNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    if (!nickname.trim()) {
      setSubmitError(t('请填写您的昵称或称呼', 'Please enter your display name'));
      return;
    }
    if (!Number.isFinite(effectiveAmount) || effectiveAmount < 1) {
      setSubmitError(t('请输入至少 ¥1 的打赏金额', 'Please enter an amount of at least ¥1'));
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/sponsors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          nickname: nickname.trim(),
          channel,
          amountYuan: effectiveAmount,
          message: message.trim(),
          website: website.trim(),
          locale,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setSubmitError(data.message || t('提交失败，请稍后重试', 'Submission failed'));
        return;
      }
      setSubmitSuccess(true);
      setMessage('');
      await fetchSponsors();
    } catch {
      setSubmitError(t('网络异常，请稍后重试', 'Network error, please try again'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleActivateLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    setLicenseMsg(null);
    if (!isAuthenticated) {
      onClose();
      openLogin(t('请先登录后再激活 Pro 授权码', 'Please sign in before activating a license key'));
      return;
    }
    if (!licenseKey.trim()) return;
    setActivating(true);
    const res = await activateLicense(licenseKey.trim());
    setActivating(false);
    setLicenseMsg({
      ok: res.ok,
      text:
        res.message ||
        (res.ok ? t('已成功激活 Pro 专业版！', 'Pro activated!') : t('激活码无效', 'Invalid key')),
    });
    if (res.ok) setLicenseKey('');
  };

  const handleCreemCheckout = async (tier: 'monthly' | 'lifetime') => {
    const fallbackUrl =
      tier === 'monthly'
        ? config?.creemMonthlyUrl || 'https://www.creem.io/product/prod_5mqUROGo5s740l6sQIfGbP'
        : config?.creemLifetimeUrl || 'https://www.creem.io/product/prod_G3HkjAHMUzvwKph15xfmM';

    if (!config?.creemApiEnabled) {
      window.open(fallbackUrl, '_blank', 'noopener,noreferrer');
      return;
    }

    setCreemLoadingTier(tier);
    try {
      const res = await fetch('/api/license/checkout/creem', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ tier }),
      });
      const data = (await res.json().catch(() => ({}))) as { checkoutUrl?: string };
      window.open(data.checkoutUrl || fallbackUrl, '_blank', 'noopener,noreferrer');
    } catch {
      window.open(fallbackUrl, '_blank', 'noopener,noreferrer');
    } finally {
      setCreemLoadingTier(null);
    }
  };

  const channelLabel = (ch: SponsorRecord['channel']) => {
    if (ch === 'wechat') return t('微信', 'WeChat');
    if (ch === 'alipay') return t('支付宝', 'Alipay');
    if (ch === 'afdian') return t('爱发电', 'Afdian');
    return t('赞助', 'Sponsor');
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const activeMcpClient = MCP_CLIENTS.find((c) => c.id === mcpClient) || MCP_CLIENTS[0];
  const mcpSnippet = buildMcpSnippet(mcpClient, includeMcpKey);
  const mcpSamplePrompt = isEn
    ? 'Use chilun-ui to search for a border beam effect and integrate its source code into my login card.'
    : '用 chilun-ui 搜一个流光边框特效，拉取源码帮我集成到登录卡片里。';

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs animate-in fade-in"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t('赞赏支持与 Pro 授权', 'Sponsor & Pro License')}
        onClick={(e) => e.stopPropagation()}
        className="bg-card border-border/80 flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border shadow-2xl"
      >
        {/* Header */}
        <div className="border-border/60 flex items-center justify-between border-b px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="bg-muted text-foreground inline-flex size-8 items-center justify-center rounded-full">
              <Coffee className="size-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold tracking-tight">
                {t('赞赏支持 · Pro 授权与定制咨询', 'Support · Pro & Custom Dev')}
              </h2>
              <p className="text-muted-foreground text-[11px]">
                {t(
                  '开源免费核心组件 · 您的支持让齿轮组件库持续进化',
                  'Open-source core · Your support fuels ongoing components & prompts'
                )}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t('关闭', 'Close')}
            className="text-muted-foreground hover:text-foreground hover:bg-accent inline-flex size-7 items-center justify-center rounded-full transition-colors cursor-pointer"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Underline Mode Tabs */}
        <div className="border-border/60 flex items-center gap-5 border-b px-5">
          <button
            type="button"
            onClick={() => setTab('tip')}
            className={cn(
              'relative inline-flex items-center gap-1.5 py-2.5 text-xs font-medium transition-colors cursor-pointer after:absolute after:inset-x-0 after:bottom-0 after:h-[2px]',
              tab === 'tip'
                ? 'text-foreground after:bg-foreground'
                : 'text-muted-foreground hover:text-foreground after:bg-transparent'
            )}
          >
            <Heart className="size-3.5" />
            {t('扫码赞赏', 'Tip Jar')}
          </button>

          <button
            type="button"
            onClick={() => setTab('pro')}
            className={cn(
              'relative inline-flex items-center gap-1.5 py-2.5 text-xs font-medium transition-colors cursor-pointer after:absolute after:inset-x-0 after:bottom-0 after:h-[2px]',
              tab === 'pro'
                ? 'text-foreground after:bg-foreground'
                : 'text-muted-foreground hover:text-foreground after:bg-transparent'
            )}
          >
            <KeyRound className="size-3.5" />
            {t('Pro 激活 / CLI · MCP', 'Pro & CLI/MCP')}
          </button>

          <button
            type="button"
            onClick={() => setTab('wall')}
            className={cn(
              'relative inline-flex items-center gap-1.5 py-2.5 text-xs font-medium transition-colors cursor-pointer after:absolute after:inset-x-0 after:bottom-0 after:h-[2px]',
              tab === 'wall'
                ? 'text-foreground after:bg-foreground'
                : 'text-muted-foreground hover:text-foreground after:bg-transparent'
            )}
          >
            <Users className="size-3.5" />
            {t('致谢名单', 'Supporters')}
            {totalCount > 0 && (
              <span className="text-muted-foreground font-mono text-[11px]">{totalCount}</span>
            )}
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'tip' && (
            <div className="space-y-4">
              {/* Preset Amounts */}
              <div className="space-y-2">
                <div className="text-muted-foreground text-[11px] font-medium">
                  {t('选择赞赏金额（任意心意皆可）', 'Suggested Amount (any amount welcome)')}
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {AMOUNT_PRESETS.map((p) => {
                    const active = !customMode && amount === p.value;
                    return (
                      <button
                        key={p.value}
                        type="button"
                        onClick={() => {
                          setCustomMode(false);
                          setAmount(p.value);
                        }}
                        className={cn(
                          'relative flex flex-col items-center justify-center rounded-xl border px-1.5 py-2 transition-all cursor-pointer',
                          active
                            ? 'border-foreground bg-foreground text-background'
                            : 'border-border/70 bg-background hover:border-foreground/40 text-foreground'
                        )}
                      >
                        {'popular' in p && p.popular && (
                          <span
                            className={cn(
                              'absolute -top-2 rounded-full px-1.5 py-px text-[9px] font-medium',
                              active
                                ? 'bg-amber-400 text-zinc-950'
                                : 'bg-foreground text-background'
                            )}
                          >
                            {t('热选', 'Top')}
                          </span>
                        )}
                        <span className="font-mono text-sm font-bold">¥{p.value}</span>
                        <span
                          className={cn(
                            'mt-0.5 truncate text-[10px]',
                            active ? 'opacity-80' : 'text-muted-foreground'
                          )}
                        >
                          {isEn ? p.en : p.zh}
                        </span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => setCustomMode(true)}
                    className={cn(
                      'flex flex-col items-center justify-center rounded-xl border px-1.5 py-2 transition-all cursor-pointer',
                      customMode
                        ? 'border-foreground bg-foreground text-background'
                        : 'border-border/70 bg-background hover:border-foreground/40 text-foreground'
                    )}
                  >
                    <Sparkles className="size-3.5" />
                    <span className="mt-1 text-[10px] font-medium">{t('自定义', 'Custom')}</span>
                  </button>
                </div>

                {customMode && (
                  <div className="flex items-center gap-2 pt-1">
                    <span className="text-muted-foreground font-mono text-xs">¥</span>
                    <input
                      type="number"
                      min={1}
                      max={99999}
                      value={customVal}
                      onChange={(e) => setCustomVal(e.target.value)}
                      placeholder={t('输入金额', 'Enter amount')}
                      className="bg-background border-border/80 focus:border-foreground h-8 w-36 rounded-lg border px-2.5 font-mono text-xs outline-none"
                    />
                    <span className="text-muted-foreground text-[11px]">
                      {t('元（扫码后在支付端输入对应金额）', 'CNY (enter in payment app)')}
                    </span>
                  </div>
                )}
              </div>

              {/* Payment Channel & QR Stage */}
              <div className="bg-muted/35 border-border/70 flex flex-col items-center rounded-2xl border p-4">
                <div className="bg-background border-border/70 mb-3.5 inline-flex rounded-lg border p-1">
                  <button
                    type="button"
                    onClick={() => setChannel('wechat')}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                      channel === 'wechat'
                        ? 'bg-emerald-600 text-white'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <span className="size-2 rounded-full bg-current opacity-85" />
                    {t('微信赞赏', 'WeChat Pay')}
                  </button>
                  <button
                    type="button"
                    onClick={() => setChannel('alipay')}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer',
                      channel === 'alipay'
                        ? 'bg-sky-600 text-white'
                        : 'text-muted-foreground hover:text-foreground'
                    )}
                  >
                    <span className="size-2 rounded-full bg-current opacity-85" />
                    {t('支付宝', 'Alipay')}
                  </button>
                </div>

                {!config ? (
                  <div className="border-border/60 bg-background/70 flex h-64 w-44 items-center justify-center rounded-xl border">
                    <Loader2 className="text-muted-foreground size-5 animate-spin" />
                  </div>
                ) : activeQrUrl ? (
                  <div className="overflow-hidden rounded-xl border border-border/70 bg-white shadow-sm">
                    <img
                      src={activeQrUrl}
                      alt={
                        channel === 'wechat'
                          ? t(
                              isFixedAmountQr ? `微信 ¥${amount} 收款码` : '微信赞赏码（任意金额）',
                              isFixedAmountQr ? `WeChat ¥${amount} QR` : 'WeChat QR (Custom)'
                            )
                          : t(
                              isFixedAmountQr ? `支付宝 ¥${amount} 收款码` : '支付宝收款码（任意金额）',
                              isFixedAmountQr ? `Alipay ¥${amount} QR` : 'Alipay QR (Custom)'
                            )
                      }
                      className="block max-h-64 w-auto object-contain"
                    />
                  </div>
                ) : (
                  <div className="border-border bg-background/90 flex size-44 flex-col items-center justify-center gap-2 rounded-xl border border-dashed p-4 text-center">
                    <QrCode
                      className={cn(
                        'size-9',
                        channel === 'wechat' ? 'text-emerald-600' : 'text-sky-600'
                      )}
                    />
                    <div className="text-xs font-medium">
                      {channel === 'wechat'
                        ? t('待上传微信收款码', 'WeChat QR Ready')
                        : t('待上传支付宝收款码', 'Alipay QR Ready')}
                    </div>
                    <p className="text-muted-foreground text-[10px] leading-relaxed">
                      {channel === 'wechat'
                        ? 'public/sponsor/wechat-qr.png'
                        : 'public/sponsor/alipay-qr.png'}
                    </p>
                  </div>
                )}

                <div className="mt-2.5 text-center">
                  <div className="text-xs font-medium">
                    {channel === 'wechat'
                      ? isFixedAmountQr
                        ? t(`打开微信扫一扫 · 定额 ¥${amount}（扫码直付）`, `Scan with WeChat · Fixed ¥${amount}`)
                        : t(
                            `打开微信扫一扫 · 任意金额${effectiveAmount > 0 ? `（建议 ¥${effectiveAmount}）` : ''}`,
                            `Scan with WeChat · Custom${effectiveAmount > 0 ? ` (¥${effectiveAmount})` : ''}`
                          )
                      : isFixedAmountQr
                        ? t(`打开支付宝扫一扫 · 定额 ¥${amount}（扫码直付）`, `Scan with Alipay · Fixed ¥${amount}`)
                        : t(
                            `打开支付宝扫一扫 · 任意金额${effectiveAmount > 0 ? `（建议 ¥${effectiveAmount}）` : ''}`,
                            `Scan with Alipay · Custom${effectiveAmount > 0 ? ` (¥${effectiveAmount})` : ''}`
                          )}
                  </div>
                  <div className="text-muted-foreground mt-0.5 text-[11px]">
                    {t('收款方：', 'Recipient: ')}
                    {config?.payeeName || '郑州驰轮科技 · 齿轮科技'}
                  </div>
                </div>

                {(config?.afdianUrl || config?.creemStoreUrl || config?.githubSponsorsUrl) && (
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                    {config.afdianUrl && (
                      <a
                        href={config.afdianUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="border-border hover:bg-accent inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors"
                      >
                        {t('前往爱发电支持', 'Support on Afdian')}
                        <ExternalLink className="size-3" />
                      </a>
                    )}
                    {config.creemStoreUrl && (
                      <a
                        href={config.creemStoreUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="border-border hover:bg-accent inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors"
                      >
                        {t('海外 Pro 商店 (Creem)', 'Global Pro Store (Creem)')}
                        <ExternalLink className="size-3" />
                      </a>
                    )}
                    {config.githubSponsorsUrl && (
                      <a
                        href={config.githubSponsorsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="border-border hover:bg-accent inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors"
                      >
                        GitHub Sponsors
                        <ExternalLink className="size-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* Optional Supporter Wall Submission */}
              <div className="border-border/70 rounded-xl border p-3.5">
                {submitSuccess ? (
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="size-4 shrink-0" />
                      <span>
                        {t(
                          '非常感谢您的支持！已将您记录到致谢名单',
                          'Thank you so much! Added to the supporters wall.'
                        )}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSubmitSuccess(false);
                        setShowNoteForm(false);
                        setTab('wall');
                      }}
                      className="text-foreground shrink-0 text-xs font-medium underline underline-offset-2 cursor-pointer"
                    >
                      {t('查看致谢墙', 'View Wall')}
                    </button>
                  </div>
                ) : !showNoteForm ? (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground text-xs">
                      {t(
                        '扫码赞赏完成后，欢迎登记昵称登上致谢名单',
                        'Already tipped? Leave a note on our supporters wall'
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowNoteForm(true)}
                      className="bg-muted hover:bg-accent text-foreground shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer"
                    >
                      {t('留下致谢留言', 'Leave a Note')}
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitNote} className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold">
                        {t('登记致谢名单', 'Join the Supporters Wall')}
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowNoteForm(false)}
                        className="text-muted-foreground hover:text-foreground text-[11px] cursor-pointer"
                      >
                        {t('收起', 'Cancel')}
                      </button>
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        required
                        maxLength={40}
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                        placeholder={t('您的昵称或公司名 *', 'Your name / company *')}
                        className="bg-background border-border/80 focus:border-foreground h-9 rounded-lg border px-3 text-xs outline-none"
                      />
                      <input
                        type="url"
                        maxLength={200}
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        placeholder={t('个人主页 / 官网（可选 https://）', 'Website URL (optional)')}
                        className="bg-background border-border/80 focus:border-foreground h-9 rounded-lg border px-3 text-xs outline-none"
                      />
                    </div>
                    <input
                      type="text"
                      maxLength={200}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={t('留下一句鼓励的话（可选）', 'Leave a short message (optional)')}
                      className="bg-background border-border/80 focus:border-foreground h-9 w-full rounded-lg border px-3 text-xs outline-none"
                    />
                    {submitError && <div className="text-destructive text-[11px]">{submitError}</div>}
                    <button
                      type="submit"
                      disabled={submitting}
                      className="bg-foreground text-background hover:opacity-90 flex h-9 w-full items-center justify-center gap-1.5 rounded-lg text-xs font-medium transition-opacity cursor-pointer disabled:opacity-50"
                    >
                      {submitting && <Loader2 className="size-3.5 animate-spin" />}
                      {t(
                        `我已完成赞赏（¥${effectiveAmount || 18}）· 提交致谢`,
                        `Confirm ¥${effectiveAmount || 18} Tip & Sign Wall`
                      )}
                    </button>
                  </form>
                )}
              </div>

              {/* Custom Website / SaaS / Mini-Program Development Inquiry Banner */}
              <div className="bg-muted/35 border-border/70 flex flex-col justify-between gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-1.5 text-xs font-semibold">
                    <Briefcase className="size-3.5" />
                    <span>
                      {t('官网 / SaaS / 小程序高颜值定制咨询', 'Custom Website, SaaS & App Dev')}
                    </span>
                  </div>
                  <p className="text-muted-foreground text-[11px]">
                    {t(
                      `郑州驰轮科技官方承接 · 联系邮箱：${contactEmail}`,
                      `Built by Zhengzhou Chilun Tech · Contact: ${contactEmail}`
                    )}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyText('contact-email', contactEmail)}
                    className="bg-background border-border/80 hover:bg-accent inline-flex h-7 items-center gap-1 rounded-md border px-2.5 text-[11px] font-medium transition-colors cursor-pointer"
                  >
                    {copiedKey === 'contact-email' ? (
                      <>
                        <Check className="size-3 text-emerald-500" />
                        {t('已复制', 'Copied')}
                      </>
                    ) : (
                      <>
                        <Copy className="size-3" />
                        {t('复制邮箱', 'Copy Email')}
                      </>
                    )}
                  </button>
                  <a
                    href={`mailto:${contactEmail}?subject=${encodeURIComponent(
                      isEn
                        ? 'Chilun Tech Custom Development Inquiry'
                        : '官网 / SaaS / 小程序高颜值定制咨询'
                    )}`}
                    className="bg-foreground text-background hover:opacity-90 inline-flex h-7 items-center gap-1 rounded-md px-2.5 text-[11px] font-medium transition-opacity"
                  >
                    <Mail className="size-3" />
                    {t('直接联系', 'Email Us')}
                  </a>
                </div>
              </div>
            </div>
          )}

          {tab === 'pro' && (
            <div className="space-y-4">
              {/* Pro Activation Box */}
              <div className="border-border/70 bg-muted/25 space-y-3 rounded-xl border p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <KeyRound className="size-3.5" />
                    <span>{t('激活 Pro / 企业版授权码', 'Activate Pro / Enterprise Key')}</span>
                  </div>
                  {isAuthenticated && (
                    <span
                      className={cn(
                        'rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase',
                        isPro
                          ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                          : 'bg-muted text-muted-foreground'
                      )}
                    >
                      {isPro
                        ? user?.plan === 'enterprise'
                          ? t('企业版已解锁', 'Enterprise')
                          : t('Pro 已解锁', 'Pro Active')
                        : t('当前：开源免费版', 'Free Tier')}
                    </span>
                  )}
                </div>

                <p className="text-muted-foreground text-[11px] leading-relaxed">
                  {t(
                    '120 款基础核心组件永久免费开源；激活 Pro 授权码即可解锁全部 50 款扩展微件/图表与 CLI / MCP 全量 Pro 提示词。',
                    '120 core components are 100% free & open-source. Activate a Pro key to unlock all 50 extended widgets, charts, CLI installs & full MCP prompt kits.'
                  )}
                </p>

                <form onSubmit={handleActivateLicense} className="flex gap-2">
                  <input
                    type="text"
                    value={licenseKey}
                    onChange={(e) => setLicenseKey(e.target.value)}
                    placeholder="CHILUN-PRO-XXXX-XXXX-XXXX"
                    className="bg-background border-border/80 focus:border-foreground h-9 flex-1 rounded-lg border px-3 font-mono text-xs uppercase outline-none"
                  />
                  <button
                    type="submit"
                    disabled={activating || !licenseKey.trim()}
                    className="bg-foreground text-background hover:opacity-90 inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-4 text-xs font-medium transition-opacity cursor-pointer disabled:opacity-45"
                  >
                    {activating && <Loader2 className="size-3.5 animate-spin" />}
                    {t('立即激活', 'Activate')}
                  </button>
                </form>

                {licenseMsg && (
                  <div
                    className={cn(
                      'text-xs',
                      licenseMsg.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-destructive'
                    )}
                  >
                    {licenseMsg.text}
                  </div>
                )}

                {/* Instant Checkout Channels (China Afdian + Global Creem USD) */}
                <div className="border-border/60 space-y-2 border-t pt-3">
                  <div className="text-muted-foreground text-[11px]">
                    {t(
                      '尚未拥有授权码？付款后自动开通账号 Pro 并发送激活码至邮箱：',
                      'Need a Pro key? Instant email delivery & automatic Pro account upgrade:'
                    )}
                  </div>
                  {isEn ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={creemLoadingTier !== null}
                        onClick={() => handleCreemCheckout('lifetime')}
                        className="bg-foreground text-background hover:opacity-90 inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-opacity cursor-pointer disabled:opacity-50"
                      >
                        {creemLoadingTier === 'lifetime' && <Loader2 className="size-3 animate-spin" />}
                        <span>Pro Lifetime ($29)</span>
                        <ExternalLink className="size-3" />
                      </button>
                      <button
                        type="button"
                        disabled={creemLoadingTier !== null}
                        onClick={() => handleCreemCheckout('monthly')}
                        className="border-border/80 bg-background hover:bg-accent text-foreground inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {creemLoadingTier === 'monthly' && <Loader2 className="size-3 animate-spin" />}
                        <span>Pro Monthly ($5/mo)</span>
                        <ExternalLink className="size-3" />
                      </button>
                      {config?.afdianUrl && (
                        <a
                          href={config.afdianUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 px-1 text-[11px] underline underline-offset-2"
                        >
                          China (WeChat/Alipay via Afdian)
                          <ExternalLink className="size-2.5" />
                        </a>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      <a
                        href={config?.proCheckoutUrl || 'https://ifdian.net/a/chilunlab'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-foreground text-background hover:opacity-90 inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-medium transition-opacity"
                      >
                        <span>国内爱发电开通（¥18/月 · ¥99 永久）</span>
                        <ExternalLink className="size-3" />
                      </a>
                      <button
                        type="button"
                        disabled={creemLoadingTier !== null}
                        onClick={() => handleCreemCheckout('lifetime')}
                        className="border-border/80 bg-background hover:bg-accent text-foreground inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {creemLoadingTier === 'lifetime' && <Loader2 className="size-3 animate-spin" />}
                        <span>海外卡 / Apple Pay（$29 永久）</span>
                        <ExternalLink className="size-3" />
                      </button>
                      <button
                        type="button"
                        disabled={creemLoadingTier !== null}
                        onClick={() => handleCreemCheckout('monthly')}
                        className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 px-1 text-[11px] underline underline-offset-2 cursor-pointer"
                      >
                        海外月付 $5/月
                        <ExternalLink className="size-2.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* CLI Quick Usage */}
              <div className="border-border/70 space-y-2 rounded-xl border p-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                    <Terminal className="size-3.5" />
                    {t('CLI 一键安装组件', 'CLI Component Installer')}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText('cli-cmd', 'npx chilun-ui add border-beam')}
                    className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-[11px] cursor-pointer"
                  >
                    {copiedKey === 'cli-cmd' ? (
                      <Check className="size-3 text-emerald-500" />
                    ) : (
                      <Copy className="size-3" />
                    )}
                    {copiedKey === 'cli-cmd' ? t('已复制', 'Copied') : t('复制', 'Copy')}
                  </button>
                </div>
                <pre className="bg-muted/60 overflow-x-auto rounded-lg px-3 py-2 font-mono text-[11px]">
                  npx chilun-ui add border-beam{'\n'}npx chilun-ui activate CHILUN-PRO-XXXX-XXXX-XXXX
                </pre>
              </div>

              {/* MCP Multi-Client Quick Config */}
              <div className="border-border/70 space-y-2.5 rounded-xl border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
                    <Sparkles className="size-3.5" />
                    {t('主流 AI 工具 MCP 一键接入', 'MCP Quick Setup (All AI Tools)')}
                  </span>
                  <div className="flex items-center gap-3">
                    <label className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-[11px] cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={includeMcpKey}
                        onChange={(e) => setIncludeMcpKey(e.target.checked)}
                        className="accent-foreground size-3 rounded cursor-pointer"
                      />
                      {t('带 Pro 授权码字段', 'Include Pro Key')}
                    </label>
                    <button
                      type="button"
                      onClick={() => copyText('mcp-json', mcpSnippet)}
                      className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-[11px] font-medium cursor-pointer"
                    >
                      {copiedKey === 'mcp-json' ? (
                        <Check className="size-3 text-emerald-500" />
                      ) : (
                        <Copy className="size-3" />
                      )}
                      {copiedKey === 'mcp-json' ? t('已复制', 'Copied') : t('复制配置', 'Copy')}
                    </button>
                  </div>
                </div>

                {/* Clean Underline Client Switcher */}
                <div className="border-border/60 flex flex-wrap items-center gap-x-3.5 gap-y-1 border-b pb-1.5">
                  {MCP_CLIENTS.map((c) => {
                    const active = mcpClient === c.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setMcpClient(c.id)}
                        className={cn(
                          'relative pb-1 text-[11px] transition-colors cursor-pointer after:absolute after:inset-x-0 after:-bottom-[7px] after:h-[2px]',
                          active
                            ? 'text-foreground font-semibold after:bg-foreground'
                            : 'text-muted-foreground hover:text-foreground after:bg-transparent'
                        )}
                      >
                        {isEn ? c.en : c.zh}
                      </button>
                    );
                  })}
                </div>

                <p className="text-muted-foreground text-[11px] leading-relaxed">
                  {isEn ? activeMcpClient.hintEn : activeMcpClient.hintZh}
                </p>

                <pre className="bg-muted/60 max-h-44 overflow-auto rounded-lg p-3 font-mono text-[11px] leading-relaxed">
                  {mcpSnippet}
                </pre>

                <div className="bg-muted/35 border-border/50 flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-[11px]">
                  <span className="text-muted-foreground truncate">
                    <strong className="text-foreground font-medium">
                      {t('接好后试试对 AI 说：', 'Try asking AI: ')}
                    </strong>
                    {mcpSamplePrompt}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyText('mcp-sample', mcpSamplePrompt)}
                    className="text-muted-foreground hover:text-foreground inline-flex shrink-0 items-center gap-1 cursor-pointer"
                  >
                    {copiedKey === 'mcp-sample' ? (
                      <Check className="size-3 text-emerald-500" />
                    ) : (
                      <Copy className="size-3" />
                    )}
                    {copiedKey === 'mcp-sample' ? t('已复制', 'Copied') : t('复制', 'Copy')}
                  </button>
                </div>

                <p className="text-muted-foreground text-[10.5px] leading-relaxed">
                  {t(
                    '提示：如已通过 npx chilun-ui activate 激活 Pro，MCP 会自动读取本机授权无需重复填写；默认自动直连 https://ui.chilunlab.com。',
                    'Tip: If you already ran `npx chilun-ui activate`, MCP auto-loads your Pro license. Connects to https://ui.chilunlab.com by default.'
                  )}
                </p>
              </div>
            </div>
          )}

          {tab === 'wall' && (
            <div className="space-y-3">
              {loadingWall ? (
                <div className="text-muted-foreground py-12 text-center text-xs">
                  {t('正在加载致谢名单...', 'Loading supporters...')}
                </div>
              ) : sponsors.length === 0 ? (
                <div className="border-border/70 flex flex-col items-center gap-3 rounded-xl border border-dashed py-12 text-center">
                  <Heart className="text-muted-foreground size-6" />
                  <div className="space-y-1">
                    <div className="text-xs font-medium">
                      {t('成为第一位支持齿轮组件库的赞助者', 'Be our very first supporter')}
                    </div>
                    <p className="text-muted-foreground text-[11px]">
                      {t('您的名字与祝福将展示在开源致谢名单中', 'Your name and note will appear here')}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab('tip')}
                    className="bg-foreground text-background rounded-full px-4 py-1.5 text-xs font-medium cursor-pointer"
                  >
                    {t('去赞赏支持', 'Leave a Tip')}
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {sponsors.map((sp) => (
                    <div
                      key={sp.id}
                      className="bg-background border-border/70 flex items-start justify-between gap-3 rounded-xl border p-3.5"
                    >
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {sp.website ? (
                            <a
                              href={sp.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold hover:underline"
                            >
                              {sp.nickname}
                              <ExternalLink className="size-2.5 opacity-60" />
                            </a>
                          ) : (
                            <span className="text-xs font-semibold">{sp.nickname}</span>
                          )}
                          <span className="bg-muted text-muted-foreground rounded-full px-2 py-px text-[10px]">
                            {channelLabel(sp.channel)}
                          </span>
                          <span className="text-muted-foreground text-[10px]">
                            {formatDate(sp.createdAt)}
                          </span>
                        </div>
                        {sp.message && (
                          <p className="text-muted-foreground text-xs leading-relaxed">
                            {sp.message}
                          </p>
                        )}
                      </div>
                      <span className="bg-muted text-foreground shrink-0 rounded-md px-2 py-0.5 font-mono text-xs font-semibold">
                        ¥{sp.amountYuan}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
