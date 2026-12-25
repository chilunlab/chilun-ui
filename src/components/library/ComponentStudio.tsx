import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Coffee,
  Copy,
  Layers,
  Star,
  Terminal,
} from 'lucide-react';
import { CODE_LOADERS, type ComponentCodeBundle } from '@/data/code-loaders';
import { CodeViewer, type CodeLanguage } from '@/components/library/CodeViewer';
import { DemoStage } from '@/components/library/DemoStage';
import { PromptGate } from '@/components/library/PromptGate';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { useSponsor } from '@/lib/sponsor';
import { isProComponent } from '@/lib/tier';
import { cn } from '@/lib/utils';
import type { CatalogCategory, CatalogComponent } from '@/types/catalog';

interface ComponentStudioProps {
  component: CatalogComponent;
  category?: CatalogCategory;
  allComponents: CatalogComponent[];
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onBack: () => void;
  onSelectComponent: (id: string) => void;
}

type StudioTab = 'prompt' | 'source';
type PromptMode = 'full' | 'quick' | 'en';

export function ComponentStudio({
  component,
  category,
  allComponents,
  isFavorite,
  onToggleFavorite,
  onBack,
  onSelectComponent,
}: ComponentStudioProps) {
  const { locale, isEn, t } = useI18n();
  const { isPro, requireLoginForPrompt } = useAuth();
  const { openSponsor } = useSponsor();
  const compTier = isProComponent(component.id) ? 'pro' : 'free';
  const promptUnlocked = compTier === 'free' || isPro;
  const [activeDemoName, setActiveDemoName] = useState<string>(component.demos[0]?.name || '');
  const [activeTab, setActiveTab] = useState<StudioTab>('prompt');
  const [activeSourceIdx, setActiveSourceIdx] = useState<number>(0);
  const [promptMode, setPromptMode] = useState<PromptMode>(locale === 'en' ? 'en' : 'full');
  const [codeBundle, setCodeBundle] = useState<ComponentCodeBundle | null>(null);
  const [loadingCode, setLoadingCode] = useState(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setPromptMode(locale === 'en' ? 'en' : 'full');
  }, [locale]);

  useEffect(() => {
    setActiveDemoName(component.demos[0]?.name || '');
    setActiveTab('prompt');
    setActiveSourceIdx(0);
    setLoadingCode(true);
    setCodeBundle(null);
    let active = true;
    const loader = CODE_LOADERS[component.id];
    if (loader) {
      loader()
        .then((mod) => {
          if (active) {
            setCodeBundle(mod.default);
            setLoadingCode(false);
          }
        })
        .catch(() => {
          if (active) setLoadingCode(false);
        });
    } else {
      setLoadingCode(false);
    }
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    return () => {
      active = false;
    };
  }, [component.id]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      onBack();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack]);

  const { prevComp, nextComp } = useMemo(() => {
    const idx = allComponents.findIndex((c) => c.id === component.id);
    return {
      prevComp: idx > 0 ? allComponents[idx - 1] : null,
      nextComp: idx >= 0 && idx < allComponents.length - 1 ? allComponents[idx + 1] : null,
    };
  }, [allComponents, component.id]);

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
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const activeDemoCode = codeBundle?.demos?.[activeDemoName];
  const primaryComponentFile = codeBundle?.files?.[0];

  const sourceFiles = useMemo(() => {
    const list: { id: string; label: string; filename: string; code: string; language: CodeLanguage }[] = [];
    if (codeBundle?.files?.length) {
      codeBundle.files.forEach((f, i) => {
        if (f.content?.trim()) {
          list.push({
            id: `file-${i}`,
            label:
              codeBundle.files.length > 1
                ? `${t('组件源码', 'Component')} (${f.filename})`
                : t('组件源码', 'Component Source'),
            filename: f.filename,
            code: f.content,
            language: 'tsx',
          });
        }
      });
    }
    if (activeDemoCode?.content?.trim()) {
      list.push({
        id: 'demo',
        label: t('使用示例', 'Usage Demo'),
        filename: activeDemoCode.filename,
        code: activeDemoCode.content,
        language: 'tsx',
      });
    }
    if (codeBundle?.cssSnippet?.trim()) {
      list.push({
        id: 'css',
        label: t('配套样式', 'CSS Keyframes'),
        filename: `${component.id}.css`,
        code: codeBundle.cssSnippet,
        language: 'css',
      });
    }
    return list;
  }, [codeBundle, activeDemoCode, component.id, t]);

  const hasSourceTab = loadingCode || sourceFiles.length > 0;

  useEffect(() => {
    if (!hasSourceTab && activeTab === 'source') {
      setActiveTab('prompt');
    }
  }, [hasSourceTab, activeTab]);

  const currentPrompt = useMemo(() => {
    if (codeBundle?.prompts) {
      return codeBundle.prompts[promptMode] || codeBundle.prompts.full || '';
    }
    if (promptMode === 'en') return component.promptEn || component.promptFull || '';
    return (promptMode === 'quick' ? component.promptQuick : component.promptFull) || '';
  }, [codeBundle, promptMode, component.promptFull, component.promptQuick, component.promptEn]);

  const promptWithCodeBundle = useMemo(() => {
    const parts = [currentPrompt];
    if (primaryComponentFile?.content) {
      parts.push(
        isEn
          ? `\n---\n### Reference Implementation (${primaryComponentFile.filename})\n\`\`\`tsx\n${primaryComponentFile.content}\n\`\`\``
          : `\n---\n### 附：标准参考实现源码（${primaryComponentFile.filename}）\n请严格参考以下实现逻辑，可按我的项目技术栈或样式需求进行适配：\n\`\`\`tsx\n${primaryComponentFile.content}\n\`\`\``
      );
    }
    if (codeBundle?.cssSnippet) {
      parts.push(
        isEn
          ? `\n### Companion CSS Keyframes\n\`\`\`css\n${codeBundle.cssSnippet}\n\`\`\``
          : `\n### 附：配套 CSS 关键帧\n\`\`\`css\n${codeBundle.cssSnippet}\n\`\`\``
      );
    }
    return parts.join('\n');
  }, [currentPrompt, primaryComponentFile, codeBundle, isEn]);

  const activeSource = sourceFiles[Math.min(activeSourceIdx, Math.max(0, sourceFiles.length - 1))];

  const displayTitle = isEn ? component.title : component.zhTitle;
  const displayDesc = isEn ? component.demos[0]?.description || '' : component.zhDesc;
  const categoryLabel = category ? (isEn ? category.labelEn : category.label) : undefined;

  return (
    <div className="mx-auto max-w-5xl space-y-7 px-5 py-7 sm:px-8">
      {/* Top Minimal Nav Bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 text-xs transition-colors cursor-pointer"
        >
          <ArrowLeft className="size-3.5" />
          {t('返回交互组件', 'Back to Components')}
        </button>

        <div className="flex items-center gap-1">
          {prevComp && (
            <button
              type="button"
              onClick={() => onSelectComponent(prevComp.id)}
              title={isEn ? `Previous: ${prevComp.title}` : `上一个：${prevComp.zhTitle}`}
              className="text-muted-foreground hover:text-foreground hover:bg-accent inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors cursor-pointer"
            >
              <ChevronLeft className="size-3.5" />
              <span className="hidden sm:inline">{isEn ? prevComp.title : prevComp.zhTitle}</span>
            </button>
          )}
          {nextComp && (
            <button
              type="button"
              onClick={() => onSelectComponent(nextComp.id)}
              title={isEn ? `Next: ${nextComp.title}` : `下一个：${nextComp.zhTitle}`}
              className="text-muted-foreground hover:text-foreground hover:bg-accent inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors cursor-pointer"
            >
              <span className="hidden sm:inline">{isEn ? nextComp.title : nextComp.zhTitle}</span>
              <ChevronRight className="size-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Title Row */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-baseline gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{displayTitle}</h1>
            {compTier === 'pro' && (
              <span className="bg-foreground text-background rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wide">
                PRO
              </span>
            )}
            {categoryLabel && (
              <span className="bg-muted text-muted-foreground rounded-full px-2.5 py-0.5 text-[11px]">
                {categoryLabel}
              </span>
            )}
          </div>
          {displayDesc && (
            <p className="text-muted-foreground text-sm leading-relaxed">{displayDesc}</p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleFavorite(component.id)}
            title={isFavorite ? t('取消收藏', 'Remove favorite') : t('加入收藏', 'Add favorite')}
            className="text-muted-foreground hover:text-foreground hover:bg-accent inline-flex size-8 items-center justify-center rounded-full border border-border/70 transition-colors cursor-pointer"
          >
            <Star className={cn('size-3.5', isFavorite && 'fill-amber-400 text-amber-400')} />
          </button>
        </div>
      </div>

      {/* Live Preview Canvas */}
      <DemoStage
        component={component}
        activeDemoName={activeDemoName}
        onSelectDemo={setActiveDemoName}
      />

      {/* Unified Minimal Tabs */}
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

          {hasSourceTab && (
            <button
              type="button"
              onClick={() => setActiveTab('source')}
              className={cn(
                'relative shrink-0 pb-2.5 text-sm font-medium transition-colors cursor-pointer after:absolute after:inset-x-0 after:bottom-0 after:h-[2px]',
                activeTab === 'source'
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
                {(isEn
                  ? ([
                      ['en', 'Full Prompt'],
                      ['full', 'Chinese Full'],
                      ['quick', 'Chinese Concise'],
                    ] as const)
                  : ([
                      ['full', '完整提示词'],
                      ['quick', '精简速用'],
                      ['en', '英文提示词'],
                    ] as const)
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setPromptMode(mode)}
                    className={cn(
                      'rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                      promptMode === mode
                        ? 'bg-foreground text-background'
                        : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                    )}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={loadingCode && !currentPrompt}
                  onClick={(e) => {
                    if (!requireLoginForPrompt(e)) return;
                    if (!promptUnlocked) {
                      openSponsor('pro');
                      return;
                    }
                    if (!currentPrompt) return;
                    copyText('prompt-only', currentPrompt);
                  }}
                  className={cn(
                    'inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50',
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

                {sourceFiles.length > 0 && (
                  <button
                    type="button"
                    disabled={loadingCode}
                    onClick={(e) => {
                      if (!requireLoginForPrompt(e)) return;
                      if (!promptUnlocked) {
                        openSponsor('pro');
                        return;
                      }
                      copyText('prompt-with-code', promptWithCodeBundle);
                    }}
                    title={t(
                      '将提示词与组件参考源码合并复制，发给大模型可获得更精准复刻',
                      'Copy prompt together with reference source code'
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

            {loadingCode && !currentPrompt ? (
              <div className="text-muted-foreground flex items-center justify-center gap-2 py-14 text-xs">
                <span className="border-muted-foreground/30 border-t-foreground size-4 animate-spin rounded-full border-2" />
                <span>{t('正在加载完整提示词...', 'Loading prompt...')}</span>
              </div>
            ) : (
              <PromptGate prompt={currentPrompt} tier={compTier} />
            )}

            <div className="bg-muted/20 text-muted-foreground flex flex-wrap items-center justify-between gap-2 border-t border-border/50 px-4 py-2 text-[11px]">
              <span>
                {t(
                  '直接粘贴给主流大模型即可精准生成该交互组件',
                  'Paste directly into Cursor / Claude / Gemini / ChatGPT to generate this component'
                )}
              </span>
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
        {activeTab === 'source' && hasSourceTab && (
          <div className="space-y-3">
            {/* One-click CLI install command */}
            <div className="bg-muted/35 border-border/70 flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2">
              <div className="flex min-w-0 items-center gap-2 font-mono text-xs">
                <Terminal className="text-muted-foreground size-3.5 shrink-0" />
                <span className="truncate">npx chilun-ui add {component.id}</span>
              </div>
              <button
                type="button"
                onClick={() => copyText('cli-install', `npx chilun-ui add ${component.id}`)}
                className="text-muted-foreground hover:text-foreground inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer"
              >
                {copiedKey === 'cli-install' ? (
                  <>
                    <Check className="size-3 text-emerald-500" />
                    {t('已复制命令', 'Copied')}
                  </>
                ) : (
                  <>
                    <Copy className="size-3" />
                    {t('复制 CLI 命令', 'Copy CLI')}
                  </>
                )}
              </button>
            </div>

            {loadingCode ? (
              <div className="text-muted-foreground rounded-xl border border-border/70 py-14 text-center text-sm">
                {t('正在加载源码示例...', 'Loading source code...')}
              </div>
            ) : (
              <>
                {sourceFiles.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {sourceFiles.map((file, idx) => (
                      <button
                        key={file.id}
                        type="button"
                        onClick={() => setActiveSourceIdx(idx)}
                        className={cn(
                          'rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                          activeSourceIdx === idx
                            ? 'bg-muted text-foreground font-semibold'
                            : 'text-muted-foreground hover:text-foreground hover:bg-muted/45'
                        )}
                      >
                        {file.label}
                      </button>
                    ))}
                  </div>
                )}

                {activeSource && (
                  <CodeViewer
                    code={activeSource.code}
                    filename={activeSource.filename}
                    language={activeSource.language}
                  />
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
