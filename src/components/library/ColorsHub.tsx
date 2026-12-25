import React, { useEffect, useMemo, useState } from 'react';
import { Check, Code2, Copy, Palette, Sparkles } from 'lucide-react';
import colorsRaw from '@/data/colors.json';
import { UnifiedDetailView } from '@/components/library/UnifiedDetailView';
import { HubFilterPills, HubModeTabs } from '@/components/library/HubNavBars';
import { COLOR_MOOD_LABELS, formatColorScale, useI18n } from '@/lib/i18n';
import { useAuth } from '@/lib/auth';
import { cn } from '@/lib/utils';

interface PaletteItem {
  name: string;
  zhName?: string;
  enName?: string;
  category: string;
  colors: string[];
  tags: string[];
  featured?: boolean;
}

interface GradientItem {
  name: string;
  zhName?: string;
  colors: string[];
  category: string;
}

interface TailwindScale {
  name: string;
  shades: { shade: string; oklch: string }[];
}

interface OpenColorScale {
  name: string;
  shades: { shade: string; hex: string }[];
}

const data = colorsRaw as {
  palettes: PaletteItem[];
  gradients: GradientItem[];
  tailwindScales: TailwindScale[];
  openColorScales?: OpenColorScale[];
};

function hexToRgb(hex: string): [number, number, number] {
  const c = hex.replace('#', '');
  if (c.length !== 6) return [128, 128, 128];
  return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)];
}

function rgbToHex(r: number, g: number, b: number) {
  const toH = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0');
  return `#${toH(r)}${toH(g)}${toH(b)}`.toUpperCase();
}

function getLuminance(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hex1: string, hex2: string) {
  const l1 = getLuminance(hex1);
  const l2 = getLuminance(hex2);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return ((bright + 0.05) / (dark + 0.05)).toFixed(1);
}

function generateTailwindRamp(baseHex: string) {
  const [r, g, b] = hexToRgb(baseHex);
  const stops: [string, number][] = [
    ['50', 0.92], ['100', 0.84], ['200', 0.68], ['300', 0.48], ['400', 0.24],
    ['500', 0],
    ['600', -0.18], ['700', -0.36], ['800', -0.54], ['900', -0.7], ['950', -0.84],
  ];
  return stops.map(([shade, factor]) => {
    const mix = (c: number) => (factor >= 0 ? c + (255 - c) * factor : c * (1 + factor));
    const hex = rgbToHex(mix(r), mix(g), mix(b));
    return { shade, hex };
  });
}

type ColorSubTab = 'palettes' | 'gradients' | 'tailwind' | 'generator';

type SelectedColorAsset =
  | { kind: 'palette'; item: PaletteItem }
  | { kind: 'gradient'; item: GradientItem }
  | { kind: 'tw-scale'; item: TailwindScale }
  | { kind: 'oc-scale'; item: OpenColorScale };

export default function ColorsHub({
  search,
  resetSignal = 0,
}: {
  search: string;
  resetSignal?: number;
}) {
  const { locale, isEn, t } = useI18n();
  const { requireLoginForPrompt } = useAuth();
  const [subTab, setSubTab] = useState<ColorSubTab>('palettes');
  const [mood, setMood] = useState('全部');
  const [angle, setAngle] = useState(135);
  const [brandColor, setBrandColor] = useState('#4F46E5');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [visibleLimit, setVisibleLimit] = useState(48);
  const [selected, setSelected] = useState<SelectedColorAsset | null>(null);

  useEffect(() => {
    setSelected(null);
  }, [resetSignal]);

  const moods = ['全部', '暗黑高级', '极简中性', '科技蓝', '赛博紫粉', '森系青绿', '暖阳橙红', '莫兰迪柔和'];

  const getMoodLabel = (m: string) => {
    const mapped = COLOR_MOOD_LABELS[m];
    return mapped ? (isEn ? mapped.en : mapped.zh) : m;
  };

  const getPaletteName = (p: PaletteItem) => (isEn ? p.enName || p.name : p.zhName || p.name);
  const getGradientName = (g: GradientItem) => (isEn ? g.name : g.zhName || g.name);
  const getScaleLabel = (name: string) => formatColorScale(name, locale);

  const copy = async (key: string, text: string, e?: React.MouseEvent) => {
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
    setTimeout(() => setCopiedKey((c) => (c === key ? null : c)), 1500);
  };

  const copyPrompt = async (key: string, text: string, e?: React.MouseEvent) => {
    if (!requireLoginForPrompt(e)) return;
    await copy(key, text, e);
  };

  const filteredPalettes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.palettes.filter((p) => {
      if (mood !== '全部' && p.category !== mood) return false;
      if (q) {
        const hay = `${p.name} ${p.zhName || ''} ${p.enName || ''} ${p.category} ${p.colors.join(' ')} ${p.tags.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [mood, search]);

  const filteredGradients = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.gradients.filter((g) => {
      if (mood !== '全部' && g.category !== mood) return false;
      if (q) {
        const hay = `${g.name} ${g.zhName || ''} ${g.category} ${g.colors.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [mood, search]);

  const generatedRamp = useMemo(() => generateTailwindRamp(brandColor), [brandColor]);
  const generatedCss = useMemo(
    () => `@theme inline {\n${generatedRamp.map((s) => `  --color-brand-${s.shade}: ${s.hex};`).join('\n')}\n}`,
    [generatedRamp]
  );

  const makePalettePromptZh = (p: PaletteItem) =>
    `基于「${p.zhName || p.name}」配色方案（${p.colors.join('、')}），生成 Tailwind CSS v4 语义化主题变量（--background / --foreground / --card / --primary / --muted / --accent / --border），同时覆盖浅色与深色模式并保证文字对比度 ≥ WCAG AA 4.5:1。`;

  const makePalettePromptEn = (p: PaletteItem) =>
    `Create Tailwind CSS v4 light and dark semantic theme tokens (--background, --foreground, --card, --primary, --muted, --accent, --border) using the "${p.enName || p.name}" palette (${p.colors.join(', ')}), enforcing WCAG AA 4.5:1 text contrast.`;

  const makePaletteQuickPrompt = (p: PaletteItem) =>
    isEn
      ? `Map Tailwind v4 light/dark theme tokens from "${p.enName || p.name}" (${p.colors.join(', ')}) with WCAG AA contrast.`
      : `用「${p.zhName || p.name}」（${p.colors.join(' / ')}）配置 Tailwind v4 深浅主题变量，满足 WCAG AA 对比度。`;

  const makeGradientPromptZh = (g: GradientItem) =>
    `应用「${g.zhName || g.name}」渐变：linear-gradient(${angle}deg, ${g.colors.join(', ')})。请提供按钮边框高光、标题文字渐变（bg-clip-text）与柔和氛围背景三种 Tailwind v4 用法，兼顾深浅模式可读性。`;

  const makeGradientPromptEn = (g: GradientItem) =>
    `Apply the "${g.name}" gradient — linear-gradient(${angle}deg, ${g.colors.join(', ')}) — in Tailwind CSS v4 with variants for headline text (bg-clip-text), accent border highlights, and ambient hero surfaces across light and dark modes.`;

  const makeGradientQuickPrompt = (g: GradientItem) =>
    isEn
      ? `Use linear-gradient(${angle}deg, ${g.colors.join(', ')}) ("${g.name}") for UI accents across light/dark themes.`
      : `应用 linear-gradient(${angle}deg, ${g.colors.join(', ')}) 打造「${g.zhName || g.name}」渐变视觉，兼容深浅主题。`;

  const makeTwScalePromptZh = (scale: TailwindScale) => {
    const label = formatColorScale(scale.name, 'zh');
    const tokens = scale.shades.map((s) => `${s.shade}: ${s.oklch}`).join('；');
    return `以 OKLCH「${label}（${scale.name}）」色阶作为主品牌色系（${tokens}），输出 Tailwind v4 @theme 变量并映射到浅色/深色主题的按钮、聚焦环与图表状态色（满足 WCAG AA）。`;
  };

  const makeTwScalePromptEn = (scale: TailwindScale) => {
    const label = formatColorScale(scale.name, 'en');
    const tokens = scale.shades.map((s) => `${s.shade}: ${s.oklch}`).join('; ');
    return `Configure the Tailwind v4 OKLCH "${label}" (${scale.name}) scale (${tokens}) inside @theme and map light/dark semantic tokens for buttons, focus rings, and charts with WCAG AA contrast.`;
  };

  const makeOcScalePromptZh = (scale: OpenColorScale) => {
    const label = formatColorScale(scale.name, 'zh');
    const tokens = scale.shades.map((s) => `${s.shade}: ${s.hex}`).join('、');
    return `以「${label}（${scale.name}）」色阶（${tokens}）配置 Tailwind v4 @theme 与 CSS 变量，并映射浅色/深色主题的背景、边框与文字层级。`;
  };

  const makeOcScalePromptEn = (scale: OpenColorScale) => {
    const label = formatColorScale(scale.name, 'en');
    const tokens = scale.shades.map((s) => `${s.shade}: ${s.hex}`).join(', ');
    return `Define Tailwind v4 @theme and CSS variables from the "${label}" (${scale.name}) UI scale (${tokens}) with light and dark surface/text mappings.`;
  };

  // Full-Page Unified Detail View
  if (selected) {
    if (selected.kind === 'palette') {
      const p = selected.item;
      const idx = filteredPalettes.findIndex((x) => x.name === p.name);
      const prev = idx > 0 ? filteredPalettes[idx - 1] : null;
      const next = idx >= 0 && idx < filteredPalettes.length - 1 ? filteredPalettes[idx + 1] : null;

      const cssVars = `:root {\n${p.colors.map((c, i) => `  --palette-${i + 1}: ${c};`).join('\n')}\n}`;
      const twTheme = `@theme inline {\n${p.colors.map((c, i) => `  --color-palette-${i + 1}: ${c};`).join('\n')}\n}`;

      return (
        <UnifiedDetailView
          itemKey={`palette-${p.name}`}
          backLabel={t('色彩方案', 'Colors')}
          title={getPaletteName(p)}
          subtitle={t(`${p.colors.length} 色方案`, `${p.colors.length} colors`)}
          badge={getMoodLabel(p.category)}
          onBack={() => setSelected(null)}
          prevItem={
            prev
              ? { label: getPaletteName(prev), onClick: () => setSelected({ kind: 'palette', item: prev }) }
              : null
          }
          nextItem={
            next
              ? { label: getPaletteName(next), onClick: () => setSelected({ kind: 'palette', item: next }) }
              : null
          }
          preview={
            <div className="w-full max-w-3xl space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-5">
                {p.colors.map((hex, i) => {
                  const swKey = `detail-pal-${i}`;
                  const lightText = getLuminance(hex) < 0.4;
                  return (
                    <button
                      key={`${hex}-${i}`}
                      type="button"
                      onClick={() => copy(swKey, hex)}
                      title={isEn ? `Copy ${hex}` : `点击复制 ${hex}`}
                      className="flex h-44 flex-col justify-between rounded-xl border border-black/10 p-3.5 text-left shadow-xs transition-transform hover:-translate-y-1 cursor-pointer dark:border-white/10"
                      style={{ backgroundColor: hex, color: lightText ? '#ffffff' : '#09090b' }}
                    >
                      <span className="font-mono text-[11px] opacity-80">0{i + 1}</span>
                      <div className="space-y-1">
                        <div className="font-mono text-sm font-semibold">
                          {copiedKey === swKey ? t('已复制', 'Copied') : hex}
                        </div>
                        <div className="font-mono text-[10px] opacity-75">
                          {t('白', 'W')} {contrastRatio(hex, '#FFFFFF')}:1 · {t('黑', 'B')}{' '}
                          {contrastRatio(hex, '#000000')}:1
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          }
          promptFull={isEn ? makePalettePromptEn(p) : makePalettePromptZh(p)}
          promptQuick={makePaletteQuickPrompt(p)}
          promptEn={makePalettePromptEn(p)}
          codeSnippets={[
            {
              id: 'tailwind',
              label: t('主题变量', 'Tailwind @theme'),
              filename: `${p.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-theme.css`,
              code: twTheme,
              language: 'css',
            },
            {
              id: 'css-vars',
              label: t('样式变量', 'CSS Variables'),
              filename: 'palette-variables.css',
              code: cssVars,
              language: 'css',
            },
          ]}
        />
      );
    }

    if (selected.kind === 'gradient') {
      const g = selected.item;
      const idx = filteredGradients.findIndex((x) => x.name === g.name);
      const prev = idx > 0 ? filteredGradients[idx - 1] : null;
      const next = idx >= 0 && idx < filteredGradients.length - 1 ? filteredGradients[idx + 1] : null;
      const cssVal = `linear-gradient(${angle}deg, ${g.colors.join(', ')})`;
      const cssCode = `.bg-chilun-gradient {\n  background: ${cssVal};\n}\n\n.text-chilun-gradient {\n  background: ${cssVal};\n  -webkit-background-clip: text;\n  background-clip: text;\n  color: transparent;\n}`;
      const twCode = `<div class="bg-[${cssVal.replace(/\s+/g, '_')}]">\n  ...\n</div>\n\n<h1 class="bg-[${cssVal.replace(/\s+/g, '_')}] bg-clip-text text-transparent">\n  Chilun UI\n</h1>`;

      return (
        <UnifiedDetailView
          itemKey={`gradient-${g.name}`}
          backLabel={t('色彩方案', 'Colors')}
          title={getGradientName(g)}
          subtitle={g.colors.join(' → ')}
          badge={getMoodLabel(g.category)}
          onBack={() => setSelected(null)}
          prevItem={
            prev
              ? { label: getGradientName(prev), onClick: () => setSelected({ kind: 'gradient', item: prev }) }
              : null
          }
          nextItem={
            next
              ? { label: getGradientName(next), onClick: () => setSelected({ kind: 'gradient', item: next }) }
              : null
          }
          allowStageThemeToggle={false}
          stageClassName="p-0"
          stageControls={
            <div className="flex items-center gap-1.5 text-xs">
              <span className="text-muted-foreground">{t('渐变角度：', 'Angle:')}</span>
              {[45, 90, 135, 180, 225, 270].map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => setAngle(deg)}
                  className={cn(
                    'rounded-md px-2 py-0.5 font-mono text-[11px] font-medium cursor-pointer transition-colors',
                    angle === deg
                      ? 'bg-muted text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {deg}°
                </button>
              ))}
            </div>
          }
          preview={
            <div
              className="flex min-h-[360px] w-full flex-col items-center justify-center gap-5 p-8"
              style={{ background: cssVal }}
            >
              <div className="rounded-xl bg-black/25 px-5 py-3 text-center text-white backdrop-blur-md">
                <div className="text-xl font-bold tracking-tight">{getGradientName(g)}</div>
                <div className="mt-1 font-mono text-xs opacity-90">{cssVal}</div>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {g.colors.map((hex, i) => (
                  <button
                    key={`${hex}-${i}`}
                    type="button"
                    onClick={() => copy(`grad-stop-${i}`, hex)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1 font-mono text-xs text-white backdrop-blur-xs hover:bg-black/50 cursor-pointer"
                  >
                    <span
                      className="size-3 rounded-full border border-white/40"
                      style={{ backgroundColor: hex }}
                    />
                    {copiedKey === `grad-stop-${i}` ? t('已复制', 'Copied') : hex}
                  </button>
                ))}
              </div>
            </div>
          }
          promptFull={isEn ? makeGradientPromptEn(g) : makeGradientPromptZh(g)}
          promptQuick={makeGradientQuickPrompt(g)}
          promptEn={makeGradientPromptEn(g)}
          codeSnippets={[
            {
              id: 'css',
              label: t('渐变样式', 'CSS Gradient'),
              filename: `${g.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.css`,
              code: cssCode,
              language: 'css',
            },
            {
              id: 'tailwind',
              label: t('页面用法', 'Tailwind Utility'),
              filename: 'gradient-usage.html',
              code: twCode,
              language: 'html',
            },
          ]}
        />
      );
    }

    if (selected.kind === 'tw-scale') {
      const scale = selected.item;
      const idx = data.tailwindScales.findIndex((s) => s.name === scale.name);
      const prev = idx > 0 ? data.tailwindScales[idx - 1] : null;
      const next =
        idx >= 0 && idx < data.tailwindScales.length - 1 ? data.tailwindScales[idx + 1] : null;
      const cssTheme = `@theme inline {\n${scale.shades.map((s) => `  --color-${scale.name}-${s.shade}: ${s.oklch};`).join('\n')}\n}`;

      return (
        <UnifiedDetailView
          itemKey={`tw-scale-${scale.name}`}
          backLabel={t('色彩方案', 'Colors')}
          title={getScaleLabel(scale.name)}
          subtitle="50–950"
          badge={t('广色域色阶', 'OKLCH Scale')}
          onBack={() => setSelected(null)}
          prevItem={
            prev
              ? { label: getScaleLabel(prev.name), onClick: () => setSelected({ kind: 'tw-scale', item: prev }) }
              : null
          }
          nextItem={
            next
              ? { label: getScaleLabel(next.name), onClick: () => setSelected({ kind: 'tw-scale', item: next }) }
              : null
          }
          preview={
            <div className="grid w-full max-w-4xl grid-cols-3 gap-2.5 sm:grid-cols-6 lg:grid-cols-11">
              {scale.shades.map((s) => {
                const k = `detail-tw-${scale.name}-${s.shade}`;
                return (
                  <button
                    key={s.shade}
                    type="button"
                    onClick={() => copy(k, s.oklch)}
                    title={`bg-${scale.name}-${s.shade}\n${s.oklch}`}
                    className="group flex flex-col items-center gap-1.5 cursor-pointer"
                  >
                    <div
                      className="h-24 w-full rounded-lg border border-black/10 transition-transform group-hover:-translate-y-0.5 dark:border-white/10"
                      style={{ backgroundColor: s.oklch }}
                    />
                    <span className="font-mono text-xs font-medium">
                      {copiedKey === k ? '✓' : s.shade}
                    </span>
                  </button>
                );
              })}
            </div>
          }
          promptFull={isEn ? makeTwScalePromptEn(scale) : makeTwScalePromptZh(scale)}
          promptEn={makeTwScalePromptEn(scale)}
          codeSnippets={[
            {
              id: 'tw-oklch',
              label: t('主题色阶变量', 'Tailwind @theme'),
              filename: `${scale.name}-oklch.css`,
              code: cssTheme,
              language: 'css',
            },
          ]}
        />
      );
    }

    const oc = selected.item;
    const ocList = data.openColorScales || [];
    const idx = ocList.findIndex((s) => s.name === oc.name);
    const prev = idx > 0 ? ocList[idx - 1] : null;
    const next = idx >= 0 && idx < ocList.length - 1 ? ocList[idx + 1] : null;
    const ocTheme = `@theme inline {\n${oc.shades.map((s) => `  --color-${oc.name}-${s.shade}: ${s.hex};`).join('\n')}\n}`;

    return (
      <UnifiedDetailView
        itemKey={`oc-scale-${oc.name}`}
        backLabel={t('色彩方案', 'Colors')}
        title={getScaleLabel(oc.name)}
        subtitle="0–9"
        badge={t('界面色阶', 'UI Scale')}
        onBack={() => setSelected(null)}
        prevItem={
          prev
            ? { label: getScaleLabel(prev.name), onClick: () => setSelected({ kind: 'oc-scale', item: prev }) }
            : null
        }
        nextItem={
          next
            ? { label: getScaleLabel(next.name), onClick: () => setSelected({ kind: 'oc-scale', item: next }) }
            : null
        }
        preview={
          <div className="grid w-full max-w-4xl grid-cols-2 gap-2.5 sm:grid-cols-5 lg:grid-cols-10">
            {oc.shades.map((s) => {
              const k = `detail-oc-${oc.name}-${s.shade}`;
              return (
                <button
                  key={s.shade}
                  type="button"
                  onClick={() => copy(k, s.hex)}
                  title={`${oc.name}-${s.shade}: ${s.hex}`}
                  className="group flex flex-col items-center gap-1.5 cursor-pointer"
                >
                  <div
                    className="h-24 w-full rounded-lg border border-black/10 transition-transform group-hover:-translate-y-0.5 dark:border-white/10"
                    style={{ backgroundColor: s.hex }}
                  />
                  <span className="font-mono text-[11px] font-medium">
                    {copiedKey === k ? '✓' : s.hex}
                  </span>
                </button>
              );
            })}
          </div>
        }
        promptFull={isEn ? makeOcScalePromptEn(oc) : makeOcScalePromptZh(oc)}
        promptEn={makeOcScalePromptEn(oc)}
        codeSnippets={[
          {
            id: 'oc-css',
            label: t('主题色阶变量', 'Tailwind @theme'),
            filename: `scale-${oc.name}.css`,
            code: ocTheme,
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
          <HubModeTabs
            value={subTab}
            onChange={(id) => {
              setSubTab(id);
              setVisibleLimit(48);
            }}
            items={[
              { id: 'palettes', label: t('精选调色板', 'Palettes'), count: data.palettes.length },
              { id: 'gradients', label: t('流光渐变', 'Gradients'), count: data.gradients.length },
              { id: 'tailwind', label: t('标准色阶', 'Color Scales') },
              { id: 'generator', label: t('色阶生成器', 'Scale Generator') },
            ]}
          />

          {subTab === 'gradients' && (
            <div className="mb-2 flex items-center gap-1 text-xs">
              <span className="text-muted-foreground mr-0.5">{t('角度:', 'Angle:')}</span>
              {[45, 90, 135, 180].map((deg) => (
                <button
                  key={deg}
                  type="button"
                  onClick={() => setAngle(deg)}
                  className={cn(
                    'rounded-md px-2 py-0.5 font-mono text-[11px] font-medium cursor-pointer transition-colors',
                    angle === deg
                      ? 'bg-muted text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {deg}°
                </button>
              ))}
            </div>
          )}
        </div>

        {(subTab === 'palettes' || subTab === 'gradients') && (
          <HubFilterPills
            value={mood}
            onChange={(m) => {
              setMood(m);
              setVisibleLimit(48);
            }}
            items={moods.map((m) => ({ id: m, label: getMoodLabel(m) }))}
          />
        )}
      </div>

      {/* SubTab 1: Palettes */}
      {subTab === 'palettes' && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredPalettes.slice(0, visibleLimit).map((p) => {
              const pKey = `pal-${p.name}`;
              const isCopied = copiedKey === pKey;
              return (
                <div
                  key={p.name}
                  className="bg-card hover:border-foreground/25 overflow-hidden rounded-xl border border-border/70 transition-colors"
                >
                  <div className="flex h-28 w-full">
                    {p.colors.map((hex, i) => {
                      const swKey = `${p.name}-${i}`;
                      const lightText = getLuminance(hex) < 0.4;
                      return (
                        <button
                          key={`${hex}-${i}`}
                          type="button"
                          onClick={(e) => copy(swKey, hex, e)}
                          title={isEn ? `Copy ${hex}` : `点击复制 ${hex}`}
                          className="group relative flex flex-1 items-end justify-center pb-2 transition-all duration-200 hover:flex-[1.8] cursor-pointer"
                          style={{ backgroundColor: hex }}
                        >
                          <span
                            className={cn(
                              'rounded px-1 py-0.5 font-mono text-[9px] font-medium opacity-0 transition-opacity group-hover:opacity-100',
                              lightText ? 'bg-black/35 text-white' : 'bg-white/60 text-black'
                            )}
                          >
                            {copiedKey === swKey ? t('已复制', 'Copied') : hex}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div
                    onClick={() => setSelected({ kind: 'palette', item: p })}
                    className="hover:bg-accent/35 flex h-12 cursor-pointer items-center justify-between gap-2 border-t border-border/50 px-3.5 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] font-medium tracking-tight">
                        {getPaletteName(p)}
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) =>
                          copyPrompt(pKey, isEn ? makePalettePromptEn(p) : makePalettePromptZh(p), e)
                        }
                        title={t('复制配色主题提示词', 'Copy color theme prompt')}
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
                          setSelected({ kind: 'palette', item: p });
                        }}
                        title={t('查看提示词详情与源码', 'Inspect prompt & variables')}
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

          {filteredPalettes.length > visibleLimit && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleLimit((n) => n + 48)}
                className="border-border hover:bg-accent rounded-full border px-5 py-2 text-xs font-medium cursor-pointer"
              >
                {t(
                  `加载更多调色板（剩余 ${filteredPalettes.length - visibleLimit} 套）`,
                  `Load more (${filteredPalettes.length - visibleLimit} remaining)`
                )}
              </button>
            </div>
          )}
        </>
      )}

      {/* SubTab 2: Gradients */}
      {subTab === 'gradients' && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredGradients.slice(0, visibleLimit).map((g) => {
              const cssVal = `linear-gradient(${angle}deg, ${g.colors.join(', ')})`;
              const gKey = `grad-${g.name}`;
              const isCopied = copiedKey === gKey;
              return (
                <div
                  key={g.name}
                  className="bg-card hover:border-foreground/25 overflow-hidden rounded-xl border border-border/70 transition-colors"
                >
                  <div
                    onClick={() => setSelected({ kind: 'gradient', item: g })}
                    className="flex h-28 w-full cursor-pointer items-end justify-between p-3"
                    style={{ background: cssVal }}
                  >
                    <span className="rounded bg-black/35 px-2 py-0.5 font-mono text-[10px] text-white backdrop-blur-xs">
                      {g.colors.join(' → ')}
                    </span>
                  </div>
                  <div
                    onClick={() => setSelected({ kind: 'gradient', item: g })}
                    className="hover:bg-accent/35 flex h-12 cursor-pointer items-center justify-between gap-2 border-t border-border/50 px-3.5 transition-colors"
                  >
                    <span className="truncate text-[13px] font-medium tracking-tight">
                      {getGradientName(g)}
                    </span>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) =>
                          copyPrompt(gKey, isEn ? makeGradientPromptEn(g) : makeGradientPromptZh(g), e)
                        }
                        title={t('复制渐变样式提示词', 'Copy gradient prompt')}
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
                          setSelected({ kind: 'gradient', item: g });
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

          {filteredGradients.length > visibleLimit && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleLimit((n) => n + 48)}
                className="border-border hover:bg-accent rounded-full border px-5 py-2 text-xs font-medium cursor-pointer"
              >
                {t(
                  `加载更多渐变（剩余 ${filteredGradients.length - visibleLimit} 套）`,
                  `Load more (${filteredGradients.length - visibleLimit} remaining)`
                )}
              </button>
            </div>
          )}
        </>
      )}

      {/* SubTab 3: Standard Color Scales */}
      {subTab === 'tailwind' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold">
              {t(
                `标准广色域色阶 (${data.tailwindScales.length} 色系)`,
                `Tailwind v4 OKLCH Scales (${data.tailwindScales.length} families)`
              )}
            </h2>
            {data.tailwindScales.map((scale) => {
              const pKey = `twp-${scale.name}`;
              const isCopied = copiedKey === pKey;
              return (
                <div key={scale.name} className="bg-card rounded-xl border border-border/70 p-3.5">
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold">{getScaleLabel(scale.name)}</span>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) =>
                          copyPrompt(
                            pKey,
                            isEn ? makeTwScalePromptEn(scale) : makeTwScalePromptZh(scale),
                            e
                          )
                        }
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
                        onClick={() => setSelected({ kind: 'tw-scale', item: scale })}
                        title={t('查看提示词详情与源码', 'Inspect prompt & variables')}
                        className="text-muted-foreground hover:text-foreground inline-flex size-7 items-center justify-center rounded-md transition-colors cursor-pointer"
                      >
                        <Code2 className="size-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-11 gap-1.5">
                    {scale.shades.map((s) => {
                      const key = `tw-${scale.name}-${s.shade}`;
                      return (
                        <button
                          key={s.shade}
                          type="button"
                          onClick={(e) => copy(key, s.oklch, e)}
                          title={`bg-${scale.name}-${s.shade}\n${s.oklch}`}
                          className="group flex flex-col items-center gap-1 cursor-pointer"
                        >
                          <div
                            className="h-10 w-full rounded-md border border-black/10 transition-transform group-hover:scale-105 dark:border-white/10"
                            style={{ backgroundColor: s.oklch }}
                          />
                          <span className="text-muted-foreground font-mono text-[10px]">
                            {copiedKey === key ? '✓' : s.shade}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          {data.openColorScales && data.openColorScales.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-semibold">
                {t(
                  `经典界面色阶 (${data.openColorScales.length} 色系)`,
                  `Open Color UI Scales (${data.openColorScales.length} families)`
                )}
              </h2>
              {data.openColorScales.map((scale) => {
                const pKey = `ocp-${scale.name}`;
                const isCopied = copiedKey === pKey;
                return (
                  <div key={scale.name} className="bg-card rounded-xl border border-border/70 p-3.5">
                    <div className="mb-2.5 flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold">{getScaleLabel(scale.name)}</span>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) =>
                            copyPrompt(
                              pKey,
                              isEn ? makeOcScalePromptEn(scale) : makeOcScalePromptZh(scale),
                              e
                            )
                          }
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
                          onClick={() => setSelected({ kind: 'oc-scale', item: scale })}
                          title={t('查看提示词详情与源码', 'Inspect prompt & variables')}
                          className="text-muted-foreground hover:text-foreground inline-flex size-7 items-center justify-center rounded-md transition-colors cursor-pointer"
                        >
                          <Code2 className="size-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="grid grid-cols-10 gap-1.5">
                      {scale.shades.map((s) => {
                        const key = `oc-${scale.name}-${s.shade}`;
                        return (
                          <button
                            key={s.shade}
                            type="button"
                            onClick={(e) => copy(key, s.hex, e)}
                            title={`${scale.name}-${s.shade}: ${s.hex}`}
                            className="group flex flex-col items-center gap-1 cursor-pointer"
                          >
                            <div
                              className="h-9 w-full rounded-md border border-black/10 transition-transform group-hover:scale-105 dark:border-white/10"
                              style={{ backgroundColor: s.hex }}
                            />
                            <span className="text-muted-foreground font-mono text-[10px]">
                              {copiedKey === key ? '✓' : s.hex}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SubTab 4: Brand Color Ramp Generator */}
      {subTab === 'generator' && (
        <div className="bg-card space-y-6 rounded-xl border border-border/70 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <input
                  type="color"
                  value={brandColor}
                  onChange={(e) => setBrandColor(e.target.value.toUpperCase())}
                  className="size-11 cursor-pointer rounded-lg border border-border bg-transparent p-1"
                />
              </div>
              <div>
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Palette className="size-4" />
                  <span>{t('实时品牌色阶与对比度生成器', 'Live Brand Scale & Contrast Generator')}</span>
                </div>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{t('主色值:', 'Primary HEX:')}</span>
                  <input
                    type="text"
                    value={brandColor}
                    onChange={(e) => setBrandColor(e.target.value.toUpperCase())}
                    className="border-border bg-background w-24 rounded border px-2 py-0.5 font-mono text-xs text-foreground"
                  />
                  <span>
                    {t('白字对比度', 'White')} {contrastRatio(brandColor, '#FFFFFF')}:1
                  </span>
                  <span>·</span>
                  <span>
                    {t('黑字对比度', 'Black')} {contrastRatio(brandColor, '#000000')}:1
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={(e) => copy('gen-css', generatedCss, e)}
                className="border-border hover:bg-accent inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-medium cursor-pointer"
              >
                {copiedKey === 'gen-css' ? <Check className="size-3.5 text-emerald-500" /> : <Copy className="size-3.5" />}
                {copiedKey === 'gen-css'
                  ? t('已复制色阶变量', 'Copied @theme')
                  : t('复制主题色阶变量', 'Copy Tailwind @theme')}
              </button>
              <button
                type="button"
                onClick={(e) =>
                  copyPrompt(
                    'gen-prompt',
                    isEn
                      ? `Build a complete light & dark Tailwind v4 design system theme anchored around primary brand color ${brandColor} using this 50–950 scale:\n\`\`\`css\n${generatedCss}\n\`\`\`\nEnsure WCAG AA 4.5:1 text readability.`
                      : `请以品牌主色 ${brandColor} 为核心，使用以下 50~950 色阶配置为我的 React + Tailwind v4 项目生成完整的浅色与深色设计系统主题：\n\`\`\`css\n${generatedCss}\n\`\`\`\n要求按钮、链接、聚焦描边与图标高亮严格使用该色阶，并确保所有文本满足 WCAG AA 4.5:1 对比度。`,
                    e
                  )
                }
                className="bg-foreground text-background inline-flex h-8 items-center gap-1.5 rounded-md px-3.5 text-xs font-medium cursor-pointer"
              >
                {copiedKey === 'gen-prompt' ? <Check className="size-3.5" /> : <Sparkles className="size-3.5" />}
                {copiedKey === 'gen-prompt'
                  ? t('已复制提示词', 'Prompt Copied')
                  : t('复制主题提示词', 'Copy Theme Prompt')}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-6 lg:grid-cols-11">
            {generatedRamp.map((s) => {
              const lightText = getLuminance(s.hex) < 0.4;
              const k = `ramp-${s.shade}`;
              return (
                <button
                  key={s.shade}
                  type="button"
                  onClick={(e) => copy(k, s.hex, e)}
                  className="flex h-24 flex-col justify-between rounded-lg border border-black/10 p-2.5 text-left transition-transform hover:-translate-y-0.5 cursor-pointer dark:border-white/10"
                  style={{ backgroundColor: s.hex, color: lightText ? '#ffffff' : '#09090b' }}
                >
                  <span className="font-mono text-xs font-semibold">{s.shade}</span>
                  <span className="font-mono text-[10px] opacity-85">
                    {copiedKey === k ? t('已复制', 'Copied') : s.hex}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
