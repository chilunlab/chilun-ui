import React, { useEffect, useMemo, useState } from 'react';
import { Check, Code2, Sparkles } from 'lucide-react';
import manifestRaw from '@/data/components-manifest.json';
import {
  loadComponentCategory,
  type MultiPlatformComponentItem,
} from '@/data/component-loaders';
import {
  REAL_INTERACTIVE_COMPONENTS,
  type LiveInteractiveComponent,
} from '@/components/library/RealComponentsCatalog';
import { WEUI_MIN_CSS } from '@/data/weui-css';
import { ShadowPreview } from '@/components/library/ShadowPreview';
import { UnifiedDetailView } from '@/components/library/UnifiedDetailView';
import { HubFilterPills } from '@/components/library/HubNavBars';
import {
  STANDARD_CAT_LABELS,
  formatEnTitle,
  formatPlatform,
  formatZhTitle,
  useI18n,
} from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

interface CategoryMeta {
  id: string;
  name: string;
  desc: string;
  count: number;
}

const manifest = manifestRaw as {
  total: number;
  categories: CategoryMeta[];
};

type SelectedComponent =
  | { kind: 'live'; item: LiveInteractiveComponent }
  | { kind: 'html'; item: MultiPlatformComponentItem };

export default function ComponentsHub({
  search,
  resetSignal = 0,
  headerNode,
}: {
  search: string;
  resetSignal?: number;
  headerNode?: React.ReactNode;
}) {
  const { locale, isEn, t } = useI18n();
  const { requireLoginForPrompt } = useAuth();
  const [activeCat, setActiveCat] = useState<string>('basic');
  const [htmlItems, setHtmlItems] = useState<MultiPlatformComponentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [limit, setLimit] = useState(24);
  const [selected, setSelected] = useState<SelectedComponent | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    setSelected(null);
  }, [resetSignal]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLimit(24);
    setSelected(null);
    loadComponentCategory(activeCat).then((data) => {
      if (cancelled) return;
      setHtmlItems(data);
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [activeCat]);

  const categoryTotals = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of manifest.categories) {
      const liveCnt = REAL_INTERACTIVE_COMPONENTS.filter((x) => x.category === c.id).length;
      map[c.id] = c.count + liveCnt;
    }
    return map;
  }, []);

  const filteredLive = useMemo(() => {
    const q = search.trim().toLowerCase();
    return REAL_INTERACTIVE_COMPONENTS.filter((item) => {
      if (item.category !== activeCat) return false;
      if (q && !`${item.id} ${item.zhTitle} ${item.title} ${item.platform}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [activeCat, search]);

  const filteredHtml = useMemo(() => {
    const q = search.trim().toLowerCase();
    return htmlItems.filter((item) => {
      if (q) {
        const hay = `${item.id} ${item.zhTitle} ${item.title} ${item.platform} ${item.stack}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [htmlItems, search]);

  const combinedItems = useMemo<SelectedComponent[]>(
    () => [
      ...filteredLive.map((item) => ({ kind: 'live' as const, item })),
      ...filteredHtml.map((item) => ({ kind: 'html' as const, item })),
    ],
    [filteredLive, filteredHtml]
  );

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
    setTimeout(() => setCopiedId((cur) => (cur === key ? null : cur)), 1700);
  };

  const getItemTitle = (item: { zhTitle: string; title: string }) =>
    isEn ? formatEnTitle(item.title, item.zhTitle) : formatZhTitle(item.zhTitle);

  const compactHtmlForPrompt = (raw: string) =>
    raw
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\n\s*\n+/g, '\n')
      .trim();

  const makeLivePromptZh = (item: LiveInteractiveComponent) =>
    `用 React + TypeScript + Tailwind CSS 实现可交互「${formatZhTitle(item.zhTitle)}」组件（适用端：${formatPlatform(item.platform, 'zh')}）：
- 核心交互：${item.code.replace(/^\/\/\s*/, '')}
- 工程要求：提供严格 TypeScript Props、键盘/触控可访问性（ARIA）、深浅主题（dark:）及可运行示例。`;

  const makeLivePromptEn = (item: LiveInteractiveComponent) =>
    `Build an interactive "${formatEnTitle(item.title)}" component in React + TypeScript + Tailwind CSS (Target: ${formatPlatform(item.platform, 'en')}):
- Core interaction: ${item.behaviorEn}
- Delivery: Typed Props, keyboard/pointer ARIA accessibility, light/dark modes (dark:), and a runnable demo.`;

  const makeLiveQuickPrompt = (item: LiveInteractiveComponent) =>
    isEn
      ? `Build an accessible "${formatEnTitle(item.title)}" in React + Tailwind CSS (${item.behaviorEn}).`
      : `用 React + Tailwind CSS 实现「${formatZhTitle(item.zhTitle)}」：${item.code.replace(/^\/\/\s*/, '')}。`;

  const makeHtmlPromptZh = (item: MultiPlatformComponentItem) => {
    const targetGuide =
      item.platform === '微信小程序'
        ? '输出微信小程序（WXML/WXSS）与 React + Tailwind 双版本，兼容底部安全区。'
        : '封装为属性可配置的 React + TypeScript + Tailwind CSS 组件，支持深浅主题与无障碍 ARIA。';

    return `构建「${formatZhTitle(item.zhTitle)}」标准组件（${formatPlatform(item.platform, 'zh')}），${targetGuide}\n\n\`\`\`html\n${compactHtmlForPrompt(item.code)}\n\`\`\``;
  };

  const makeHtmlPromptEn = (item: MultiPlatformComponentItem) => {
    const targetGuide =
      item.platform === '微信小程序'
        ? 'Deliver mini-program friendly markup plus a reusable React + Tailwind CSS component with safe-area padding.'
        : 'Extract into a typed React + TypeScript + Tailwind CSS component with ARIA accessibility and light/dark modes.';

    return `Build a "${formatEnTitle(item.title)}" UI component (${formatPlatform(item.platform, 'en')}). ${targetGuide}\n\n\`\`\`html\n${compactHtmlForPrompt(item.code)}\n\`\`\``;
  };

  const makeHtmlQuickPrompt = (item: MultiPlatformComponentItem) =>
    isEn
      ? `Recreate "${formatEnTitle(item.title)}" as a reusable React + Tailwind CSS component with responsive & dark-mode support.`
      : `用 React + Tailwind CSS 复刻「${formatZhTitle(item.zhTitle)}」组件，支持响应式与深浅主题。`;

  // Full-Page Unified Detail View
  if (selected) {
    const idx = combinedItems.findIndex(
      (x) => x.kind === selected.kind && x.item.id === selected.item.id
    );
    const prev = idx > 0 ? combinedItems[idx - 1] : null;
    const next = idx >= 0 && idx < combinedItems.length - 1 ? combinedItems[idx + 1] : null;

    if (selected.kind === 'live') {
      const item = selected.item;
      return (
        <UnifiedDetailView
          itemKey={`live-${item.id}`}
          backLabel={t('交互组件', 'Components')}
          title={getItemTitle(item)}
          badge={formatPlatform(item.platform, locale)}
          onBack={() => setSelected(null)}
          prevItem={prev ? { label: getItemTitle(prev.item), onClick: () => setSelected(prev) } : null}
          nextItem={next ? { label: getItemTitle(next.item), onClick: () => setSelected(next) } : null}
          preview={
            <div className="flex w-full items-center justify-center p-2">{item.render()}</div>
          }
          promptFull={isEn ? makeLivePromptEn(item) : makeLivePromptZh(item)}
          promptQuick={makeLiveQuickPrompt(item)}
          promptEn={makeLivePromptEn(item)}
          codeSnippets={undefined}
        />
      );
    }

    const item = selected.item;
    const isWeui = item.previewKind === 'weui';
    return (
      <UnifiedDetailView
        itemKey={`html-${item.id}`}
        backLabel={t('交互组件', 'Components')}
        title={getItemTitle(item)}
        badge={formatPlatform(item.platform, locale)}
        onBack={() => setSelected(null)}
        prevItem={prev ? { label: getItemTitle(prev.item), onClick: () => setSelected(prev) } : null}
        nextItem={next ? { label: getItemTitle(next.item), onClick: () => setSelected(next) } : null}
        allowStageThemeToggle={!isWeui}
        stageClassName={isWeui ? 'bg-[#ededed] text-zinc-900 p-4 sm:p-6' : 'bg-white text-zinc-900'}
        preview={
          isWeui ? (
            <div className="h-[340px] w-full max-w-md overflow-hidden rounded-xl border border-black/10 bg-[#ededed] shadow-xs">
              <ShadowPreview html={item.html} css={WEUI_MIN_CSS} scale={1} />
            </div>
          ) : (
            <div className="w-full max-w-4xl overflow-x-auto">
              <div
                className="flex flex-wrap items-center justify-center gap-3"
                dangerouslySetInnerHTML={{ __html: item.html }}
              />
            </div>
          )
        }
        promptFull={isEn ? makeHtmlPromptEn(item) : makeHtmlPromptZh(item)}
        promptQuick={makeHtmlQuickPrompt(item)}
        promptEn={makeHtmlPromptEn(item)}
        codeSnippets={[
          {
            id: 'html',
            label: isWeui ? t('小程序源码', 'WeUI HTML') : t('页面源码', 'HTML / Tailwind'),
            filename: `${item.id}.html`,
            code: item.code,
            language: 'html',
          },
        ]}
      />
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-5 py-6 sm:px-8">
      <div className="space-y-3.5">
        {headerNode}

        <HubFilterPills
          value={activeCat}
          onChange={setActiveCat}
          items={manifest.categories.map((cat) => {
            const mapped = STANDARD_CAT_LABELS[cat.id];
            return {
              id: cat.id,
              label: mapped ? (isEn ? mapped.en : mapped.zh) : cat.name,
              count: categoryTotals[cat.id],
            };
          })}
        />
      </div>

      {loading ? (
        <div className="text-muted-foreground flex h-56 items-center justify-center text-xs">
          {t('正在加载组件...', 'Loading components...')}
        </div>
      ) : filteredLive.length === 0 && filteredHtml.length === 0 ? (
        <div className="text-muted-foreground rounded-xl border border-dashed py-20 text-center text-xs">
          {t('当前筛选条件下暂无匹配组件，请切换分类或清空搜索词。', 'No matching components found.')}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredLive.map((item) => {
              const pKey = `lp-${item.id}`;
              const isCopied = copiedId === pKey;
              return (
                <div
                  key={item.id}
                  className="bg-card hover:border-foreground/30 flex flex-col overflow-hidden rounded-xl border border-border/70 transition-colors"
                >
                  <div className="preview-dots relative flex h-52 w-full items-center justify-center overflow-visible bg-zinc-50 p-4 dark:bg-zinc-900/90">
                    <span className="bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 absolute top-2 left-2 rounded-full px-2 py-0.5 text-[10px] font-medium">
                      {t('实时交互', 'Live')}
                    </span>
                    <span className="bg-background/90 text-muted-foreground absolute top-2 right-2 rounded-full border border-border/70 px-2 py-0.5 text-[10px]">
                      {formatPlatform(item.platform, locale)}
                    </span>
                    {item.render()}
                  </div>

                  <div
                    onClick={() => setSelected({ kind: 'live', item })}
                    className="hover:bg-accent/35 flex h-12 cursor-pointer items-center justify-between gap-2 border-t border-border/60 px-3.5 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium tracking-tight">
                        {getItemTitle(item)}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) =>
                          copyText(
                            pKey,
                            isEn ? makeLivePromptEn(item) : makeLivePromptZh(item),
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
                          setSelected({ kind: 'live', item });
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

            {filteredHtml.slice(0, limit).map((item) => {
              const pKey = `cp-${item.id}`;
              const isCopied = copiedId === pKey;
              const isCompactTw =
                item.previewKind === 'tailwind' &&
                /^(twc|live-tw)-(badge|buttons|button-group|kbd|links|indicators|toggle|checkbox|radio|spinner|rating|avatar|breadcrumb|pagination|range|application-badges|application-buttons|application-button-groups|application-dividers|application-toggles|application-checkboxes|application-inputs|application-selects|application-quantity-inputs)-/.test(
                  item.id
                );

              return (
                <div
                  key={item.id}
                  className="bg-card hover:border-foreground/30 flex flex-col overflow-hidden rounded-xl border border-border/70 transition-colors"
                >
                  <div
                    onClick={() => setSelected({ kind: 'html', item })}
                    className="relative h-52 w-full cursor-pointer overflow-hidden bg-white text-zinc-900"
                  >
                    {item.previewKind === 'weui' ? (
                      <div className="h-full w-full bg-[#ededed]">
                        <ShadowPreview html={item.html} css={WEUI_MIN_CSS} scale={0.76} />
                      </div>
                    ) : isCompactTw ? (
                      <div className="flex h-full w-full items-center justify-center overflow-hidden bg-white p-5 text-zinc-900">
                        <div
                          className="pointer-events-none flex max-w-full flex-wrap items-center justify-center gap-2 scale-95"
                          dangerouslySetInnerHTML={{ __html: item.html }}
                        />
                      </div>
                    ) : (
                      <div className="h-full w-full overflow-hidden bg-white text-zinc-900">
                        <div
                          className="pointer-events-none origin-top-left p-4"
                          style={{ width: '640px', transform: 'scale(0.58)' }}
                          dangerouslySetInnerHTML={{ __html: item.html }}
                        />
                      </div>
                    )}

                    <span className="bg-background/90 text-muted-foreground absolute top-2 right-2 rounded-full border border-border/70 px-2 py-0.5 text-[10px] backdrop-blur-xs">
                      {formatPlatform(item.platform, locale)}
                    </span>
                  </div>

                  <div
                    onClick={() => setSelected({ kind: 'html', item })}
                    className="hover:bg-accent/35 flex h-12 cursor-pointer items-center justify-between gap-2 border-t border-border/60 px-3.5 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] font-medium tracking-tight">
                        {getItemTitle(item)}
                      </span>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) =>
                          copyText(
                            pKey,
                            isEn ? makeHtmlPromptEn(item) : makeHtmlPromptZh(item),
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
                          setSelected({ kind: 'html', item });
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

          {filteredHtml.length > limit && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setLimit((n) => n + 24)}
                className="border-border hover:bg-accent rounded-full border px-5 py-2 text-xs font-medium cursor-pointer"
              >
                {t(
                  `加载更多组件（剩余 ${filteredHtml.length - limit} 款）`,
                  `Load more (${filteredHtml.length - limit} remaining)`
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
