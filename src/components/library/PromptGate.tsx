import React, { useMemo, useState } from 'react';
import { ArrowRight, KeyRound, Loader2, Lock } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { useSponsor } from '@/lib/sponsor';

interface PromptGateProps {
  prompt: string;
  tier?: 'free' | 'pro';
}

/**
 * Displays the full prompt when authorized:
 * - Unauthenticated -> blurred preview + Email OTP Login CTA.
 * - Authenticated (`free`) on `pro` component -> blurred preview + inline Pro License Key activation box.
 * - Authenticated (`free` on free component, or `pro`/`enterprise` everywhere) -> full prompt.
 */
export function PromptGate({ prompt, tier = 'free' }: PromptGateProps) {
  const { isAuthenticated, isPro, openLogin, activateLicense } = useAuth();
  const { openSponsor } = useSponsor();
  const { t } = useI18n();

  const [licenseInput, setLicenseInput] = useState('');
  const [activating, setActivating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const unlocked = isAuthenticated && (tier === 'free' || isPro);

  const { visiblePreview, maskedPlaceholder } = useMemo(() => {
    const rawLines = (prompt || '').split('\n');
    const nonEmptyCount = rawLines.filter((l) => l.trim().length > 0).length;

    let visible = '';
    if (nonEmptyCount <= 2) {
      const cut = Math.min(Math.max(48, Math.floor(prompt.length * 0.36)), 120);
      visible = prompt.slice(0, cut);
    } else {
      const picked: string[] = [];
      let meaningful = 0;
      for (const line of rawLines) {
        picked.push(line);
        if (line.trim()) meaningful++;
        if (meaningful >= 3) break;
      }
      visible = picked.join('\n');
    }

    const placeholder = [
      '### Core Engineering Specification & Responsive Layout Rules',
      '1. Implement smooth state transitions, keyboard ARIA controls, and theme tokens (--background / --foreground).',
      '2. Configure responsive spacing, dark mode classes, cubic-bezier easing curves, and reduced-motion fallbacks.',
      '3. Export strongly typed TypeScript Props with default values, composable className merge, and runnable example.',
      '4. Ensure zero layout shift, GPU-accelerated transforms, and clean unmount listener cleanup across viewports.',
    ].join('\n');

    return { visiblePreview: visible, maskedPlaceholder: placeholder };
  }, [prompt]);

  if (unlocked) {
    return (
      <div className="max-h-[520px] overflow-auto p-5">
        <pre className="text-foreground/90 font-sans text-[13.5px] leading-relaxed whitespace-pre-wrap break-words">
          {prompt}
        </pre>
      </div>
    );
  }

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!licenseInput.trim()) return;
    setActivating(true);
    const res = await activateLicense(licenseInput.trim());
    setActivating(false);
    if (!res.ok) {
      setErrorMsg(res.message || t('激活失败，请检查激活码', 'Activation failed'));
    } else {
      setLicenseInput('');
    }
  };

  return (
    <div className="relative overflow-hidden select-none">
      {/* Visible opening lines */}
      <div className="px-5 pt-5 pb-2">
        <pre className="text-foreground/90 font-sans text-[13.5px] leading-relaxed whitespace-pre-wrap break-words">
          {visiblePreview}
        </pre>
      </div>

      {/* Blurred half-hidden lower section */}
      <div className="relative min-h-[216px] px-5 pb-6">
        <pre
          aria-hidden="true"
          className="text-foreground/65 pointer-events-none font-sans text-[13.5px] leading-relaxed whitespace-pre-wrap break-words blur-[6px] opacity-55"
        >
          {maskedPlaceholder}
        </pre>

        {/* Smooth translucent fade + frosted gate callout */}
        <div className="from-card/25 via-card/85 to-card absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b px-4 text-center backdrop-blur-[2px]">
          {!isAuthenticated ? (
            <div className="bg-background/90 border-border/80 flex max-w-sm flex-col items-center gap-3 rounded-2xl border px-6 py-5 shadow-sm backdrop-blur-md">
              <div className="bg-muted text-foreground inline-flex size-9 items-center justify-center rounded-full">
                <Lock className="size-4" />
              </div>
              <div className="space-y-1">
                <div className="text-sm font-semibold tracking-tight">
                  {t('登录查看完整提示词', 'Sign in to view full prompt')}
                </div>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  {t(
                    '邮箱验证码快速登录，解锁全站完整提示词与一键复制',
                    'Sign in with email code to unlock full prompts & copy'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openLogin()}
                className="bg-foreground text-background hover:opacity-90 inline-flex h-8 items-center gap-1.5 rounded-full px-4 text-xs font-medium transition-opacity cursor-pointer"
              >
                <span>{t('立即登录解锁', 'Sign in to Unlock')}</span>
                <ArrowRight className="size-3.5" />
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleActivate}
              className="bg-background/95 border-border/80 flex w-full max-w-md flex-col items-center gap-3 rounded-2xl border px-6 py-5 shadow-sm backdrop-blur-md"
            >
              <div className="bg-muted text-foreground inline-flex size-9 items-center justify-center rounded-full">
                <KeyRound className="size-4" />
              </div>
              <div className="space-y-1">
                <div className="text-sm font-semibold tracking-tight">
                  {t('Pro 扩展提示词 · 输入激活码解锁', 'Pro Prompt · Activate License Key')}
                </div>
                <p className="text-muted-foreground text-xs leading-relaxed">
                  {t(
                    '解锁全部 50 款 Pro 专属动效微件、CLI 安装与 MCP 全量提示词',
                    'Unlock all 50 Pro widgets, full CLI installs & MCP prompt kits'
                  )}
                </p>
              </div>

              <div className="flex w-full gap-2">
                <input
                  type="text"
                  value={licenseInput}
                  onChange={(e) => setLicenseInput(e.target.value)}
                  placeholder="CHILUN-PRO-XXXX-XXXX-XXXX"
                  className="bg-background border-border/80 focus:border-foreground h-8 flex-1 rounded-lg border px-2.5 font-mono text-xs uppercase outline-none"
                />
                <button
                  type="submit"
                  disabled={activating || !licenseInput.trim()}
                  className="bg-foreground text-background hover:opacity-90 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3.5 text-xs font-medium transition-opacity cursor-pointer disabled:opacity-45"
                >
                  {activating && <Loader2 className="size-3 animate-spin" />}
                  {t('激活', 'Activate')}
                </button>
              </div>

              {errorMsg && <div className="text-destructive text-[11px]">{errorMsg}</div>}

              <button
                type="button"
                onClick={() => openSponsor('pro')}
                className="text-muted-foreground hover:text-foreground text-[11px] underline underline-offset-2 cursor-pointer"
              >
                {t('还没有激活码？查看 Pro 授权与获取方式', 'Need a license key? View Pro & CLI/MCP')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
