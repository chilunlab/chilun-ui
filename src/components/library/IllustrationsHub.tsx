import React, { useEffect, useMemo, useState } from 'react';
import { Check, Code2, Download, Sparkles } from 'lucide-react';
import manifestRaw from '@/data/illustrations-manifest.json';
import {
  loadAllTexturePatterns,
  loadIllustrationPack,
  type IllustrationItem,
  type TexturePatternItem,
} from '@/data/illustration-loaders';
import { ShadowPreview } from '@/components/library/ShadowPreview';
import { UnifiedDetailView } from '@/components/library/UnifiedDetailView';
import { HubFilterPills, HubModeTabs } from '@/components/library/HubNavBars';
import {
  COLOR_SWATCH_LABELS,
  ILLUSTRATION_PACK_LABELS,
  PATTERN_CAT_LABELS,
  formatEnTitle,
  formatZhTitle,
  useI18n,
} from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

interface PackMeta {
  id: string;
  name: string;
  count: number;
  license: string;
}

const manifest = manifestRaw as {
  totalIllustrations: number;
  totalPatterns: number;
  packs: PackMeta[];
};

const ACCENT_PRESETS = [
  { name: '原色', color: '' },
  { name: '科技蓝', color: '#3B82F6' },
  { name: '极光紫', color: '#8B5CF6' },
  { name: '翡翠绿', color: '#10B981' },
  { name: '琥珀橙', color: '#F59E0B' },
  { name: '珊瑚红', color: '#F43F5E' },
  { name: '极简黑', color: '#27272A' },
];

function tintSvg(svg: string, accent: string, pack?: string): string {
  if (!accent) return svg;
  if (pack?.startsWith('carbon')) {
    return svg.replace(/fill="currentColor"/gi, `fill="${accent}"`);
  }
  const softBg = `${accent}24`;
  const subtleTint = `${accent}4D`;
  return svg
    .replace(/#e7e4f2ff/gi, softBg)
    .replace(/#d0c5e2ff/gi, subtleTint)
    .replace(
      /#(6b4fbb|7759c2|6e49cb|8965e0|9d7ff2|a989f5|cbbbf2|e1d8f9|1f75cb|428fdc|63a6e9|aea5d6ff|6fdac9ff|6fdac9|ff9d73ff|fca326ff|fc6d26|1c64f2|3f83f8|1a56db|76a9fa|6c63ff|5850ec|6875f5)/gi,
      accent
    );
}

function buildPatternUrl(template: string, fgHex: string, opacity: number) {
  const cleanHex = fgHex.replace('#', '');
  const filled = template
    .replaceAll('__FILL__', cleanHex)
    .replaceAll('${fill}', cleanHex)
    .replaceAll('__OPACITY__', String(opacity))
    .replaceAll('"', "'");
  return `url("data:image/svg+xml,${filled}")`;
}

export default function IllustrationsHub({
  search,
  resetSignal = 0,
}: {
  search: string;
  resetSignal?: number;
}) {
  const { isEn, t } = useI18n();
  const { requireLoginForPrompt } = useAuth();
  const [subTab, setSubTab] = useState<'illustrations' | 'patterns'>('illustrations');
  const [activePack, setActivePack] = useState<string>(manifest.packs[0]?.id || 'pajamas');
  const [patCat, setPatCat] = useState('全部');
  const [accentColor, setAccentColor] = useState('');
  const [patFg, setPatFg] = useState('#818CF8');
  const [patBg, setPatBg] = useState('#09090B');
  const [patOpacity, setPatOpacity] = useState(0.36);

  const [packItems, setPackItems] = useState<IllustrationItem[]>([]);
  const [packLoading, setPackLoading] = useState(true);
  const [illLimit, setIllLimit] = useState(24);

  const [patterns, setPatterns] = useState<TexturePatternItem[]>([]);
  const [patLoading, setPatLoading] = useState(false);
  const [patLimit, setPatLimit] = useState(24);

  const [selectedIllustration, setSelectedIllustration] = useState<IllustrationItem | null>(null);
  const [selectedPattern, setSelectedPattern] = useState<TexturePatternItem | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setSelectedIllustration(null);
    setSelectedPattern(null);
  }, [resetSignal]);

  useEffect(() => {
    let cancelled = false;
    setPackLoading(true);
    setIllLimit(24);
    loadIllustrationPack(activePack).then((items) => {
      if (cancelled) return;
      setPackItems(items);
      setPackLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [activePack]);

  useEffect(() => {
    if (subTab !== 'patterns' || patterns.length > 0) return;
    let cancelled = false;
    setPatLoading(true);
    loadAllTexturePatterns().then((items) => {
      if (cancelled) return;
      setPatterns(items);
      setPatLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [subTab, patterns.length]);

  const patternCategories = ['全部', 'SVG 矢量平铺', '现代渐变与网格', '经典 CSS3 纹理', '极简建筑底纹'];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return packItems.filter((item) => {
      if (q) {
        const hay = `${item.zhTitle} ${item.title} ${item.id} ${item.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [packItems, search]);

  const filteredPatterns = useMemo(() => {
    const q = search.trim().toLowerCase();
    return patterns.filter((p) => {
      if (patCat !== '全部' && p.category !== patCat) return false;
      if (q && !`${p.zhTitle} ${p.title} ${p.id} ${p.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [patterns, patCat, search]);

  const copy = async (key: string, text: string, e?: React.MouseEvent) => {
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
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 1600);
  };

  const downloadSvg = (item: IllustrationItem) => {
    const svg = tintSvg(item.svg, accentColor, item.pack);
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chilun-${item.id}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getSwatchLabel = (name: string) => {
    const mapped = COLOR_SWATCH_LABELS[name];
    return mapped ? (isEn ? mapped.en : mapped.zh) : name;
  };

  const getPackLabel = (pk: PackMeta) => {
    const mapped = ILLUSTRATION_PACK_LABELS[pk.id];
    return mapped ? (isEn ? mapped.en : mapped.zh) : pk.name;
  };

  const getPatternCatLabel = (cat: string) => {
    const mapped = PATTERN_CAT_LABELS[cat];
    return mapped ? (isEn ? mapped.en : mapped.zh) : cat;
  };

  const getIllustrationTitle = (item: IllustrationItem) =>
    isEn ? formatEnTitle(item.title, item.zhTitle) : item.zhTitle || formatZhTitle(item.title);

  const getPatternTitle = (pat: TexturePatternItem) =>
    isEn ? formatEnTitle(pat.title, pat.zhTitle) : pat.zhTitle || formatZhTitle(pat.title);

  const makeIllustrationPromptZh = (item: IllustrationItem) =>
    `生成一个现代极简扁平矢量 SVG 插画组件，主题「${item.zhTitle}」：统一 1.5~2px 线条、简洁几何构图，主色 ${accentColor || '#6366F1'}，兼容深浅主题，输出带 viewBox 的内联 React SVG 及居中文案排版。`;

  const makeIllustrationPromptEn = (item: IllustrationItem) =>
    `Generate a minimalist flat vector React SVG illustration for "${formatEnTitle(item.title)}": uniform 1.5–2px strokes, clean geometry, primary accent ${accentColor || '#6366F1'}, light/dark compatible, with viewBox and centered empty-state caption layout.`;

  const makeIllustrationQuickPrompt = (item: IllustrationItem) =>
    isEn
      ? `Generate an inline minimalist SVG illustration for "${formatEnTitle(item.title)}" with accent ${accentColor || '#6366F1'}.`
      : `生成极简扁平矢量 React SVG 插画「${item.zhTitle}」，主色 ${accentColor || '#6366F1'}。`;

  const getPatternCodeAndPrompt = (pat: TexturePatternItem) => {
    const labelZh = pat.zhTitle || pat.title;
    const labelEn = formatEnTitle(pat.title, pat.zhTitle);
    if (pat.kind === 'hero-svg' && pat.template) {
      const bgImg = buildPatternUrl(pat.template, patFg, patOpacity);
      const cssSnippet = `.bg-pattern {\n  background-color: ${patBg};\n  background-image: ${bgImg};\n}`;
      const promptZh = `为页面添加无缝平铺的「${labelZh}」纯 CSS 几何底纹（前景色 ${patFg}，透明度 ${patOpacity}，底色 ${patBg}，零外部图片）：\n\`\`\`css\n${cssSnippet}\n\`\`\``;
      const promptEn = `Add the seamless repeating "${labelEn}" SVG background pattern in pure CSS (fg ${patFg}, opacity ${patOpacity}, bg ${patBg}, zero external images):\n\`\`\`css\n${cssSnippet}\n\`\`\``;
      return {
        cssSnippet,
        prompt: isEn ? promptEn : promptZh,
        promptEn,
        quickPrompt: isEn
          ? `Apply seamless SVG data-URI pattern "${labelEn}" (${patFg} on ${patBg}) in pure CSS.`
          : `用纯 CSS 构建无缝「${labelZh}」背景底纹（前景 ${patFg} / 底色 ${patBg}）。`,
        lang: 'css' as const,
        filename: `${pat.id}.css`,
      };
    }
    if (pat.kind === 'shadow-pattern') {
      const cssSnippet = `${pat.html || ''}\n\n<style>\n${pat.css || ''}\n</style>`;
      const promptZh = `将以下「${labelZh}」纯 CSS 几何底纹封装为绝对定位背景层组件（可选叠加径向渐隐遮罩）：\n\`\`\`css\n${(pat.css || '').trim()}\n\`\`\``;
      const promptEn = `Wrap this seamless "${labelEn}" CSS background pattern as an absolute-positioned React background layer with optional radial fade mask:\n\`\`\`css\n${(pat.css || '').trim()}\n\`\`\``;
      return {
        cssSnippet,
        prompt: isEn ? promptEn : promptZh,
        promptEn,
        quickPrompt: isEn
          ? `Build the "${labelEn}" seamless CSS background layer with optional radial mask.`
          : `封装「${labelZh}」无缝 CSS 几何背景层，支持径向渐隐遮罩。`,
        lang: 'html' as const,
        filename: `${pat.id}.html`,
      };
    }
    const cssSnippet = `.bg-pattern {\n  ${(pat.css || '').trim()}\n}`;
    const promptZh = `使用纯 CSS 渐变构建无缝平铺的「${labelZh}」几何背景纹理：\n\`\`\`css\n${cssSnippet}\n\`\`\``;
    const promptEn = `Build the seamless repeating "${labelEn}" CSS gradient background texture:\n\`\`\`css\n${cssSnippet}\n\`\`\``;
    return {
      cssSnippet,
      prompt: isEn ? promptEn : promptZh,
      promptEn,
      quickPrompt: isEn
        ? `Implement the "${labelEn}" seamless CSS gradient background pattern.`
        : `用纯 CSS 渐变实现「${labelZh}」无缝几何底纹。`,
      lang: 'css' as const,
      filename: `${pat.id}.css`,
    };
  };

  // Full-Page Unified Detail View 1: Vector SVG Illustration
  if (selectedIllustration) {
    const item = selectedIllustration;
    const tinted = tintSvg(item.svg, accentColor, item.pack);
    const idx = filtered.findIndex((x) => x.id === item.id);
    const prev = idx > 0 ? filtered[idx - 1] : null;
    const next = idx >= 0 && idx < filtered.length - 1 ? filtered[idx + 1] : null;
    const packObj = manifest.packs.find((p) => p.id === item.pack);

    return (
      <UnifiedDetailView
        itemKey={`ill-${item.id}`}
        backLabel={t('插画纹理', 'Graphics')}
        title={getIllustrationTitle(item)}
        badge={packObj ? getPackLabel(packObj) : undefined}
        onBack={() => setSelectedIllustration(null)}
        prevItem={
          prev
            ? { label: getIllustrationTitle(prev), onClick: () => setSelectedIllustration(prev) }
            : null
        }
        nextItem={
          next
            ? { label: getIllustrationTitle(next), onClick: () => setSelectedIllustration(next) }
            : null
        }
        headerActions={
          <button
            type="button"
            onClick={() => downloadSvg(item)}
            className="text-muted-foreground hover:text-foreground hover:bg-accent inline-flex h-8 items-center gap-1.5 rounded-full border border-border/70 px-3 text-xs font-medium transition-colors cursor-pointer"
          >
            <Download className="size-3.5" />
            {t('下载矢量图', 'Download SVG')}
          </button>
        }
        stageControls={
          <div className="bg-muted/40 flex flex-wrap items-center gap-1.5 rounded-full border border-border/60 px-3 py-1.5 text-xs">
            <span className="text-muted-foreground text-[11px]">{t('一键换色:', 'Tint:')}</span>
            {ACCENT_PRESETS.map((p) => (
              <button
                key={p.name}
                type="button"
                title={getSwatchLabel(p.name)}
                onClick={() => setAccentColor(p.color)}
                className={cn(
                  'size-5 rounded-full border transition-transform hover:scale-110 cursor-pointer',
                  accentColor === p.color
                    ? 'ring-2 ring-foreground ring-offset-1 ring-offset-background'
                    : 'border-border'
                )}
                style={{
                  background: p.color || 'conic-gradient(#6366F1, #EC4899, #10B981, #6366F1)',
                }}
              />
            ))}
            <input
              type="color"
              value={accentColor || '#6366F1'}
              onChange={(e) => setAccentColor(e.target.value)}
              title={t('自定义主色', 'Custom color')}
              className="size-5 cursor-pointer rounded-full border-0 bg-transparent p-0"
            />
          </div>
        }
        preview={
          <div
            className={cn(
              'flex h-[280px] w-full max-w-md items-center justify-center [&>svg]:max-h-full [&>svg]:max-w-full',
              item.pack.startsWith('carbon') && '[&>svg]:h-48 [&>svg]:w-48'
            )}
            dangerouslySetInnerHTML={{ __html: tinted }}
          />
        }
        promptFull={isEn ? makeIllustrationPromptEn(item) : makeIllustrationPromptZh(item)}
        promptQuick={makeIllustrationQuickPrompt(item)}
        promptEn={makeIllustrationPromptEn(item)}
        codeSnippets={[
          {
            id: 'svg',
            label: t('矢量源码', 'SVG Source'),
            filename: `chilun-${item.id}.svg`,
            code: tinted,
            language: 'html',
          },
        ]}
      />
    );
  }

  // Full-Page Unified Detail View 2: Seamless Geometric Texture
  if (selectedPattern) {
    const pat = selectedPattern;
    const idx = filteredPatterns.findIndex((x) => x.id === pat.id);
    const prev = idx > 0 ? filteredPatterns[idx - 1] : null;
    const next = idx >= 0 && idx < filteredPatterns.length - 1 ? filteredPatterns[idx + 1] : null;
    const info = getPatternCodeAndPrompt(pat);

    return (
      <UnifiedDetailView
        itemKey={`pat-${pat.id}`}
        backLabel={t('插画纹理', 'Graphics')}
        title={getPatternTitle(pat)}
        badge={getPatternCatLabel(pat.category)}
        onBack={() => setSelectedPattern(null)}
        prevItem={
          prev ? { label: getPatternTitle(prev), onClick: () => setSelectedPattern(prev) } : null
        }
        nextItem={
          next ? { label: getPatternTitle(next), onClick: () => setSelectedPattern(next) } : null
        }
        allowStageThemeToggle={false}
        stageClassName="p-0"
        stageControls={
          pat.kind === 'hero-svg' ? (
            <div className="bg-muted/40 flex flex-wrap items-center gap-4 rounded-xl border border-border/60 px-4 py-2 text-xs">
              <label className="flex items-center gap-2">
                <span className="text-muted-foreground">{t('纹理色', 'Pattern')}</span>
                <input
                  type="color"
                  value={patFg}
                  onChange={(e) => setPatFg(e.target.value)}
                  className="size-5 cursor-pointer rounded border border-border bg-transparent"
                />
                <span className="font-mono text-[11px]">{patFg.toUpperCase()}</span>
              </label>
              <label className="flex items-center gap-2">
                <span className="text-muted-foreground">{t('背景色', 'Bg')}</span>
                <input
                  type="color"
                  value={patBg}
                  onChange={(e) => setPatBg(e.target.value)}
                  className="size-5 cursor-pointer rounded border border-border bg-transparent"
                />
                <span className="font-mono text-[11px]">{patBg.toUpperCase()}</span>
              </label>
              <label className="flex items-center gap-2">
                <span className="text-muted-foreground">
                  {t('透明度', 'Opacity')} {Math.round(patOpacity * 100)}%
                </span>
                <input
                  type="range"
                  min={0.08}
                  max={0.85}
                  step={0.04}
                  value={patOpacity}
                  onChange={(e) => setPatOpacity(Number(e.target.value))}
                  className="w-20 accent-foreground cursor-pointer"
                />
              </label>
            </div>
          ) : undefined
        }
        preview={
          pat.kind === 'hero-svg' && pat.template ? (
            <div
              className="h-[360px] w-full"
              style={{
                backgroundColor: patBg,
                backgroundImage: buildPatternUrl(pat.template, patFg, patOpacity),
              }}
            />
          ) : pat.kind === 'shadow-pattern' ? (
            <div className="h-[360px] w-full overflow-hidden">
              <ShadowPreview html={pat.html || ''} css={pat.css || ''} fillMode />
            </div>
          ) : (
            <div className="h-[360px] w-full overflow-hidden">
              <ShadowPreview
                html='<div class="cl-c3"></div>'
                css={`.cl-c3 { width: 100%; height: 100%; ${pat.css || ''} }`}
                fillMode
              />
            </div>
          )
        }
        promptFull={info.prompt}
        promptQuick={info.quickPrompt}
        promptEn={info.promptEn}
        codeSnippets={[
          {
            id: 'pat-code',
            label: info.lang === 'html' ? t('完整代码', 'HTML + CSS') : t('底纹样式', 'CSS Pattern'),
            filename: info.filename,
            code: info.cssSnippet,
            language: info.lang,
          },
        ]}
      />
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-5 py-6 sm:px-8">
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border/60">
          <HubModeTabs<'illustrations' | 'patterns'>
            value={subTab}
            onChange={setSubTab}
            items={[
              {
                id: 'illustrations',
                label: t('矢量插画', 'Illustrations'),
                count: manifest.totalIllustrations,
              },
              {
                id: 'patterns',
                label: t('几何底纹', 'Patterns'),
                count: patterns.length || manifest.totalPatterns,
              },
            ]}
          />

          {subTab === 'illustrations' ? (
            <div className="bg-muted/40 mb-2 flex flex-wrap items-center gap-1.5 rounded-full border border-border/60 px-3 py-1.5 text-xs">
              <span className="text-muted-foreground text-[11px]">{t('一键换色:', 'Tint:')}</span>
              {ACCENT_PRESETS.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  title={getSwatchLabel(p.name)}
                  onClick={() => setAccentColor(p.color)}
                  className={cn(
                    'size-5 rounded-full border transition-transform hover:scale-110 cursor-pointer',
                    accentColor === p.color
                      ? 'ring-2 ring-foreground ring-offset-1 ring-offset-background'
                      : 'border-border'
                  )}
                  style={{
                    background: p.color || 'conic-gradient(#6366F1, #EC4899, #10B981, #6366F1)',
                  }}
                />
              ))}
              <input
                type="color"
                value={accentColor || '#6366F1'}
                onChange={(e) => setAccentColor(e.target.value)}
                title={t('自定义主色', 'Custom color')}
                className="size-5 cursor-pointer rounded-full border-0 bg-transparent p-0"
              />
            </div>
          ) : (
            (patCat === '全部' || patCat === 'SVG 矢量平铺') && (
              <div className="bg-muted/40 mb-2 flex flex-wrap items-center gap-4 rounded-xl border border-border/60 px-4 py-1.5 text-xs">
                <label className="flex items-center gap-2">
                  <span className="text-muted-foreground">{t('纹理色', 'Pattern')}</span>
                  <input
                    type="color"
                    value={patFg}
                    onChange={(e) => setPatFg(e.target.value)}
                    className="size-5 cursor-pointer rounded border border-border bg-transparent"
                  />
                  <span className="font-mono text-[11px]">{patFg.toUpperCase()}</span>
                </label>
                <label className="flex items-center gap-2">
                  <span className="text-muted-foreground">{t('背景色', 'Bg')}</span>
                  <input
                    type="color"
                    value={patBg}
                    onChange={(e) => setPatBg(e.target.value)}
                    className="size-5 cursor-pointer rounded border border-border bg-transparent"
                  />
                  <span className="font-mono text-[11px]">{patBg.toUpperCase()}</span>
                </label>
                <label className="flex items-center gap-2">
                  <span className="text-muted-foreground">
                    {t('透明度', 'Opacity')} {Math.round(patOpacity * 100)}%
                  </span>
                  <input
                    type="range"
                    min={0.08}
                    max={0.85}
                    step={0.04}
                    value={patOpacity}
                    onChange={(e) => setPatOpacity(Number(e.target.value))}
                    className="w-20 accent-foreground cursor-pointer"
                  />
                </label>
              </div>
            )
          )}
        </div>

        {subTab === 'illustrations' ? (
          <HubFilterPills
            value={activePack}
            onChange={(packId) => {
              setActivePack(packId);
              setIllLimit(24);
            }}
            items={manifest.packs.map((pk) => ({
              id: pk.id,
              label: getPackLabel(pk),
              count: pk.count,
            }))}
          />
        ) : (
          <HubFilterPills
            value={patCat}
            onChange={(cat) => {
              setPatCat(cat);
              setPatLimit(24);
            }}
            items={patternCategories.map((cat) => ({ id: cat, label: getPatternCatLabel(cat) }))}
          />
        )}
      </div>

      {/* SubTab 1: Vector SVG Illustrations */}
      {subTab === 'illustrations' ? (
        packLoading ? (
          <div className="text-muted-foreground flex h-56 items-center justify-center text-xs">
            {t('正在加载矢量插画...', 'Loading illustrations...')}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {filtered.slice(0, illLimit).map((item) => {
                const tinted = tintSvg(item.svg, accentColor, item.pack);
                const k = `ill-${item.id}`;
                const isCopied = copiedKey === k;
                return (
                  <div
                    key={item.id}
                    className="bg-card hover:border-foreground/25 group flex flex-col overflow-hidden rounded-xl border border-border/70 transition-colors"
                  >
                    <div
                      onClick={() => setSelectedIllustration(item)}
                      className={cn(
                        'flex h-44 cursor-pointer items-center justify-center p-6 transition-colors',
                        item.pack.startsWith('carbon')
                          ? 'bg-zinc-50 text-zinc-900 dark:bg-zinc-900/80 dark:text-zinc-100'
                          : 'bg-zinc-50 dark:bg-zinc-900/70'
                      )}
                    >
                      <div
                        className={cn(
                          'flex size-full items-center justify-center [&>svg]:max-h-full [&>svg]:max-w-full [&>svg]:transition-transform group-hover:[&>svg]:scale-105',
                          item.pack.startsWith('carbon') && '[&>svg]:h-24 [&>svg]:w-24'
                        )}
                        dangerouslySetInnerHTML={{ __html: tinted }}
                      />
                    </div>

                    <div
                      onClick={() => setSelectedIllustration(item)}
                      className="hover:bg-accent/35 flex h-12 cursor-pointer items-center justify-between gap-2 border-t border-border/60 px-3.5 transition-colors"
                    >
                      <span className="truncate text-[13px] font-medium tracking-tight">
                        {getIllustrationTitle(item)}
                      </span>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) =>
                            copy(
                              k,
                              isEn
                                ? makeIllustrationPromptEn(item)
                                : makeIllustrationPromptZh(item),
                              e
                            )
                          }
                          title={t('复制插画提示词', 'Copy illustration prompt')}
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
                            setSelectedIllustration(item);
                          }}
                          title={t('查看提示词详情与源码', 'Inspect prompt & SVG')}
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

            {filtered.length > illLimit && (
              <div className="flex justify-center pt-2">
                <button
                  type="button"
                  onClick={() => setIllLimit((n) => n + 24)}
                  className="border-border hover:bg-accent rounded-full border px-5 py-2 text-xs font-medium cursor-pointer"
                >
                  {t(
                    `加载更多插画（剩余 ${filtered.length - illLimit} 幅）`,
                    `Load more (${filtered.length - illLimit} remaining)`
                  )}
                </button>
              </div>
            )}
          </>
        )
      ) : patLoading ? (
        <div className="text-muted-foreground flex h-56 items-center justify-center text-xs">
          {t('正在加载几何底纹...', 'Loading patterns...')}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filteredPatterns.slice(0, patLimit).map((pat) => {
              const k = `pat-${pat.id}`;
              const isCopied = copiedKey === k;
              const info = getPatternCodeAndPrompt(pat);

              return (
                <div
                  key={pat.id}
                  className="bg-card hover:border-foreground/25 overflow-hidden rounded-xl border border-border/70 transition-colors"
                >
                  <div
                    onClick={() => setSelectedPattern(pat)}
                    className="h-36 w-full cursor-pointer overflow-hidden"
                  >
                    {pat.kind === 'hero-svg' && pat.template ? (
                      <div
                        className="h-full w-full"
                        style={{
                          backgroundColor: patBg,
                          backgroundImage: buildPatternUrl(pat.template, patFg, patOpacity),
                        }}
                      />
                    ) : pat.kind === 'shadow-pattern' ? (
                      <ShadowPreview html={pat.html || ''} css={pat.css || ''} fillMode />
                    ) : (
                      <ShadowPreview
                        html='<div class="cl-c3"></div>'
                        css={`.cl-c3 { width: 100%; height: 100%; ${pat.css || ''} }`}
                        fillMode
                      />
                    )}
                  </div>

                  <div
                    onClick={() => setSelectedPattern(pat)}
                    className="hover:bg-accent/35 flex h-12 cursor-pointer items-center justify-between gap-2 border-t border-border/60 px-3.5 transition-colors"
                  >
                    <span className="truncate text-[13px] font-medium tracking-tight">
                      {getPatternTitle(pat)}
                    </span>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => copy(k, info.prompt, e)}
                        title={t('复制几何底纹提示词', 'Copy pattern prompt')}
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
                          setSelectedPattern(pat);
                        }}
                        title={t('查看提示词详情与源码', 'Inspect prompt & CSS')}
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

          {filteredPatterns.length > patLimit && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setPatLimit((n) => n + 24)}
                className="border-border hover:bg-accent rounded-full border px-5 py-2 text-xs font-medium cursor-pointer"
              >
                {t(
                  `加载更多底纹（剩余 ${filteredPatterns.length - patLimit} 款）`,
                  `Load more (${filteredPatterns.length - patLimit} remaining)`
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
