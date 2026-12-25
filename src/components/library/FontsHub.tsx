import React, { useEffect, useMemo, useState } from 'react';
import { Check, Code2, ExternalLink, Sparkles } from 'lucide-react';
import fontsRaw from '@/data/fonts.json';
import { UnifiedDetailView } from '@/components/library/UnifiedDetailView';
import { HubFilterPills, HubModeTabs } from '@/components/library/HubNavBars';
import {
  FONT_CATEGORY_LABELS,
  FONT_PAIRING_EN,
  FONT_PAIRING_ZH,
  useI18n,
} from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

interface ChineseFont {
  id: string;
  family: string;
  zhName: string;
  enName?: string;
  category: string;
  license: string;
  weights: number[];
  googleFamily: string;
  downloadUrl?: string;
  desc: string;
  sample: string;
}

interface FontPairing {
  id: string;
  name: string;
  heading: string;
  body: string;
  mono: string;
  style: string;
  desc: string;
  sampleTitle: string;
  sampleBody: string;
  sampleTitleZh?: string;
  sampleTitleEn?: string;
  sampleBodyZh?: string;
  sampleBodyEn?: string;
}

interface GlobalFont {
  id: string;
  family: string;
  category: string;
  weights: number[];
  variable: boolean;
  subsets?: string[];
  license: string;
}

const fontData = fontsRaw as {
  totalOpenSourceCatalog: number;
  chineseFonts: ChineseFont[];
  pairings: FontPairing[];
  globalFonts: GlobalFont[];
};

const loadedFontFamilies = new Set<string>(['Inter', 'JetBrains Mono']);

function ensureGoogleFontLoaded(family: string) {
  if (!family || loadedFontFamilies.has(family) || typeof document === 'undefined') return;
  loadedFontFamilies.add(family);
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family).replace(/%20/g, '+')}:wght@400;500;600;700&display=swap`;
  document.head.appendChild(link);
}

type FontSubTab = 'pairings' | 'chinese' | 'global';

type SelectedFont =
  | { kind: 'pairing'; item: FontPairing }
  | { kind: 'chinese'; item: ChineseFont }
  | { kind: 'global'; item: GlobalFont };

const DEFAULT_PREVIEW_ZH = '齿轮科技 · 设计驱动产品体验 2026';
const DEFAULT_PREVIEW_EN = 'Chilun UI · Design-driven craft 2026';

export default function FontsHub({
  search,
  resetSignal = 0,
}: {
  search: string;
  resetSignal?: number;
}) {
  const { locale, isEn, t } = useI18n();
  const { requireLoginForPrompt } = useAuth();
  const [subTab, setSubTab] = useState<FontSubTab>('pairings');
  const [catFilter, setCatFilter] = useState<string>('all');
  const [customPreviewText, setCustomPreviewText] = useState<string | null>(null);
  const [fontSize, setFontSize] = useState<number>(26);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [visibleLimit, setVisibleLimit] = useState<number>(36);
  const [selected, setSelected] = useState<SelectedFont | null>(null);

  const previewText = customPreviewText ?? (isEn ? DEFAULT_PREVIEW_EN : DEFAULT_PREVIEW_ZH);

  useEffect(() => {
    setSelected(null);
  }, [resetSignal]);

  useEffect(() => {
    if (subTab === 'pairings') {
      for (const p of fontData.pairings) {
        ensureGoogleFontLoaded(p.heading);
        ensureGoogleFontLoaded(p.body);
        ensureGoogleFontLoaded(p.mono);
      }
    } else if (subTab === 'chinese') {
      for (const f of fontData.chineseFonts) {
        if (f.googleFamily) ensureGoogleFontLoaded(f.family);
      }
    }
  }, [subTab]);

  const filteredGlobal = useMemo(() => {
    const q = search.trim().toLowerCase();
    return fontData.globalFonts.filter((f) => {
      if (catFilter !== 'all' && f.category !== catFilter) return false;
      if (q && !`${f.family} ${f.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [catFilter, search]);

  useEffect(() => {
    if (subTab !== 'global') return;
    filteredGlobal.slice(0, visibleLimit).forEach((f) => ensureGoogleFontLoaded(f.family));
  }, [subTab, filteredGlobal, visibleLimit]);

  const filteredChinese = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return fontData.chineseFonts;
    return fontData.chineseFonts.filter((f) =>
      `${f.zhName} ${f.family} ${f.desc}`.toLowerCase().includes(q)
    );
  }, [search]);

  const filteredPairings = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return fontData.pairings;
    return fontData.pairings.filter((p) =>
      `${p.name} ${p.heading} ${p.body} ${p.mono} ${p.style} ${p.desc}`.toLowerCase().includes(q)
    );
  }, [search]);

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

  const getPairingMeta = (p: FontPairing) => {
    if (isEn) return FONT_PAIRING_EN[p.id] || { name: p.name, style: p.style };
    return FONT_PAIRING_ZH[p.id] || { name: p.name, style: p.style };
  };

  const getFontCategoryLabel = (cat: string) => {
    const mapped = FONT_CATEGORY_LABELS[cat];
    return mapped ? (isEn ? mapped.en : mapped.zh) : cat;
  };

  const makePairingPromptZh = (p: FontPairing) => {
    const meta = getPairingMeta(p);
    return `配置「${meta.name}」字体排版系统（Tailwind v4 @theme）：
- 标题（--font-heading）："${p.heading}"，tracking-tight
- 正文（--font-sans）："${p.body}"，行高 1.65
- 等宽（--font-mono）："${p.mono}"，开启 tabular-nums
输出 Google Fonts 引入代码与 @theme 字体变量配置。`;
  };

  const makePairingPromptEn = (p: FontPairing) => {
    const meta = FONT_PAIRING_EN[p.id] || { name: p.name, style: p.style };
    return `Configure the "${meta.name}" typography system in Tailwind CSS v4 (@theme):
- Heading (--font-heading): "${p.heading}", tracking-tight
- Body (--font-sans): "${p.body}", line-height 1.65
- Mono (--font-mono): "${p.mono}", tabular-nums
Output Google Fonts imports and @theme font tokens.`;
  };

  const makeChinesePromptZh = (f: ChineseFont) =>
    `将项目中文字体设为「${f.zhName}（${f.family}）」，搭配英文 Inter 与等宽 JetBrains Mono，输出字体引入与 Tailwind v4 @theme --font-sans 配置。`;

  const makeChinesePromptEn = (f: ChineseFont) =>
    `Configure "${f.enName || f.family}" (font-family: "${f.family}") as the primary CJK font paired with Inter and JetBrains Mono, outputting CSS imports and Tailwind v4 @theme --font-sans tokens.`;

  const makeGlobalPromptZh = (f: GlobalFont, importCss: string) =>
    `在项目中使用「${f.family}」（${getFontCategoryLabel(f.category)}）：\n${importCss}\n配置对应 Tailwind v4 @theme 字体变量与标题/正文字重层级。`;

  const makeGlobalPromptEn = (f: GlobalFont, importCss: string) =>
    `Use "${f.family}" (${f.category}) in Tailwind CSS v4:\n${importCss}\nDefine @theme font tokens with clear heading and body weight hierarchy.`;

  const getChineseFontLabel = (f: ChineseFont) => (isEn ? f.enName || f.family : f.zhName);
  const getPairingSampleTitle = (p: FontPairing) =>
    isEn ? p.sampleTitleEn || p.sampleTitle : p.sampleTitleZh || p.sampleTitle;
  const getPairingSampleBody = (p: FontPairing) =>
    isEn ? p.sampleBodyEn || p.sampleBody : p.sampleBodyZh || p.sampleBody;

  // Full-Page Unified Detail View
  if (selected) {
    if (selected.kind === 'pairing') {
      const p = selected.item;
      ensureGoogleFontLoaded(p.heading);
      ensureGoogleFontLoaded(p.body);
      ensureGoogleFontLoaded(p.mono);
      const meta = getPairingMeta(p);

      const idx = filteredPairings.findIndex((x) => x.id === p.id);
      const prev = idx > 0 ? filteredPairings[idx - 1] : null;
      const next = idx >= 0 && idx < filteredPairings.length - 1 ? filteredPairings[idx + 1] : null;

      const uniqueFamilies = Array.from(new Set([p.heading, p.body, p.mono]));
      const imports = uniqueFamilies
        .map(
          (fam) =>
            `@import url('https://fonts.googleapis.com/css2?family=${encodeURIComponent(fam).replace(/%20/g, '+')}:wght@400;500;600;700&display=swap');`
        )
        .join('\n');
      const cssCode = `${imports}\n\n@theme inline {\n  --font-heading: "${p.heading}", sans-serif;\n  --font-sans: "${p.body}", sans-serif;\n  --font-mono: "${p.mono}", monospace;\n}`;

      return (
        <UnifiedDetailView
          itemKey={`pair-${p.id}`}
          backLabel={t('字体排版', 'Typography')}
          title={meta.name}
          subtitle={`${p.heading} + ${p.body}`}
          badge={meta.style}
          onBack={() => setSelected(null)}
          prevItem={
            prev
              ? {
                  label: getPairingMeta(prev).name,
                  onClick: () => setSelected({ kind: 'pairing', item: prev }),
                }
              : null
          }
          nextItem={
            next
              ? {
                  label: getPairingMeta(next).name,
                  onClick: () => setSelected({ kind: 'pairing', item: next }),
                }
              : null
          }
          preview={
            <div className="w-full max-w-3xl space-y-5 text-left">
              <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground">
                <span className="bg-muted rounded px-2 py-0.5">
                  {t('标题', 'Heading')}: {p.heading}
                </span>
                <span className="bg-muted rounded px-2 py-0.5">
                  {t('正文', 'Body')}: {p.body}
                </span>
                <span className="bg-muted rounded px-2 py-0.5">
                  {t('等宽', 'Mono')}: {p.mono}
                </span>
              </div>
              <div
                className="text-3xl font-bold tracking-tight sm:text-4xl"
                style={{ fontFamily: `"${p.heading}", sans-serif` }}
              >
                {getPairingSampleTitle(p)}
              </div>
              <p
                className="text-muted-foreground text-base leading-relaxed"
                style={{ fontFamily: `"${p.body}", sans-serif` }}
              >
                {getPairingSampleBody(p)}
              </p>
              <div
                className="bg-muted/40 rounded-lg border border-border/60 px-4 py-2.5 text-xs tabular-nums"
                style={{ fontFamily: `"${p.mono}", monospace` }}
              >
                const tokens = &#123; heading: &quot;{p.heading}&quot;, body: &quot;{p.body}&quot;, version: &quot;2026.04&quot; &#125;;
              </div>
            </div>
          }
          promptFull={isEn ? makePairingPromptEn(p) : makePairingPromptZh(p)}
          promptEn={makePairingPromptEn(p)}
          codeSnippets={[
            {
              id: 'fonts-css',
              label: t('字体引入与变量', 'CSS Import & @theme'),
              filename: `${p.id}-typography.css`,
              code: cssCode,
              language: 'css',
            },
          ]}
        />
      );
    }

    if (selected.kind === 'chinese') {
      const f = selected.item;
      if (f.googleFamily) ensureGoogleFontLoaded(f.family);
      const idx = filteredChinese.findIndex((x) => x.id === f.id);
      const prev = idx > 0 ? filteredChinese[idx - 1] : null;
      const next = idx >= 0 && idx < filteredChinese.length - 1 ? filteredChinese[idx + 1] : null;
      const hasGoogleCss = Boolean(f.googleFamily);
      const cssCode = hasGoogleCss
        ? `@import url('https://fonts.googleapis.com/css2?family=${f.googleFamily}:wght@400;500;700&display=swap');\n\n@theme inline {\n  --font-sans: "${f.family}", "PingFang SC", "Microsoft YaHei", sans-serif;\n}`
        : '';

      return (
        <UnifiedDetailView
          itemKey={`zh-font-${f.id}`}
          backLabel={t('字体排版', 'Typography')}
          title={getChineseFontLabel(f)}
          subtitle={isEn ? `${f.weights.length} weights` : `${f.weights.length} 字重`}
          onBack={() => setSelected(null)}
          prevItem={
            prev
              ? {
                  label: getChineseFontLabel(prev),
                  onClick: () => setSelected({ kind: 'chinese', item: prev }),
                }
              : null
          }
          nextItem={
            next
              ? {
                  label: getChineseFontLabel(next),
                  onClick: () => setSelected({ kind: 'chinese', item: next }),
                }
              : null
          }
          headerActions={
            f.downloadUrl ? (
              <a
                href={f.downloadUrl}
                target="_blank"
                rel="noreferrer"
                className="text-muted-foreground hover:text-foreground hover:bg-accent inline-flex h-8 items-center gap-1.5 rounded-full border border-border/70 px-3 text-xs font-medium transition-colors"
              >
                {t('下载字体包', 'Download Font')}
                <ExternalLink className="size-3" />
              </a>
            ) : undefined
          }
          stageControls={
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <input
                type="text"
                value={previewText}
                onChange={(e) => setCustomPreviewText(e.target.value)}
                placeholder={t('输入任意文字实时预览...', 'Type text to preview...')}
                className="bg-muted/40 border-border/70 h-8 w-full max-w-md rounded-full border px-3.5 text-xs outline-none"
              />
              <div className="bg-muted/40 flex items-center gap-2 rounded-full border border-border/60 px-3 py-1 text-[11px]">
                <span className="text-muted-foreground">
                  {t('字号', 'Size')} {fontSize}px
                </span>
                <input
                  type="range"
                  min={18}
                  max={52}
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="w-24 accent-foreground cursor-pointer"
                />
              </div>
            </div>
          }
          preview={
            <div
              className="w-full max-w-3xl space-y-4 text-left"
              style={{ fontFamily: `"${f.family}", "PingFang SC", "Microsoft YaHei", sans-serif` }}
            >
              <div className="leading-snug font-semibold break-words" style={{ fontSize: `${fontSize}px` }}>
                {previewText || f.sample}
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {t(
                  '郑州驰轮科技 · 齿轮科技致力于打造极简高效的企业级界面与工程提示词标准。0123456789',
                  'Zhengzhou Chilun Tech · Minimalist enterprise UI components & engineering prompts. 0123456789'
                )}
              </p>
            </div>
          }
          promptFull={isEn ? makeChinesePromptEn(f) : makeChinesePromptZh(f)}
          promptEn={makeChinesePromptEn(f)}
          codeSnippets={
            hasGoogleCss
              ? [
                  {
                    id: 'zh-css',
                    label: t('字体引入与变量', 'CSS Import & @theme'),
                    filename: `${f.id}.css`,
                    code: cssCode,
                    language: 'css',
                  },
                ]
              : undefined
          }
        />
      );
    }

    const f = selected.item;
    ensureGoogleFontLoaded(f.family);
    const idx = filteredGlobal.findIndex((x) => x.id === f.id);
    const prev = idx > 0 ? filteredGlobal[idx - 1] : null;
    const next = idx >= 0 && idx < filteredGlobal.length - 1 ? filteredGlobal[idx + 1] : null;
    const importCss = `@import url('https://fonts.googleapis.com/css2?family=${encodeURIComponent(f.family).replace(/%20/g, '+')}:wght@400;500;600;700&display=swap');`;
    const fullCss = `${importCss}\n\n@theme inline {\n  --font-${f.category === 'monospace' ? 'mono' : 'sans'}: "${f.family}", ${f.category};\n}`;

    return (
      <UnifiedDetailView
        itemKey={`gf-${f.id}`}
        backLabel={t('字体排版', 'Typography')}
        title={f.family}
        subtitle={
          isEn
            ? `${f.weights.length} weights${f.variable ? ' · Variable' : ''}`
            : `${f.weights.length} 字重${f.variable ? ' · 可变字体' : ''}`
        }
        badge={getFontCategoryLabel(f.category)}
        onBack={() => setSelected(null)}
        prevItem={
          prev ? { label: prev.family, onClick: () => setSelected({ kind: 'global', item: prev }) } : null
        }
        nextItem={
          next ? { label: next.family, onClick: () => setSelected({ kind: 'global', item: next }) } : null
        }
        stageControls={
          <div className="flex w-full flex-wrap items-center justify-between gap-3">
            <input
              type="text"
              value={previewText}
              onChange={(e) => setCustomPreviewText(e.target.value)}
              placeholder={t('输入任意文字实时预览...', 'Type text to preview...')}
              className="bg-muted/40 border-border/70 h-8 w-full max-w-md rounded-full border px-3.5 text-xs outline-none"
            />
            <div className="bg-muted/40 flex items-center gap-2 rounded-full border border-border/60 px-3 py-1 text-[11px]">
              <span className="text-muted-foreground">
                {t('字号', 'Size')} {fontSize}px
              </span>
              <input
                type="range"
                min={18}
                max={52}
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-24 accent-foreground cursor-pointer"
              />
            </div>
          </div>
        }
        preview={
          <div
            className="w-full max-w-3xl space-y-5 text-left"
            style={{ fontFamily: `"${f.family}", ${f.category}` }}
          >
            <div className="leading-snug break-words" style={{ fontSize: `${fontSize}px` }}>
              {previewText || 'The quick brown fox jumps over 0123456789'}
            </div>
            <div className="grid grid-cols-1 gap-2 border-t border-border/60 pt-4 text-sm sm:grid-cols-2">
              <div style={{ fontWeight: 400 }}>Regular 400 — Design systems scale clarity.</div>
              <div style={{ fontWeight: 500 }}>Medium 500 — Design systems scale clarity.</div>
              <div style={{ fontWeight: 600 }}>SemiBold 600 — Design systems scale clarity.</div>
              <div style={{ fontWeight: 700 }}>Bold 700 — Design systems scale clarity.</div>
            </div>
          </div>
        }
        promptFull={isEn ? makeGlobalPromptEn(f, importCss) : makeGlobalPromptZh(f, importCss)}
        promptEn={makeGlobalPromptEn(f, importCss)}
        codeSnippets={[
          {
            id: 'gf-css',
            label: t('字体引入与变量', 'CSS Import & @theme'),
            filename: `${f.id}.css`,
            code: fullCss,
            language: 'css',
          },
        ]}
      />
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-5 py-6 sm:px-8">
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border/60">
          <HubModeTabs<FontSubTab>
            value={subTab}
            onChange={setSubTab}
            items={[
              { id: 'pairings', label: t('精选搭配', 'Pairings'), count: fontData.pairings.length },
              { id: 'chinese', label: t('中文字体', 'Chinese Fonts'), count: fontData.chineseFonts.length },
              { id: 'global', label: t('全球字体', 'Global Fonts'), count: fontData.globalFonts.length },
            ]}
          />

          {subTab !== 'pairings' && (
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={previewText}
                onChange={(e) => setCustomPreviewText(e.target.value)}
                placeholder={t('输入任意文字实时预览字体效果...', 'Type custom text to preview...')}
                className="bg-muted/40 border-border/70 h-8 w-56 rounded-full border px-3.5 text-xs outline-none sm:w-64"
              />
              <div className="bg-muted/40 flex items-center gap-1.5 rounded-full border border-border/60 px-2.5 py-1 text-[11px]">
                <span className="text-muted-foreground">{fontSize}px</span>
                <input
                  type="range"
                  min={16}
                  max={44}
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="w-16 accent-foreground cursor-pointer"
                />
              </div>
            </div>
          )}
        </div>

        {subTab === 'global' && (
          <HubFilterPills
            value={catFilter}
            onChange={(id) => {
              setCatFilter(id);
              setVisibleLimit(36);
            }}
            items={Object.entries(FONT_CATEGORY_LABELS).map(([id, labels]) => ({
              id,
              label: locale === 'en' ? labels.en : labels.zh,
            }))}
          />
        )}
      </div>

      {/* SubTab 1: Font Pairings */}
      {subTab === 'pairings' && (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {filteredPairings.map((p) => {
            const pKey = `pair-${p.id}`;
            const isCopied = copiedKey === pKey;
            const meta = getPairingMeta(p);
            return (
              <div
                key={p.id}
                className="bg-card hover:border-foreground/25 flex flex-col justify-between overflow-hidden rounded-xl border border-border/70 transition-colors"
              >
                <div
                  onClick={() => setSelected({ kind: 'pairing', item: p })}
                  className="cursor-pointer space-y-4 p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold">{meta.name}</span>
                    <span className="bg-muted text-muted-foreground rounded-full px-2 py-0.5 text-[10px]">
                      {meta.style}
                    </span>
                  </div>

                  <div className="border-border/50 space-y-2 border-t pt-4">
                    <div
                      className="text-2xl font-bold tracking-tight sm:text-3xl"
                      style={{ fontFamily: `"${p.heading}", sans-serif` }}
                    >
                      {getPairingSampleTitle(p)}
                    </div>
                    <p
                      className="text-muted-foreground text-sm leading-relaxed"
                      style={{ fontFamily: `"${p.body}", sans-serif` }}
                    >
                      {getPairingSampleBody(p)}
                    </p>
                  </div>
                </div>

                <div
                  onClick={() => setSelected({ kind: 'pairing', item: p })}
                  className="hover:bg-accent/35 flex h-12 cursor-pointer items-center justify-between gap-2 border-t border-border/60 px-4 transition-colors"
                >
                  <div className="text-muted-foreground flex min-w-0 items-center gap-1.5 truncate font-mono text-[11px]">
                    <span className="truncate">
                      {t('标题', 'H')}: {p.heading}
                    </span>
                    <span>·</span>
                    <span className="truncate">
                      {t('正文', 'B')}: {p.body}
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) =>
                        copy(pKey, isEn ? makePairingPromptEn(p) : makePairingPromptZh(p), e)
                      }
                      title={t('复制排版提示词', 'Copy typography prompt')}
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
                        setSelected({ kind: 'pairing', item: p });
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
      )}

      {/* SubTab 2: Chinese Fonts */}
      {subTab === 'chinese' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredChinese.map((f) => {
            const k = `zh-${f.id}`;
            const isCopied = copiedKey === k;
            return (
              <div
                key={f.id}
                className="bg-card hover:border-foreground/25 flex flex-col justify-between overflow-hidden rounded-xl border border-border/70 transition-colors"
              >
                <div
                  onClick={() => setSelected({ kind: 'chinese', item: f })}
                  className="cursor-pointer space-y-3 p-5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-sm font-semibold">{getChineseFontLabel(f)}</span>
                    <span className="text-muted-foreground truncate font-mono text-[11px]">
                      {isEn ? `${f.weights.length} weights` : `${f.weights.length} 字重`}
                    </span>
                  </div>

                  <div
                    className="border-border/50 min-h-[76px] border-t pt-3 leading-snug break-words"
                    style={{
                      fontFamily: `"${f.family}", "PingFang SC", "Microsoft YaHei", sans-serif`,
                      fontSize: `${fontSize}px`,
                    }}
                  >
                    {previewText || f.sample}
                  </div>
                </div>

                <div
                  onClick={() => setSelected({ kind: 'chinese', item: f })}
                  className="hover:bg-accent/35 flex h-12 cursor-pointer items-center justify-between gap-2 border-t border-border/60 px-3.5 transition-colors"
                >
                  {f.downloadUrl ? (
                    <a
                      href={f.downloadUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1 text-xs"
                    >
                      {t('下载字体包', 'Download')} <ExternalLink className="size-3" />
                    </a>
                  ) : (
                    <span className="text-muted-foreground truncate text-[11px]">
                      {t('在线字体直连', 'Web Font CDN')}
                    </span>
                  )}

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={(e) =>
                        copy(k, isEn ? makeChinesePromptEn(f) : makeChinesePromptZh(f), e)
                      }
                      title={t('复制字体配置提示词', 'Copy font setup prompt')}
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
                        setSelected({ kind: 'chinese', item: f });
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
      )}

      {/* SubTab 3: Global Fonts */}
      {subTab === 'global' && (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredGlobal.slice(0, visibleLimit).map((f) => {
              const k = `gf-${f.id}`;
              const isCopied = copiedKey === k;
              const importCss = `@import url('https://fonts.googleapis.com/css2?family=${encodeURIComponent(f.family).replace(/%20/g, '+')}:wght@400;500;600;700&display=swap');`;
              return (
                <div
                  key={f.id}
                  className="bg-card hover:border-foreground/25 flex flex-col justify-between overflow-hidden rounded-xl border border-border/70 transition-colors"
                >
                  <div
                    onClick={() => setSelected({ kind: 'global', item: f })}
                    className="cursor-pointer space-y-2.5 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold">{f.family}</span>
                      <span className="bg-muted text-muted-foreground shrink-0 rounded px-1.5 py-0.5 text-[10px]">
                        {getFontCategoryLabel(f.category)}
                      </span>
                    </div>

                    <div
                      className="border-border/50 truncate border-t pt-3.5"
                      style={{ fontFamily: `"${f.family}", ${f.category}`, fontSize: `${fontSize}px` }}
                    >
                      {previewText || 'The quick brown fox jumps over 0123456789'}
                    </div>
                  </div>

                  <div
                    onClick={() => setSelected({ kind: 'global', item: f })}
                    className="hover:bg-accent/35 flex h-12 cursor-pointer items-center justify-between gap-2 border-t border-border/60 px-3.5 transition-colors"
                  >
                    <span className="text-muted-foreground text-[11px]">
                      {isEn
                        ? `${f.weights.length} weights${f.variable ? ' · Variable' : ''}`
                        : `${f.weights.length} 字重${f.variable ? ' · 可变字体' : ''}`}
                    </span>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) =>
                          copy(
                            k,
                            isEn ? makeGlobalPromptEn(f, importCss) : makeGlobalPromptZh(f, importCss),
                            e
                          )
                        }
                        title={t('复制字体引入提示词', 'Copy font prompt')}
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
                          setSelected({ kind: 'global', item: f });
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

          {filteredGlobal.length > visibleLimit && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleLimit((n) => n + 36)}
                className="border-border hover:bg-accent rounded-full border px-5 py-2 text-xs font-medium cursor-pointer"
              >
                {t(
                  `加载更多字体（剩余 ${filteredGlobal.length - visibleLimit} 款）`,
                  `Load more (${filteredGlobal.length - visibleLimit} remaining)`
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
