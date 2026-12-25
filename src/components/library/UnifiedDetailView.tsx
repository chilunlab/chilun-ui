import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Copy,
  Layers,
  Maximize2,
  Minimize2,
  Moon,
  RotateCcw,
  Sun,
} from 'lucide-react';
import { CodeViewer, type CodeLanguage } from '@/components/library/CodeViewer';
import { PromptGate } from '@/components/library/PromptGate';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { useSponsor } from '@/lib/sponsor';
import { cn } from '@/lib/utils';

export interface UnifiedCodeSnippet {
  id: string;
  label: string;
  filename: string;
  code: string;
  language?: CodeLanguage;
}

export interface UnifiedNavLink {
  label: string;
  onClick: () => void;
}

export interface UnifiedDetailViewProps {
  itemKey: string;
  backLabel: string;
  title: string;
  subtitle?: string;
  badge?: string;
  description?: string;
  onBack: () => void;
  prevItem?: UnifiedNavLink | null;
  nextItem?: UnifiedNavLink | null;
  headerActions?: React.ReactNode;
  preview: React.ReactNode;
  stageControls?: React.ReactNode;
  stageClassName?: string;
  allowStageThemeToggle?: boolean;
  onReplay?: () => void;
  allowFullscreen?: boolean;
  promptFull: string;
  promptQuick?: string;
  promptEn?: string;
  codeSnippets?: UnifiedCodeSnippet[];
  loadingCode?: boolean;
  promptHint?: string;
}

type DetailTab = 'prompt' | 'code';
type PromptMode = 'full' | 'quick' | 'en';
type StageTheme = 'auto' | 'light' | 'dark';

export function UnifiedDetailView({
  itemKey,
  backLabel,
  title,
  subtitle,
  badge,
  description,
  onBack,
  prevItem,
  nextItem,
  headerActions,
  preview,
  stageControls,
  stageClassName,
  allowStageThemeToggle = true,
  onReplay,
  allowFullscreen = true,
  promptFull,
  promptQuick,
  promptEn,
  codeSnippets,
  loadingCode = false,
  promptHint,
}: UnifiedDetailViewProps) {
  const { locale, isEn, t } = useI18n();
  const { requireLoginForPrompt } = useAuth();
  const { openSponsor } = useSponsor();
  const [activeTab, setActiveTab] = useState<DetailTab>('prompt');
  const [promptMode, setPromptMode] = useState<PromptMode>('full');
  const [activeCodeIdx, setActiveCodeIdx] = useState<number>(0);
  const [stageTheme, setStageTheme] = useState<StageTheme>('auto');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const validCodeSnippets = useMemo(
    () => (codeSnippets || []).filter((s) => Boolean(s.code && s.code.trim().length > 0)),
    [codeSnippets]
  );
  const hasCodeTab = loadingCode || validCodeSnippets.length > 0;

  useEffect(() => {
    if (!hasCodeTab && activeTab === 'code') {
      setActiveTab('prompt');
    }
  }, [hasCodeTab, activeTab]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (isFullscreen) {
        setIsFullscreen(false);
      } else {
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isFullscreen, onBack]);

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
    setTimeout(() => setCopiedKey((cur) => (cur === key ? null : cur)), 1800);
  };

  const promptModes = useMemo(() => {
    const list: { id: PromptMode; label: string; text: string }[] = [
      { id: 'full', label: t('完整提示词', 'Full Prompt'), text: promptFull },
    ];
    if (promptQuick && promptQuick.trim()) {
      list.push({ id: 'quick', label: t('精简速用', 'Concise'), text: promptQuick });
    }
    if (promptEn && promptEn.trim() && promptEn.trim() !== promptFull.trim()) {
      list.push({ id: 'en', label: t('英文提示词', 'English'), text: promptEn });
    }
    return list;
  }, [promptFull, promptQuick, promptEn, t]);

  useEffect(() => {
    setActiveTab('prompt');
    setPromptMode(
      locale === 'en' && promptEn && promptEn.trim() !== promptFull.trim() ? 'en' : 'full'
    );
    setActiveCodeIdx(0);
    setIsFullscreen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [itemKey, locale, promptEn, promptFull]);

  const currentPrompt = useMemo(() => {
    const found = promptModes.find((m) => m.id === promptMode);
    return found ? found.text : promptFull;
  }, [promptModes, promptMode, promptFull]);

  const promptWithCodeBundle = useMemo(() => {
    if (validCodeSnippets.length === 0) return currentPrompt;
    const primary = validCodeSnippets[0];
    if (currentPrompt.includes(primary.code.slice(0, 120))) {
      return currentPrompt;
    }
    const parts = [currentPrompt];
    for (const snip of validCodeSnippets) {
      parts.push(
        isEn
          ? `\n---\n### Reference Source (${snip.filename})\n\`\`\`${snip.language || 'tsx'}\n${snip.code}\n\`\`\``
          : `\n---\n### 附：参考源码示例（${snip.filename}）\n\`\`\`${snip.language || 'tsx'}\n${snip.code}\n\`\`\``
      );
    }
    return parts.join('\n');
  }, [currentPrompt, validCodeSnippets, isEn]);

  const stageThemeClass =
    stageTheme === 'dark'
      ? 'dark bg-zinc-950 text-zinc-50'
      : stageTheme === 'light'
        ? 'bg-white text-zinc-950'
        : 'bg-background';

  const cycleStageTheme = () => {
    setStageTheme((prev) => (prev === 'auto' ? 'light' : prev === 'light' ? 'dark' : 'auto'));
  };

  const activeSnippet =
    validCodeSnippets[Math.min(activeCodeIdx, Math.max(0, validCodeSnippets.length - 1))];

  const resolvedHint =
    promptHint ||
    t(
      '直接粘贴给主流大模型即可精准复刻该素材',
      'Paste directly into Cursor / Claude / Gemini / ChatGPT to recreate this asset'
    );

  const renderStageBody = (fullscreen = false) => (
    <div
      className={cn(
        'preview-dots relative flex w-full items-center justify-center p-6 sm:p-10 transition-colors',
        allowStageThemeToggle && stageThemeClass,
        fullscreen ? 'min-h-[calc(100vh-56px)]' : 'min-h-[340px] sm:min-h-[380px]',
        stageClassName
      )}
    >
      {!fullscreen && (allowStageThemeToggle || onReplay || allowFullscreen) && (
        <div className="absolute top-3 right-3 z-20 flex items-center gap-1">
          {allowStageThemeToggle && (
            <button
              type="button"
              onClick={cycleStageTheme}
              title={
                stageTheme === 'auto'
                  ? t('画布：跟随主题（点击切换）', 'Canvas: Auto (click to switch)')
                  : stageTheme === 'light'
                    ? t('画布：浅色（点击切换）', 'Canvas: Light (click to switch)')
                    : t('画布：深色（点击切换）', 'Canvas: Dark (click to switch)')
              }
              className="bg-background/85 text-muted-foreground hover:text-foreground inline-flex size-7 items-center justify-center rounded-md border border-border/70 backdrop-blur-xs transition-colors cursor-pointer"
            >
              {stageTheme === 'light' ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
            </button>
          )}
          {onReplay && (
            <button
              type="button"
              onClick={onReplay}
              title={t('重播动画', 'Replay animation')}
              className="bg-background/85 text-muted-foreground hover:text-foreground inline-flex size-7 items-center justify-center rounded-md border border-border/70 backdrop-blur-xs transition-colors cursor-pointer"
            >
              <RotateCcw className="size-3.5" />
            </button>
          )}
          {allowFullscreen && (
            <button
              type="button"
              onClick={() => setIsFullscreen(true)}
              title={t('全屏预览', 'Fullscreen preview')}
              className="bg-background/85 text-muted-foreground hover:text-foreground inline-flex size-7 items-center justify-center rounded-md border border-border/70 backdrop-blur-xs transition-colors cursor-pointer"
            >
              <Maximize2 className="size-3.5" />
            </button>
          )}
        </div>
      )}

      {preview}
    </div>
  );

  return (
    <>
      <div className="mx-auto max-w-5xl space-y-7 px-5 py-7 sm:px-8">
        {/* Top Minimal Nav Bar */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs transition-colors cursor-pointer"
          >
            <ArrowLeft className="size-3.5" />
            {isEn ? `Back to ${backLabel}` : `返回${backLabel}`}
          </button>

          <div className="flex items-center gap-1">
            {prevItem && (
              <button
                type="button"
                onClick={prevItem.onClick}
                title={isEn ? `Previous: ${prevItem.label}` : `上一个：${prevItem.label}`}
                className="text-muted-foreground hover:text-foreground hover:bg-accent inline-flex h-7 max-w-[180px] items-center gap-1 rounded-md px-2 text-xs transition-colors cursor-pointer"
              >
                <ChevronLeft className="size-3.5 shrink-0" />
                <span className="hidden truncate sm:inline">{prevItem.label}</span>
              </button>
            )}
            {nextItem && (
              <button
                type="button"
                onClick={nextItem.onClick}
                title={isEn ? `Next: ${nextItem.label}` : `下一个：${nextItem.label}`}
                className="text-muted-foreground hover:text-foreground hover:bg-accent inline-flex h-7 max-w-[180px] items-center gap-1 rounded-md px-2 text-xs transition-colors cursor-pointer"
              >
                <span className="hidden truncate sm:inline">{nextItem.label}</span>
                <ChevronRight className="size-3.5 shrink-0" />
              </button>
            )}
          </div>
        </div>

        {/* Title Row */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-baseline gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{title}</h1>
              {subtitle && (
                <span className="text-muted-foreground font-mono text-sm">{subtitle}</span>
              )}
              {badge && (
                <span className="bg-muted text-muted-foreground rounded-full px-2.5 py-0.5 text-[11px]">
                  {badge}
                </span>
              )}
            </div>
            {description && (
              <p className="text-muted-foreground text-sm leading-relaxed">{description}</p>
            )}
          </div>

          {headerActions && (
            <div className="flex shrink-0 items-center gap-2">{headerActions}</div>
          )}
        </div>

        {/* Live Preview Stage */}
        <div className="space-y-3">
          {stageControls && (
            <div className="flex flex-wrap items-center justify-between gap-2">{stageControls}</div>
          )}
          <div className="overflow-hidden rounded-xl border border-border/70">
            {renderStageBody(false)}
          </div>
        </div>

        {/* Unified Bottom Tabs: ONLY Prompt & (when code exists) Source Code */}
        <div className="space-y-4">
          <div className="flex items-center gap-6 overflow-x-auto overflow-y-hidden border-b border-border/70">
            <button
              type="button"
              onClick={() => setActiveTab('prompt')}
              className={cn(
                'relative shrink-0 pb-2.5 text-sm font-medium transition-colors cursor-pointer after:absolute after:inset-x-0 after:bottom-0 after:h-[2px]',
                activeTab === 'prompt'
                  ? 'text-foreground after:bg-foreground'
                  : 'text-muted-foreground hover:text-foreground after:bg-transparent'
              )}
            >
              {t('✨ 智能复刻提示词', '✨ AI Prompt')}
            </button>

            {hasCodeTab && (
              <button
                type="button"
                onClick={() => setActiveTab('code')}
                className={cn(
                  'relative shrink-0 pb-2.5 text-sm font-medium transition-colors cursor-pointer after:absolute after:inset-x-0 after:bottom-0 after:h-[2px]',
                  activeTab === 'code'
                    ? 'text-foreground after:bg-foreground'
                    : 'text-muted-foreground hover:text-foreground after:bg-transparent'
                )}
              >
                {t('源码示例', 'Source Code')}
              </button>
            )}
          </div>

          {/* Tab 1: Prompt */}
          {activeTab === 'prompt' && (
            <div className="bg-card overflow-hidden rounded-xl border border-border/70">
              <div className="bg-muted/35 flex flex-wrap items-center justify-between gap-3 border-b border-border/60 px-4 py-3">
                <div className="flex flex-wrap items-center gap-1">
                  {promptModes.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPromptMode(m.id)}
                      className={cn(
                        'rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                        promptMode === m.id
                          ? 'bg-foreground text-background'
                          : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                      )}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      if (!requireLoginForPrompt(e)) return;
                      copyText('prompt-only', currentPrompt);
                    }}
                    className={cn(
                      'inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors cursor-pointer',
                      copiedKey === 'prompt-only'
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-500'
                        : 'bg-foreground text-background border-foreground hover:opacity-90'
                    )}
                  >
                    {copiedKey === 'prompt-only' ? (
                      <>
                        <Check className="size-3.5" />
                        {t('已复制提示词', 'Copied')}
                      </>
                    ) : (
                      <>
                        <Copy className="size-3.5" />
                        {t('复制提示词', 'Copy Prompt')}
                      </>
                    )}
                  </button>

                  {validCodeSnippets.length > 0 && (
                    <button
                      type="button"
                      disabled={loadingCode}
                      onClick={(e) => {
                        if (!requireLoginForPrompt(e)) return;
                        copyText('prompt-with-code', promptWithCodeBundle);
                      }}
                      title={t(
                        '将提示词与参考源码合并复制，发给大模型可获得更精准的复刻效果',
                        'Copy prompt together with reference source code for faithful recreation'
                      )}
                      className={cn(
                        'inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50',
                        copiedKey === 'prompt-with-code'
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-500'
                          : 'bg-background hover:bg-accent text-foreground border-border/80'
                      )}
                    >
                      {copiedKey === 'prompt-with-code' ? (
                        <>
                          <Check className="size-3.5" />
                          {t('已复制提示词与源码', 'Copied with Source')}
                        </>
                      ) : (
                        <>
                          <Layers className="size-3.5" />
                          {t('附带源码复制（精准复刻）', 'Copy with Source')}
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              <PromptGate prompt={currentPrompt} />

              <div className="bg-muted/20 text-muted-foreground flex flex-wrap items-center justify-between gap-2 border-t border-border/50 px-4 py-2 text-[11px]">
                <span>{resolvedHint}</span>
                <button
                  type="button"
                  onClick={() => openSponsor('tip')}
                  className="hover:text-foreground inline-flex items-center gap-1 transition-colors cursor-pointer"
                >
                  <Coffee className="size-3" />
                  {t('觉得好用？赞赏支持', 'Helpful? Buy us a coffee')}
                </button>
              </div>
            </div>
          )}

          {/* Tab 2: Source Code */}
          {activeTab === 'code' && hasCodeTab && (
            <div className="space-y-3">
              {loadingCode ? (
                <div className="text-muted-foreground rounded-xl border border-border/70 py-14 text-center text-sm">
                  {t('正在加载源码示例...', 'Loading source code...')}
                </div>
              ) : (
                <>
                  {validCodeSnippets.length > 1 && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {validCodeSnippets.map((snip, idx) => (
                        <button
                          key={snip.id}
                          type="button"
                          onClick={() => setActiveCodeIdx(idx)}
                          className={cn(
                            'rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                            activeCodeIdx === idx
                              ? 'bg-muted text-foreground font-semibold'
                              : 'text-muted-foreground hover:text-foreground hover:bg-muted/45'
                          )}
                        >
                          {snip.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {activeSnippet && (
                    <CodeViewer
                      code={activeSnippet.code}
                      filename={activeSnippet.filename}
                      language={activeSnippet.language || 'tsx'}
                    />
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Minimal Fullscreen Overlay */}
      {isFullscreen && (
        <div className="bg-background fixed inset-0 z-50 flex flex-col">
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-border/60 px-5">
            <span className="text-sm font-medium">{title}</span>
            <div className="flex items-center gap-2">
              {onReplay && (
                <button
                  type="button"
                  onClick={onReplay}
                  className="text-muted-foreground hover:text-foreground inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs cursor-pointer"
                >
                  <RotateCcw className="size-3.5" />
                  {t('重播', 'Replay')}
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsFullscreen(false)}
                className="bg-foreground text-background inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium cursor-pointer"
              >
                <Minimize2 className="size-3.5" />
                {t('退出', 'Exit')}
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-auto">{renderStageBody(true)}</div>
        </div>
      )}
    </>
  );
}
