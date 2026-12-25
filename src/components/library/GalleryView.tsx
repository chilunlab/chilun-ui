import React, { Suspense, lazy, useEffect, useMemo, useState } from 'react';
import { Check, Code2, Play, RotateCcw, Sparkles, Star } from 'lucide-react';
import microManifestRaw from '@/data/css-micro-manifest.json';
import componentsManifestRaw from '@/data/components-manifest.json';
import { loadCssMicroPack, type CssMicroItem } from '@/data/motion-loaders';
import { LiveCardPreview } from '@/components/library/LiveCardPreview';
import { HubFilterPills, HubModeTabs } from '@/components/library/HubNavBars';
import {
  CSS_ANIM_CAT_LABELS,
  MICRO_PACK_LABELS,
  formatEnTitle,
  formatZhTitle,
  useI18n,
} from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import { isProComponent } from '@/lib/tier';
import { cn } from '@/lib/utils';
import type { CatalogCategory, CatalogComponent } from '@/types/catalog';

const StandardComponentsPanel = lazy(() => import('@/components/library/ComponentsHub'));
const ShadowPreview = lazy(() =>
  import('@/components/library/ShadowPreview').then((m) => ({ default: m.ShadowPreview }))
);
const UnifiedDetailView = lazy(() =>
  import('@/components/library/UnifiedDetailView').then((m) => ({ default: m.UnifiedDetailView }))
);

export type UnifiedLibraryMode = 'react' | 'standard' | 'micro' | 'css';

interface CssAnimItem {
  id: string;
  title: string;
  zhTitle: string;
  category: string;
  className: string;
  css: string;
}

const CSS_ANIM_TOTAL = 105;
const reactPromptCache = new Map<string, { full: string; en: string }>();
const microManifest = microManifestRaw as {
  total: number;
  packs: { id: string; name: string; count: number }[];
};
const componentsManifest = componentsManifestRaw as {
  total: number;
};

const STANDARD_COMPONENTS_TOTAL = componentsManifest.total + 31;

interface GalleryViewProps {
  categories: CatalogCategory[];
  components: CatalogComponent[];
  activeCategory: string;
  onlyFavorites: boolean;
  favorites: Set<string>;
  search: string;
  resetSignal?: number;
  mode: UnifiedLibraryMode;
  onModeChange: (mode: UnifiedLibraryMode) => void;
  onCategoryChange: (cat: string) => void;
  onToggleFavorite: (id: string) => void;
  onSelectComponent: (id: string) => void;
}

export function GalleryView({
  categories,
  components,
  activeCategory,
  onlyFavorites,
  favorites,
  search,
  resetSignal = 0,
  mode,
  onModeChange,
  onCategoryChange,
  onToggleFavorite,
  onSelectComponent,
}: GalleryViewProps) {
  const { isEn, t } = useI18n();
  const { isPro, requireLoginForPrompt } = useAuth();
  const [cssCat, setCssCat] = useState<string>('全部');
  const [cssAnimItems, setCssAnimItems] = useState<CssAnimItem[]>([]);
  const [cssAnimLoading, setCssAnimLoading] = useState(false);
  const [reactLimit, setReactLimit] = useState<number>(18);

  const [microPack, setMicroPack] = useState<string>(microManifest.packs[0]?.id || 'buttons');
  const [microItems, setMicroItems] = useState<CssMicroItem[]>([]);
  const [microLoading, setMicroLoading] = useState(false);
  const [microLimit, setMicroLimit] = useState(24);
  const [selectedMicro, setSelectedMicro] = useState<CssMicroItem | null>(null);
  const [microReplayKey, setMicroReplayKey] = useState(0);

  const [selectedCssAnim, setSelectedCssAnim] = useState<CssAnimItem | null>(null);
  const [cssReplayKey, setCssReplayKey] = useState(1);

  const [playingCss, setPlayingCss] = useState<Record<string, number>>({});
  const [replayCounts, setReplayCounts] = useState<Record<string, number>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedMicro(null);
    setSelectedCssAnim(null);
  }, [resetSignal]);

  useEffect(() => {
    if (mode !== 'micro') return;
    let cancelled = false;
    setMicroLoading(true);
    setMicroLimit(24);
    loadCssMicroPack(microPack).then((items) => {
      if (cancelled) return;
      setMicroItems(items);
      setMicroLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [mode, microPack]);

  useEffect(() => {
    if (mode !== 'css' || cssAnimItems.length > 0) return;
    let cancelled = false;
    setCssAnimLoading(true);
    Promise.all([
      import('@/data/css-animations.json'),
      import('@/styles/chilun-keyframes.css'),
    ])
      .then(([animMod]) => {
        if (cancelled) return;
        const data = animMod.default as { total: number; animations: CssAnimItem[] };
        setCssAnimItems(data.animations || []);
        setCssAnimLoading(false);
      })
      .catch(() => {
        if (!cancelled) setCssAnimLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [mode, cssAnimItems.length]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return components.filter((comp) => {
      if (onlyFavorites && !favorites.has(comp.id)) return false;
      if (activeCategory !== 'all' && comp.category !== activeCategory) return false;
      if (q) {
        const hay = `${comp.id} ${comp.title} ${comp.zhTitle} ${comp.zhDesc}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [components, onlyFavorites, favorites, activeCategory, search]);

  const cssCategoryItems = useMemo(() => {
    const cats = Array.from(new Set(cssAnimItems.map((a) => a.category)));
    return [
      { id: '全部', label: t('全部', 'All'), count: cssAnimItems.length || CSS_ANIM_TOTAL },
      ...cats.map((c) => {
        const mapped = CSS_ANIM_CAT_LABELS[c];
        return {
          id: c,
          label: mapped ? (isEn ? mapped.en : mapped.zh) : c,
          count: cssAnimItems.filter((a) => a.category === c).length,
        };
      }),
    ];
  }, [cssAnimItems, isEn, t]);

  const reactCategoryItems = useMemo(
    () => [
      { id: 'all', label: t('全部', 'All'), count: components.length },
      ...categories.map((cat) => ({
        id: cat.id,
        label: isEn ? cat.labelEn : cat.label,
        count: components.filter((c) => c.category === cat.id).length,
      })),
    ],
    [categories, components, isEn, t]
  );

  const microPackItems = useMemo(
    () =>
      microManifest.packs.map((pk) => {
        const mapped = MICRO_PACK_LABELS[pk.id];
        return {
          id: pk.id,
          label: mapped ? (isEn ? mapped.en : mapped.zh) : pk.name,
          count: pk.count,
        };
      }),
    [isEn]
  );

  const filteredCss = useMemo(() => {
    const q = search.trim().toLowerCase();
    return cssAnimItems.filter((a) => {
      if (cssCat !== '全部' && a.category !== cssCat) return false;
      if (q && !`${a.id} ${a.title} ${a.zhTitle} ${a.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [cssAnimItems, cssCat, search]);

  const filteredMicro = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return microItems;
    return microItems.filter((item) =>
      `${item.id} ${item.zhTitle} ${item.title} ${item.category} ${item.tags.join(' ')}`
        .toLowerCase()
        .includes(q)
    );
  }, [microItems, search]);

  const copyText = async (key: string, text: string, e?: React.MouseEvent) => {
    if (!requireLoginForPrompt(e)) return;
    e?.stopPropagation();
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
    setCopiedId(key);
    setTimeout(() => setCopiedId((cur) => (cur === key ? null : cur)), 1800);
  };

  const copyReactPrompt = async (comp: CatalogComponent, e: React.MouseEvent) => {
    if (!requireLoginForPrompt(e)) return;
    e.stopPropagation();
    const isCompPro = isProComponent(comp.id);
    if (isCompPro && !isPro) {
      onSelectComponent(comp.id);
      return;
    }
    const cached = reactPromptCache.get(comp.id);
    let text = cached
      ? isEn
        ? cached.en || cached.full
        : cached.full
      : isEn
        ? comp.promptEn || comp.promptFull || ''
        : comp.promptFull || '';

    if (!text) {
      try {
        const { CODE_LOADERS } = await import('@/data/code-loaders');
        const loader = CODE_LOADERS[comp.id];
        if (loader) {
          const mod = await loader();
          const prompts = mod.default?.prompts;
          if (prompts) {
            reactPromptCache.set(comp.id, {
              full: prompts.full || '',
              en: prompts.en || prompts.full || '',
            });
            text = isEn ? prompts.en || prompts.full || '' : prompts.full || '';
          }
        }
      } catch {
        // fallback to detail view below
      }
    }

    if (!text) {
      onSelectComponent(comp.id);
      return;
    }
    await copyText(comp.id, text);
  };

  const replayCard = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setReplayCounts((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const getMicroLabel = (item: CssMicroItem) =>
    isEn ? formatEnTitle(item.title, item.zhTitle) : formatZhTitle(item.zhTitle);

  const getMicroCategory = (item: CssMicroItem) => {
    const pk = microManifest.packs.find((p) => p.name === item.category);
    const mapped = pk ? MICRO_PACK_LABELS[pk.id] : undefined;
    return mapped ? (isEn ? mapped.en : mapped.zh) : item.category;
  };

  const getCssCategory = (cat: string) => {
    const mapped = CSS_ANIM_CAT_LABELS[cat];
    return mapped ? (isEn ? mapped.en : mapped.zh) : cat;
  };

  const makeMicroPromptZh = (item: CssMicroItem) =>
    `将以下「${item.zhTitle}」纯 CSS 微动效封装为 React + TypeScript 组件（支持 className、文本与事件回调，兼容深浅主题与 prefers-reduced-motion）：\n\n\`\`\`html\n${item.html.trim()}\n\`\`\`\n\`\`\`css\n${item.css.trim()}\n\`\`\``;

  const makeMicroPromptEn = (item: CssMicroItem) =>
    `Wrap this "${getMicroLabel(item)}" pure CSS micro-interaction as a reusable React + TypeScript component (supporting className, children/label, handlers, dark/light themes, and prefers-reduced-motion):\n\n\`\`\`html\n${item.html.trim()}\n\`\`\`\n\`\`\`css\n${item.css.trim()}\n\`\`\``;

  const makeMicroQuickPrompt = (item: CssMicroItem) =>
    isEn
      ? `Build the "${getMicroLabel(item)}" CSS micro-interaction as a typed React component with prefers-reduced-motion.`
      : `用 React + TypeScript 封装「${item.zhTitle}」纯 CSS 微动效，支持深浅主题与减弱动效降级。`;

  const makeCssPromptZh = (anim: CssAnimItem) =>
    `用纯 CSS（零 JS 动效依赖）实现「${anim.zhTitle}」关键帧动画，支持自定义时长/缓动并在 @media (prefers-reduced-motion: reduce) 下关闭：\n\`\`\`css\n${anim.css.trim()}\n\`\`\``;

  const makeCssPromptEn = (anim: CssAnimItem) =>
    `Implement the pure CSS "${anim.title}" @keyframes animation (zero JS animation deps) with customizable duration/easing and @media (prefers-reduced-motion: reduce) fallback:\n\`\`\`css\n${anim.css.trim()}\n\`\`\``;

  const makeCssQuickPrompt = (anim: CssAnimItem) =>
    isEn
      ? `Implement the pure CSS @keyframes "${anim.title}" (.${anim.id}) with prefers-reduced-motion fallback.`
      : `用纯 CSS @keyframes 实现「${anim.zhTitle}」（.${anim.id}），兼容 prefers-reduced-motion。`;

  // Full-Page Unified Detail View: CSS Micro-Effect
  if (selectedMicro) {
    const idx = filteredMicro.findIndex((x) => x.id === selectedMicro.id);
    const prev = idx > 0 ? filteredMicro[idx - 1] : null;
    const next = idx >= 0 && idx < filteredMicro.length - 1 ? filteredMicro[idx + 1] : null;
    const combinedHtmlCss = `${selectedMicro.html}\n\n<style>\n${selectedMicro.css}\n</style>`;

    return (
      <Suspense
        fallback={
          <div className="text-muted-foreground flex items-center justify-center py-28 text-xs">
            {t('正在加载详情...', 'Loading detail...')}
          </div>
        }
      >
        <UnifiedDetailView
          itemKey={`micro-${selectedMicro.id}`}
          backLabel={t('交互组件', 'Components')}
          title={getMicroLabel(selectedMicro)}
          badge={getMicroCategory(selectedMicro)}
          onBack={() => setSelectedMicro(null)}
          prevItem={prev ? { label: getMicroLabel(prev), onClick: () => setSelectedMicro(prev) } : null}
          nextItem={next ? { label: getMicroLabel(next), onClick: () => setSelectedMicro(next) } : null}
          allowStageThemeToggle={false}
          stageClassName="bg-zinc-950/95 text-zinc-50 p-4 sm:p-6"
          onReplay={() => setMicroReplayKey((k) => k + 1)}
          preview={
            <div className="h-[300px] w-full max-w-2xl">
              <Suspense fallback={null}>
                <ShadowPreview
                  key={`${selectedMicro.id}-${microReplayKey}`}
                  html={selectedMicro.html}
                  css={selectedMicro.css}
                  scale={1.18}
                />
              </Suspense>
            </div>
          }
          promptFull={isEn ? makeMicroPromptEn(selectedMicro) : makeMicroPromptZh(selectedMicro)}
          promptQuick={makeMicroQuickPrompt(selectedMicro)}
          promptEn={makeMicroPromptEn(selectedMicro)}
          codeSnippets={[
            {
              id: 'combined',
              label: t('完整代码', 'HTML + CSS'),
              filename: `${selectedMicro.id}.html`,
              code: combinedHtmlCss,
              language: 'html',
            },
            {
              id: 'html',
              label: t('结构代码', 'HTML'),
              filename: `${selectedMicro.id}.html`,
              code: selectedMicro.html,
              language: 'html',
            },
            {
              id: 'css',
              label: t('样式代码', 'CSS'),
              filename: `${selectedMicro.id}.css`,
              code: selectedMicro.css,
              language: 'css',
            },
          ]}
        />
      </Suspense>
    );
  }

  // Full-Page Unified Detail View: Pure CSS Keyframe Animation
  if (selectedCssAnim) {
    const idx = filteredCss.findIndex((x) => x.id === selectedCssAnim.id);
    const prev = idx > 0 ? filteredCss[idx - 1] : null;
    const next = idx >= 0 && idx < filteredCss.length - 1 ? filteredCss[idx + 1] : null;

    return (
      <Suspense
        fallback={
          <div className="text-muted-foreground flex items-center justify-center py-28 text-xs">
            {t('正在加载详情...', 'Loading detail...')}
          </div>
        }
      >
        <UnifiedDetailView
          itemKey={`css-${selectedCssAnim.id}`}
          backLabel={t('交互组件', 'Components')}
          title={isEn ? selectedCssAnim.title : selectedCssAnim.zhTitle}
          badge={getCssCategory(selectedCssAnim.category)}
          onBack={() => setSelectedCssAnim(null)}
          prevItem={
            prev
              ? {
                  label: isEn ? prev.title : prev.zhTitle,
                  onClick: () => {
                    setSelectedCssAnim(prev);
                    setCssReplayKey((k) => k + 1);
                  },
                }
              : null
          }
          nextItem={
            next
              ? {
                  label: isEn ? next.title : next.zhTitle,
                  onClick: () => {
                    setSelectedCssAnim(next);
                    setCssReplayKey((k) => k + 1);
                  },
                }
              : null
          }
          onReplay={() => setCssReplayKey((k) => k + 1)}
          preview={
            <button
              type="button"
              onClick={() => setCssReplayKey((k) => k + 1)}
              title={t('点击重播关键帧动效', 'Click to replay keyframe animation')}
              className="flex flex-col items-center gap-4 cursor-pointer"
            >
              <div
                key={`${selectedCssAnim.id}-${cssReplayKey}`}
                className={cn(
                  'bg-foreground text-background flex h-16 min-w-[180px] items-center justify-center rounded-xl px-7 text-base font-semibold shadow-md',
                  selectedCssAnim.className
                )}
              >
                {isEn ? selectedCssAnim.title : selectedCssAnim.zhTitle}
              </div>
              <span className="text-muted-foreground text-xs">
                {t('点击元素或右上角重播按钮再次触发动效', 'Click the element or Replay button to trigger again')}
              </span>
            </button>
          }
          promptFull={isEn ? makeCssPromptEn(selectedCssAnim) : makeCssPromptZh(selectedCssAnim)}
          promptQuick={makeCssQuickPrompt(selectedCssAnim)}
          promptEn={makeCssPromptEn(selectedCssAnim)}
          codeSnippets={[
            {
              id: 'css',
              label: t('关键帧样式', 'CSS Keyframes'),
              filename: `${selectedCssAnim.id}.css`,
              code: selectedCssAnim.css,
              language: 'css',
            },
          ]}
        />
      </Suspense>
    );
  }

  const unifiedHeaderNode = (
    <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border/60">
      <HubModeTabs
        value={mode}
        onChange={onModeChange}
        items={[
          { id: 'react', label: t('动态组件', 'React Motion'), count: components.length },
          { id: 'standard', label: t('标准组件', 'Standard UI'), count: STANDARD_COMPONENTS_TOTAL },
          { id: 'micro', label: t('交互微动效', 'Micro-Effects'), count: microManifest.total },
          { id: 'css', label: t('关键帧动画', 'CSS Keyframes'), count: cssAnimItems.length || CSS_ANIM_TOTAL },
        ]}
      />

      {mode === 'react' && onlyFavorites && (
        <span className="bg-amber-500/15 text-amber-600 dark:text-amber-400 mb-2 inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium">
          <Star className="size-3 fill-current" />
          {t(`我的收藏 (${filtered.length})`, `Favorites (${filtered.length})`)}
        </span>
      )}
    </div>
  );

  if (mode === 'standard') {
    return (
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1440px] space-y-6 px-5 py-7 sm:px-8">
            {unifiedHeaderNode}
            <div className="text-muted-foreground flex h-56 items-center justify-center text-xs">
              {t('正在加载标准组件...', 'Loading standard components...')}
            </div>
          </div>
        }
      >
        <StandardComponentsPanel
          search={search}
          resetSignal={resetSignal}
          headerNode={unifiedHeaderNode}
        />
      </Suspense>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-5 py-6 sm:px-8">
      {/* Unified Header & Category Strip */}
      <div className="space-y-3.5">
        {unifiedHeaderNode}

        {mode === 'react' && (
          <HubFilterPills
            value={onlyFavorites ? '' : activeCategory}
            onChange={(cat) => {
              onCategoryChange(cat);
              setReactLimit(18);
            }}
            items={reactCategoryItems}
          />
        )}

        {mode === 'micro' && (
          <HubFilterPills value={microPack} onChange={setMicroPack} items={microPackItems} />
        )}

        {mode === 'css' && (
          <HubFilterPills value={cssCat} onChange={setCssCat} items={cssCategoryItems} />
        )}
      </div>

      {/* Mode 1: Real Live Compiled React Interactive Motion Components */}
      {mode === 'react' &&
        (filtered.length === 0 ? (
          <div className="text-muted-foreground flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed py-24 text-center text-sm">
            <p>{t('暂无匹配的动态组件', 'No matching motion components')}</p>
            <p className="text-xs opacity-75">
              {onlyFavorites ? (
                t('点击卡片右下角星标即可加入收藏', 'Click the star icon on any card to favorite it')
              ) : (
                <>
                  {t('试试切换至 ', 'Try switching to ')}
                  <button
                    type="button"
                    onClick={() => onModeChange('standard')}
                    className="text-foreground underline underline-offset-2 cursor-pointer"
                  >
                    {t(`标准组件 (${STANDARD_COMPONENTS_TOTAL})`, `Standard UI (${STANDARD_COMPONENTS_TOTAL})`)}
                  </button>
                  {t(' 或其他分类查看匹配结果', ' or another category')}
                </>
              )}
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filtered.slice(0, reactLimit).map((comp) => {
                const isFav = favorites.has(comp.id);
                const isCopied = copiedId === comp.id;
                const isCompPro = isProComponent(comp.id);
                return (
                  <div
                    key={comp.id}
                    className="group bg-card hover:border-foreground/25 flex flex-col overflow-hidden rounded-xl border border-border/70 transition-colors"
                  >
                    <div className="relative">
                      <LiveCardPreview component={comp} replayKey={replayCounts[comp.id] || 0} />
                      {isCompPro && (
                        <span className="bg-foreground/90 text-background pointer-events-none absolute top-2.5 right-2.5 z-20 rounded-full px-2 py-0.5 font-mono text-[9px] font-semibold tracking-wide">
                          PRO
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => replayCard(comp.id, e)}
                        title={t('重播动画', 'Replay animation')}
                        className="bg-background/85 text-muted-foreground hover:text-foreground absolute top-2.5 left-2.5 z-20 inline-flex size-7 items-center justify-center rounded-md border border-border/70 opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100 cursor-pointer"
                      >
                        <RotateCcw className="size-3.5" />
                      </button>
                    </div>

                    <div
                      onClick={() => onSelectComponent(comp.id)}
                      className="hover:bg-accent/35 flex h-12 cursor-pointer items-center justify-between gap-2 border-t border-border/60 px-3.5 transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium tracking-tight">
                          {isEn ? comp.title : comp.zhTitle}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => copyReactPrompt(comp, e)}
                          title={t('复制完整工程提示词', 'Copy AI engineering prompt')}
                          className={cn(
                            'inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-medium transition-all cursor-pointer',
                            isCopied
                              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-500'
                              : 'border-border/80 bg-background/80 text-foreground hover:bg-foreground hover:text-background'
                          )}
                        >
                          {isCopied ? <Check className="size-3" /> : <Sparkles className="size-3" />}
                          {isCopied ? t('已复制', 'Copied') : t('提示词', 'Prompt')}
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectComponent(comp.id);
                          }}
                          title={t('查看提示词详情与源码', 'Inspect prompt & source')}
                          className="text-muted-foreground hover:text-foreground inline-flex size-7 items-center justify-center rounded-md transition-colors cursor-pointer"
                        >
                          <Code2 className="size-3.5" />
                        </button>

                        <button
                          type="button"
                          title={isFav ? t('取消收藏', 'Unfavorite') : t('收藏', 'Favorite')}
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleFavorite(comp.id);
                          }}
                          className="text-muted-foreground hover:text-foreground inline-flex size-7 items-center justify-center rounded-md transition-colors cursor-pointer"
                        >
                          <Star
                            className={cn('size-3.5', isFav && 'fill-amber-400 text-amber-400')}
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {filtered.length > reactLimit && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setReactLimit((n) => n + 24)}
                  className="border-border hover:bg-accent rounded-full border px-5 py-2 text-xs font-medium cursor-pointer"
                >
                  {t(
                    `加载更多动态组件（剩余 ${filtered.length - reactLimit} 款）`,
                    `Load more (${filtered.length - reactLimit} remaining)`
                  )}
                </button>
              </div>
            )}
          </>
        ))}

      {/* Mode 3: Shadow-DOM Micro-Effects */}
      {mode === 'micro' &&
        (microLoading ? (
          <div className="text-muted-foreground flex h-56 items-center justify-center text-xs">
            {t('正在加载交互微动效...', 'Loading micro-effects...')}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredMicro.slice(0, microLimit).map((item) => {
                const pKey = `mp-${item.id}`;
                const isCopied = copiedId === pKey;
                return (
                  <div
                    key={item.id}
                    className="bg-card hover:border-foreground/30 flex flex-col overflow-hidden rounded-xl border border-border/70 transition-colors"
                  >
                    <div className="preview-dots h-44 w-full overflow-hidden bg-zinc-950/90">
                      <Suspense fallback={null}>
                        <ShadowPreview html={item.html} css={item.css} scale={0.9} />
                      </Suspense>
                    </div>
                    <div
                      onClick={() => setSelectedMicro(item)}
                      className="hover:bg-accent/35 flex h-12 cursor-pointer items-center justify-between gap-2 border-t border-border/60 px-3.5 transition-colors"
                    >
                      <span className="min-w-0 flex-1 truncate text-[13px] font-medium tracking-tight">
                        {getMicroLabel(item)}
                      </span>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) =>
                            copyText(
                              pKey,
                              isEn ? makeMicroPromptEn(item) : makeMicroPromptZh(item),
                              e
                            )
                          }
                          title={t('复制完整工程提示词', 'Copy AI prompt')}
                          className={cn(
                            'inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-medium cursor-pointer transition-all',
                            isCopied
                              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-500'
                              : 'border-border/80 bg-background/80 text-foreground hover:bg-foreground hover:text-background'
                          )}
                        >
                          {isCopied ? <Check className="size-3" /> : <Sparkles className="size-3" />}
                          {isCopied ? t('已复制', 'Copied') : t('提示词', 'Prompt')}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedMicro(item);
                          }}
                          title={t('查看提示词详情与源码', 'Inspect prompt & source')}
                          className="text-muted-foreground hover:text-foreground inline-flex size-7 items-center justify-center rounded-md transition-colors cursor-pointer"
                        >
                          <Code2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredMicro.length > microLimit && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setMicroLimit((n) => n + 24)}
                  className="border-border hover:bg-accent rounded-full border px-5 py-2 text-xs font-medium cursor-pointer"
                >
                  {t(
                    `加载更多微动效（剩余 ${filteredMicro.length - microLimit} 款）`,
                    `Load more (${filteredMicro.length - microLimit} remaining)`
                  )}
                </button>
              </div>
            )}
          </>
        ))}

      {/* Mode 4: Pure CSS Keyframe Animations */}
      {mode === 'css' &&
        (cssAnimLoading ? (
          <div className="text-muted-foreground flex h-56 items-center justify-center text-xs">
            {t('正在加载关键帧动画...', 'Loading CSS keyframes...')}
          </div>
        ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {filteredCss.map((anim) => {
            const playTick = playingCss[anim.id] || 0;
            const promptKey = `cssp-${anim.id}`;
            const isCopied = copiedId === promptKey;
            return (
              <div
                key={anim.id}
                onMouseEnter={() =>
                  setPlayingCss((p) => ({ ...p, [anim.id]: (p[anim.id] || 0) + 1 }))
                }
                className="bg-card hover:border-foreground/30 group flex flex-col overflow-hidden rounded-xl border border-border/70 transition-colors"
              >
                <div
                  onClick={() =>
                    setPlayingCss((p) => ({ ...p, [anim.id]: (p[anim.id] || 0) + 1 }))
                  }
                  className="preview-dots flex h-32 cursor-pointer items-center justify-center overflow-hidden p-4"
                >
                  <div
                    key={playTick}
                    className={cn(
                      'bg-foreground text-background flex h-11 min-w-[116px] items-center justify-center rounded-lg px-4 text-xs font-semibold shadow-sm',
                      playTick > 0 && anim.className
                    )}
                  >
                    {isEn ? anim.title : anim.zhTitle}
                  </div>
                </div>

                <div
                  onClick={() => {
                    setSelectedCssAnim(anim);
                    setCssReplayKey((k) => k + 1);
                  }}
                  className="hover:bg-accent/35 flex h-12 cursor-pointer items-center justify-between gap-2 border-t border-border/60 px-3.5 transition-colors"
                >
                  <div className="flex min-w-0 items-center gap-1.5">
                    <Play className="text-muted-foreground size-3 shrink-0" />
                    <span className="truncate text-[13px] font-medium tracking-tight">
                      {isEn ? anim.title : anim.zhTitle}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) =>
                        copyText(
                          promptKey,
                          isEn ? makeCssPromptEn(anim) : makeCssPromptZh(anim),
                          e
                        )
                      }
                      title={t('复制完整工程提示词', 'Copy AI prompt')}
                      className={cn(
                        'inline-flex h-7 items-center gap-1 rounded-md border px-2 text-[11px] font-medium cursor-pointer transition-all',
                        isCopied
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-500'
                          : 'border-border/80 bg-background/80 text-foreground hover:bg-foreground hover:text-background'
                      )}
                    >
                      {isCopied ? <Check className="size-3" /> : <Sparkles className="size-3" />}
                      {isCopied ? t('已复制', 'Copied') : t('提示词', 'Prompt')}
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedCssAnim(anim);
                        setCssReplayKey((k) => k + 1);
                      }}
                      title={t('查看提示词详情与源码', 'Inspect prompt & source')}
                      className="text-muted-foreground hover:text-foreground inline-flex size-7 items-center justify-center rounded-md transition-colors cursor-pointer"
                    >
                      <Code2 className="size-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        ))}
    </div>
  );
}
