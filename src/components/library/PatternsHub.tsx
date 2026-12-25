import React, { useEffect, useMemo, useState } from 'react';
import { Check, Code2, Sparkles } from 'lucide-react';
import designSystemsRaw from '@/data/design-systems.json';
import uiBlocksManifestRaw from '@/data/ui-blocks-manifest.json';
import { loadDesignSystemFull } from '@/data/design-system-loaders';
import { loadUIBlockCategory, type CrawledUIBlock } from '@/data/ui-block-loaders';
import { CORE_FLOW_PATTERNS, type CoreFlowPattern } from '@/components/library/CoreFlowsCatalog';
import { ShadowPreview } from '@/components/library/ShadowPreview';
import { UnifiedDetailView } from '@/components/library/UnifiedDetailView';
import { HubFilterPills, HubModeTabs } from '@/components/library/HubNavBars';
import {
  FLOW_PLATFORM_LABELS,
  UI_BLOCK_CAT_LABELS,
  formatEnTitle,
  formatPlatform,
  formatZhTitle,
  useI18n,
} from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

interface BrandDesignSystemMeta {
  id: string;
  name: string;
  colors: string[];
  summary: string;
  zhSummary?: string;
  charCount: number;
}

const dsData = designSystemsRaw as { total: number; systems: BrandDesignSystemMeta[] };
const blocksManifest = uiBlocksManifestRaw as {
  total: number;
  categories: { id: string; name: string; count: number }[];
};

const CORE_PLATFORMS = ['全部端', 'Web SaaS', 'Mobile App', '微信小程序'] as const;

export default function PatternsHub({
  search,
  resetSignal = 0,
}: {
  search: string;
  resetSignal?: number;
}) {
  const { locale, isEn, t } = useI18n();
  const { requireLoginForPrompt } = useAuth();
  const [viewMode, setViewMode] = useState<'blocks' | 'patterns' | 'systems'>('blocks');
  const [corePlatform, setCorePlatform] = useState<(typeof CORE_PLATFORMS)[number]>('全部端');
  const [blockCatId, setBlockCatId] = useState<string>(blocksManifest.categories[0]?.id || 'landing');
  const [blocks, setBlocks] = useState<CrawledUIBlock[]>([]);
  const [blocksLoading, setBlocksLoading] = useState(false);
  const [blockLimit, setBlockLimit] = useState(18);
  const [sysLimit, setSysLimit] = useState(24);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [activeBlock, setActiveBlock] = useState<CrawledUIBlock | null>(null);
  const [activeFlow, setActiveFlow] = useState<CoreFlowPattern | null>(null);
  const [activeSystem, setActiveSystem] = useState<{
    meta: BrandDesignSystemMeta;
    designMd: string | null;
  } | null>(null);

  useEffect(() => {
    setActiveBlock(null);
    setActiveFlow(null);
    setActiveSystem(null);
  }, [resetSignal]);

  useEffect(() => {
    if (viewMode !== 'blocks') return;
    let cancelled = false;
    setBlocksLoading(true);
    setBlockLimit(18);
    setActiveBlock(null);
    loadUIBlockCategory(blockCatId).then((items) => {
      if (cancelled) return;
      setBlocks(items);
      setBlocksLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [viewMode, blockCatId]);

  const filteredCore = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CORE_FLOW_PATTERNS.filter((p) => {
      if (corePlatform !== '全部端' && p.platform !== corePlatform) return false;
      if (q) {
        const hay = `${p.zhTitle} ${p.title} ${p.desc} ${p.platform} ${p.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [corePlatform, search]);

  const filteredBlocks = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return blocks;
    return blocks.filter((b) =>
      `${b.id} ${b.zhTitle} ${b.title} ${b.category} ${b.tags.join(' ')}`.toLowerCase().includes(q)
    );
  }, [blocks, search]);

  const filteredSystems = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return dsData.systems;
    return dsData.systems.filter((s) =>
      `${s.id} ${s.name} ${s.summary} ${s.zhSummary || ''}`.toLowerCase().includes(q)
    );
  }, [search]);

  const copyRaw = async (key: string, text: string, e?: React.MouseEvent) => {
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

  const getBlockTitle = (b: CrawledUIBlock) =>
    isEn ? formatEnTitle(b.title, b.zhTitle) : formatZhTitle(b.zhTitle);

  const getBlockCategoryLabel = (catName: string) => {
    const found = blocksManifest.categories.find((c) => c.name === catName);
    const mapped = found ? UI_BLOCK_CAT_LABELS[found.id] : undefined;
    return mapped ? (isEn ? mapped.en : mapped.zh) : catName;
  };

  const compactMarkup = (raw: string) =>
    raw
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\n\s*\n+/g, '\n')
      .trim();

  const makeBlockPromptZh = (b: CrawledUIBlock) =>
    `用 React + TypeScript + Tailwind CSS 封装「${formatZhTitle(b.zhTitle)}」响应式界面区块（支持属性配置与深浅主题）：\n\n\`\`\`html\n${compactMarkup(b.html)}\n\`\`\`${b.css ? `\n\`\`\`css\n${compactMarkup(b.css)}\n\`\`\`` : ''}`;

  const makeBlockPromptEn = (b: CrawledUIBlock) =>
    `Convert this "${getBlockTitle(b)}" layout into a responsive React + TypeScript + Tailwind CSS component with clean props and light/dark themes:\n\n\`\`\`html\n${compactMarkup(b.html)}\n\`\`\`${b.css ? `\n\`\`\`css\n${compactMarkup(b.css)}\n\`\`\`` : ''}`;

  const makeBlockQuickPrompt = (b: CrawledUIBlock) =>
    isEn
      ? `Recreate the "${getBlockTitle(b)}" responsive section in React + Tailwind CSS with dark/light modes.`
      : `用 React + TypeScript + Tailwind CSS 复刻「${formatZhTitle(b.zhTitle)}」响应式区块，兼容深浅主题。`;

  const makeFlowPromptEn = (p: CoreFlowPattern) => p.promptEn;

  const getSystemSummary = (sys: BrandDesignSystemMeta) =>
    isEn ? sys.summary : sys.zhSummary || sys.summary;

  const openSystemDetail = async (sys: BrandDesignSystemMeta) => {
    setActiveSystem({ meta: sys, designMd: null });
    const full = await loadDesignSystemFull(sys.id);
    setActiveSystem((cur) =>
      cur && cur.meta.id === sys.id
        ? { meta: sys, designMd: full?.designMd || '' }
        : cur
    );
  };

  const copyPrompt = async (key: string, text: string, e?: React.MouseEvent) => {
    if (!requireLoginForPrompt(e)) return;
    await copyRaw(key, text, e);
  };

  const copySystemPrompt = async (sys: BrandDesignSystemMeta, e?: React.MouseEvent) => {
    if (!requireLoginForPrompt(e)) return;
    e?.stopPropagation();
    const full = await loadDesignSystemFull(sys.id);
    if (!full) return;
    const wrapped = isEn
      ? `Follow the complete "${sys.name}" design system specification below (colors, typography, spacing, radius, elevation, and component hierarchy) when generating or refactoring my UI:\n\n${full.designMd}`
      : `请严格遵循以下「${sys.name}」完整设计系统规范（包含色彩、排版、间距、圆角、阴影与组件层级）来生成或重构我的前端界面：\n\n${full.designMd}`;
    await copyRaw(`ds-${sys.id}`, wrapped);
  };

  // Full-Page Unified Detail View 1: UI Block
  if (activeBlock) {
    const idx = filteredBlocks.findIndex((b) => b.id === activeBlock.id);
    const prev = idx > 0 ? filteredBlocks[idx - 1] : null;
    const next = idx >= 0 && idx < filteredBlocks.length - 1 ? filteredBlocks[idx + 1] : null;
    const combinedCode = activeBlock.css
      ? `${activeBlock.html}\n\n<style>\n${activeBlock.css}\n</style>`
      : activeBlock.html;

    return (
      <UnifiedDetailView
        itemKey={`block-${activeBlock.id}`}
        backLabel={t('界面规范', 'Patterns')}
        title={getBlockTitle(activeBlock)}
        badge={getBlockCategoryLabel(activeBlock.category)}
        onBack={() => setActiveBlock(null)}
        prevItem={prev ? { label: getBlockTitle(prev), onClick: () => setActiveBlock(prev) } : null}
        nextItem={next ? { label: getBlockTitle(next), onClick: () => setActiveBlock(next) } : null}
        allowStageThemeToggle={activeBlock.kind === 'tailwind'}
        stageClassName={
          activeBlock.kind === 'tailwind'
            ? 'bg-white text-zinc-900 p-4 sm:p-8'
            : 'bg-zinc-950/95 text-zinc-50 p-4 sm:p-6'
        }
        preview={
          activeBlock.kind === 'tailwind' ? (
            <div className="preview-compact-height w-full overflow-x-auto">
              <div dangerouslySetInnerHTML={{ __html: activeBlock.html }} />
            </div>
          ) : (
            <div className="h-[340px] w-full max-w-3xl">
              <ShadowPreview html={activeBlock.html} css={activeBlock.css} scale={0.95} />
            </div>
          )
        }
        promptFull={isEn ? makeBlockPromptEn(activeBlock) : makeBlockPromptZh(activeBlock)}
        promptQuick={makeBlockQuickPrompt(activeBlock)}
        promptEn={makeBlockPromptEn(activeBlock)}
        codeSnippets={
          activeBlock.css
            ? [
                {
                  id: 'combined',
                  label: t('完整代码', 'HTML + CSS'),
                  filename: `${activeBlock.id}.html`,
                  code: combinedCode,
                  language: 'html',
                },
                {
                  id: 'html',
                  label: t('结构代码', 'HTML'),
                  filename: `${activeBlock.id}.html`,
                  code: activeBlock.html,
                  language: 'html',
                },
                {
                  id: 'css',
                  label: t('样式代码', 'CSS'),
                  filename: `${activeBlock.id}.css`,
                  code: activeBlock.css,
                  language: 'css',
                },
              ]
            : [
                {
                  id: 'html',
                  label: t('页面源码', 'HTML / Tailwind'),
                  filename: `${activeBlock.id}.html`,
                  code: activeBlock.html,
                  language: 'html',
                },
              ]
        }
      />
    );
  }

  // Full-Page Unified Detail View 2: Core Interactive UX Flow
  if (activeFlow) {
    const idx = filteredCore.findIndex((p) => p.id === activeFlow.id);
    const prev = idx > 0 ? filteredCore[idx - 1] : null;
    const next = idx >= 0 && idx < filteredCore.length - 1 ? filteredCore[idx + 1] : null;

    return (
      <UnifiedDetailView
        itemKey={`flow-${activeFlow.id}`}
        backLabel={t('界面规范', 'Patterns')}
        title={isEn ? activeFlow.title : formatZhTitle(activeFlow.zhTitle)}
        badge={formatPlatform(activeFlow.platform, locale)}
        description={isEn ? activeFlow.descEn : activeFlow.desc}
        onBack={() => setActiveFlow(null)}
        prevItem={
          prev
            ? {
                label: isEn ? prev.title : formatZhTitle(prev.zhTitle),
                onClick: () => setActiveFlow(prev),
              }
            : null
        }
        nextItem={
          next
            ? {
                label: isEn ? next.title : formatZhTitle(next.zhTitle),
                onClick: () => setActiveFlow(next),
              }
            : null
        }
        preview={
          <div className="flex w-full items-center justify-center p-2">
            {activeFlow.renderPreview()}
          </div>
        }
        promptFull={isEn ? makeFlowPromptEn(activeFlow) : activeFlow.prompt}
        promptEn={makeFlowPromptEn(activeFlow)}
        codeSnippets={undefined}
      />
    );
  }

  // Full-Page Unified Detail View 3: Brand Design System
  if (activeSystem) {
    const { meta, designMd } = activeSystem;
    const idx = filteredSystems.findIndex((s) => s.id === meta.id);
    const prev = idx > 0 ? filteredSystems[idx - 1] : null;
    const next = idx >= 0 && idx < filteredSystems.length - 1 ? filteredSystems[idx + 1] : null;
    const fullPromptZh = designMd
      ? `请严格遵循以下「${meta.name}」完整设计系统规范（包含色彩、排版、间距、圆角、阴影与组件层级）来生成或重构我的前端界面：\n\n${designMd}`
      : `正在加载「${meta.name}」设计规范...`;
    const fullPromptEn = designMd
      ? `Follow the complete "${meta.name}" design system specification below (color palette, typography, spacing, border radius, elevation, and components) when building my UI:\n\n${designMd}`
      : `Loading "${meta.name}" design specification...`;
    const quickPrompt = isEn
      ? `Apply the "${meta.name}" visual design language (palette: ${meta.colors.join(', ')}) consistently across my UI components, spacing, and typography.`
      : `请参考「${meta.name}」的极简设计语言（主色板：${meta.colors.join('、')}）统一我当前项目的配色、字体排版、圆角与组件层级。`;

    return (
      <UnifiedDetailView
        itemKey={`sys-${meta.id}`}
        backLabel={t('界面规范', 'Patterns')}
        title={meta.name}
        badge={t(
          `${(meta.charCount / 1000).toFixed(1)}k 字符规范`,
          `${(meta.charCount / 1000).toFixed(1)}k chars`
        )}
        description={getSystemSummary(meta)}
        onBack={() => setActiveSystem(null)}
        prevItem={prev ? { label: prev.name, onClick: () => openSystemDetail(prev) } : null}
        nextItem={next ? { label: next.name, onClick: () => openSystemDetail(next) } : null}
        preview={
          <div className="w-full max-w-3xl space-y-6">
            <div className="overflow-hidden rounded-xl border border-border/70 shadow-xs">
              <div className="flex h-36 w-full">
                {meta.colors.map((hex, i) => (
                  <button
                    key={`${meta.id}-${hex}-${i}`}
                    type="button"
                    onClick={() => copyRaw(`sys-hex-${i}`, hex)}
                    title={isEn ? `Copy ${hex}` : `点击复制 ${hex}`}
                    className="group relative flex flex-1 items-end justify-center pb-3 transition-all duration-200 hover:flex-[1.5] cursor-pointer"
                    style={{ backgroundColor: hex }}
                  >
                    <span className="rounded bg-black/45 px-2 py-0.5 font-mono text-[11px] font-medium text-white backdrop-blur-xs">
                      {copiedId === `sys-hex-${i}` ? t('已复制', 'Copied') : hex}
                    </span>
                  </button>
                ))}
              </div>
              <div className="bg-card/90 flex items-center justify-between px-5 py-3 text-xs">
                <span className="text-sm font-semibold">
                  {isEn ? `${meta.name} Design System` : `${meta.name} 设计规范`}
                </span>
                <span className="text-muted-foreground font-mono text-[11px]">
                  {meta.colors.join(' · ')}
                </span>
              </div>
            </div>
          </div>
        }
        promptFull={isEn ? fullPromptEn : fullPromptZh}
        promptQuick={quickPrompt}
        promptEn={fullPromptEn}
        loadingCode={designMd === null}
        codeSnippets={
          designMd
            ? [
                {
                  id: 'design-md',
                  label: t('完整规范文档', 'DESIGN.md Spec'),
                  filename: `${meta.id}-DESIGN.md`,
                  code: designMd,
                  language: 'markdown',
                },
              ]
            : []
        }
      />
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-5 py-6 sm:px-8">
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border/60">
          <HubModeTabs
            value={viewMode}
            onChange={(m) => {
              setViewMode(m);
              if (m === 'systems') setSysLimit(24);
            }}
            items={[
              { id: 'blocks', label: t('界面区块', 'UI Blocks'), count: blocksManifest.total },
              { id: 'patterns', label: t('交互流程', 'UX Flows'), count: CORE_FLOW_PATTERNS.length },
              { id: 'systems', label: t('品牌规范', 'Design Systems'), count: dsData.total },
            ]}
          />
        </div>

        {viewMode === 'blocks' && (
          <HubFilterPills
            value={blockCatId}
            onChange={setBlockCatId}
            items={blocksManifest.categories.map((cat) => {
              const mapped = UI_BLOCK_CAT_LABELS[cat.id];
              return {
                id: cat.id,
                label: mapped ? (isEn ? mapped.en : mapped.zh) : cat.name,
                count: cat.count,
              };
            })}
          />
        )}

        {viewMode === 'patterns' && (
          <HubFilterPills<(typeof CORE_PLATFORMS)[number]>
            value={corePlatform}
            onChange={setCorePlatform}
            items={CORE_PLATFORMS.map((pf) => {
              const mapped = FLOW_PLATFORM_LABELS[pf];
              return {
                id: pf,
                label: mapped ? (isEn ? mapped.en : mapped.zh) : pf,
                count:
                  pf === '全部端'
                    ? CORE_FLOW_PATTERNS.length
                    : CORE_FLOW_PATTERNS.filter((p) => p.platform === pf).length,
              };
            })}
          />
        )}
      </div>

      {/* Mode 1: UI Blocks */}
      {viewMode === 'blocks' &&
        (blocksLoading ? (
          <div className="text-muted-foreground flex h-56 items-center justify-center text-xs">
            {t('正在加载界面区块...', 'Loading UI blocks...')}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
              {filteredBlocks.slice(0, blockLimit).map((b) => {
                const pKey = `bp-${b.id}`;
                const isCopied = copiedId === pKey;
                return (
                  <div
                    key={b.id}
                    className="bg-card hover:border-foreground/30 flex flex-col overflow-hidden rounded-xl border border-border/70 transition-colors"
                  >
                    {b.kind === 'tailwind' ? (
                      <div
                        onClick={() => setActiveBlock(b)}
                        className="relative h-[220px] w-full cursor-pointer overflow-hidden bg-white text-zinc-900"
                      >
                        <div
                          className="preview-compact-height pointer-events-none origin-top-left p-5"
                          style={{ width: '760px', transform: 'scale(0.54)' }}
                          dangerouslySetInnerHTML={{ __html: b.html }}
                        />
                      </div>
                    ) : (
                      <div className="preview-dots h-[220px] w-full overflow-hidden bg-zinc-950/90">
                        <ShadowPreview html={b.html} css={b.css} scale={0.76} />
                      </div>
                    )}

                    <div
                      onClick={() => setActiveBlock(b)}
                      className="hover:bg-accent/35 flex h-12 cursor-pointer items-center justify-between gap-2 border-t border-border/60 px-3.5 transition-colors"
                    >
                      <div className="min-w-0 flex-1">
                        <span className="block truncate text-[13px] font-medium tracking-tight">
                          {getBlockTitle(b)}
                        </span>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) =>
                            copyPrompt(pKey, isEn ? makeBlockPromptEn(b) : makeBlockPromptZh(b), e)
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
                            setActiveBlock(b);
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

            {filteredBlocks.length > blockLimit && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setBlockLimit((n) => n + 18)}
                  className="border-border hover:bg-accent rounded-full border px-5 py-2 text-xs font-medium cursor-pointer"
                >
                  {t(
                    `加载更多界面区块（剩余 ${filteredBlocks.length - blockLimit} 套）`,
                    `Load more (${filteredBlocks.length - blockLimit} remaining)`
                  )}
                </button>
              </div>
            )}
          </>
        ))}

      {/* Mode 2: Interactive Core UX Flows */}
      {viewMode === 'patterns' && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredCore.map((p) => {
            const isCopied = copiedId === p.id;
            return (
              <div
                key={p.id}
                className="bg-card hover:border-foreground/25 flex flex-col overflow-hidden rounded-xl border border-border/70 transition-colors"
              >
                <div className="preview-dots relative flex h-[220px] items-center justify-center overflow-hidden p-4">
                  <span className="bg-background/90 text-muted-foreground absolute top-2.5 right-2.5 rounded-full border border-border/70 px-2 py-0.5 text-[10px]">
                    {formatPlatform(p.platform, locale)}
                  </span>
                  {p.renderPreview()}
                </div>
                <div
                  onClick={() => setActiveFlow(p)}
                  className="hover:bg-accent/35 flex h-12 cursor-pointer items-center justify-between gap-2 border-t border-border/60 px-3.5 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium tracking-tight">
                      {isEn ? p.title : formatZhTitle(p.zhTitle)}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) =>
                        copyPrompt(p.id, isEn ? makeFlowPromptEn(p) : p.prompt, e)
                      }
                      title={t('复制完整工程提示词', 'Copy AI prompt')}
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
                        setActiveFlow(p);
                      }}
                      title={t('查看提示词详情与源码', 'Inspect prompt & details')}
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
      )}

      {/* Mode 3: Brand Design Systems */}
      {viewMode === 'systems' && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredSystems.slice(0, sysLimit).map((sys) => {
              const key = `ds-${sys.id}`;
              const isCopied = copiedId === key;
              return (
                <div
                  key={sys.id}
                  onClick={() => openSystemDetail(sys)}
                  className="bg-card hover:border-foreground/30 flex cursor-pointer flex-col justify-between overflow-hidden rounded-xl border border-border/70 transition-colors"
                >
                  <div className="flex h-14 w-full border-b border-border/50">
                    {sys.colors.map((hex, i) => (
                      <div
                        key={`${sys.id}-${hex}-${i}`}
                        className="flex-1"
                        style={{ backgroundColor: hex }}
                        title={hex}
                      />
                    ))}
                  </div>

                  <div className="flex-1 space-y-1.5 p-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold">{sys.name}</span>
                      <span className="text-muted-foreground shrink-0 text-[10px]">
                        {t('设计规范', 'DESIGN.md')}
                      </span>
                    </div>
                    <p className="text-muted-foreground line-clamp-2 text-xs leading-relaxed">
                      {getSystemSummary(sys)}
                    </p>
                  </div>

                  <div className="hover:bg-accent/35 flex h-12 items-center justify-between gap-2 border-t border-border/60 px-3.5 transition-colors">
                    <span className="text-muted-foreground font-mono text-[11px]">
                      {t(
                        `${(sys.charCount / 1000).toFixed(1)}k 字符规范`,
                        `${(sys.charCount / 1000).toFixed(1)}k chars`
                      )}
                    </span>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => copySystemPrompt(sys, e)}
                        title={t('复制完整品牌设计系统提示词', 'Copy full design system prompt')}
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
                          openSystemDetail(sys);
                        }}
                        title={t('查看提示词详情与源码', 'Inspect prompt & spec')}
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

          {filteredSystems.length > sysLimit && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setSysLimit((n) => n + 24)}
                className="border-border hover:bg-accent rounded-full border px-5 py-2 text-xs font-medium cursor-pointer"
              >
                {t(
                  `加载更多品牌规范（剩余 ${filteredSystems.length - sysLimit} 套）`,
                  `Load more (${filteredSystems.length - sysLimit} remaining)`
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
