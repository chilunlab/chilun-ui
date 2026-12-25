import React, { useEffect, useMemo, useState } from 'react';
import { Code2, Download, Search, X } from 'lucide-react';
import manifestRaw from '@/data/icons-manifest.json';
import { ICON_LIB_LOADERS, type BundledIcon } from '@/data/icon-loaders';
import { UnifiedDetailView } from '@/components/library/UnifiedDetailView';
import { HubFilterPills } from '@/components/library/HubNavBars';
import { COLOR_SWATCH_LABELS, useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

interface LibraryMeta {
  prefix: string;
  name: string;
  license: string;
  desc: string;
  totalInSet: number;
  count: number;
}

const manifest = manifestRaw as {
  totalLibraries: number;
  totalBundled: number;
  libraries: LibraryMeta[];
};

const COLOR_SWATCHES = [
  ['默认', 'currentColor'],
  ['科技蓝', '#38BDF8'],
  ['极光紫', '#A78BFA'],
  ['翡翠绿', '#34D399'],
  ['暖阳橙', '#FB923C'],
  ['珊瑚红', '#FB7185'],
] as const;

function buildStandaloneSvg(icon: BundledIcon, size: number, color: string) {
  const colorAttr = color === 'currentColor' ? '' : ` color="${color}"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${icon.w} ${icon.h}"${colorAttr}>${icon.b}</svg>`;
}

function toReactJsx(icon: BundledIcon, size: number) {
  const pascal = icon.n
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');
  const body = icon.b
    .replace(/stroke-width=/g, 'strokeWidth=')
    .replace(/stroke-linecap=/g, 'strokeLinecap=')
    .replace(/stroke-linejoin=/g, 'strokeLinejoin=')
    .replace(/stroke-miterlimit=/g, 'strokeMiterlimit=')
    .replace(/fill-rule=/g, 'fillRule=')
    .replace(/clip-rule=/g, 'clipRule=')
    .replace(/fill-opacity=/g, 'fillOpacity=')
    .replace(/stroke-opacity=/g, 'strokeOpacity=')
    .replace(/class=/g, 'className=');
  return `export function ${pascal || 'Chilun'}Icon(props: React.SVGProps<SVGSVGElement>) {\n  return (\n    <svg width={${size}} height={${size}} viewBox="0 0 ${icon.w} ${icon.h}" fill="none" {...props}>\n      ${body}\n    </svg>\n  )\n}`;
}

export default function IconsHub({
  search,
  resetSignal = 0,
}: {
  search: string;
  resetSignal?: number;
}) {
  const { isEn, t } = useI18n();
  const [activePrefix, setActivePrefix] = useState<string>('lucide');
  const [localQuery, setLocalQuery] = useState<string>('');
  const [iconSize, setIconSize] = useState<number>(24);
  const [detailSize, setDetailSize] = useState<number>(84);
  const [iconColor, setIconColor] = useState<string>('currentColor');
  const [visibleCount, setVisibleCount] = useState<number>(120);
  const [loadedLibs, setLoadedLibs] = useState<Record<string, BundledIcon[]>>({});
  const [loadingLib, setLoadingLib] = useState<boolean>(false);
  const [selected, setSelected] = useState<{ prefix: string; icon: BundledIcon } | null>(null);

  useEffect(() => {
    setSelected(null);
  }, [resetSignal]);

  const query = (localQuery || search).trim().toLowerCase();

  useEffect(() => {
    let cancelled = false;
    const needed =
      activePrefix === 'all' || query.length >= 2
        ? manifest.libraries.map((l) => l.prefix).filter((p) => !loadedLibs[p])
        : loadedLibs[activePrefix]
          ? []
          : [activePrefix];

    if (needed.length === 0) return;
    setLoadingLib(true);

    Promise.all(
      needed.map(async (prefix) => {
        const loader = ICON_LIB_LOADERS[prefix];
        if (!loader) return [prefix, [] as BundledIcon[]] as const;
        const mod = await loader();
        return [prefix, mod.default] as const;
      })
    )
      .then((entries) => {
        if (cancelled) return;
        setLoadedLibs((prev) => {
          const next = { ...prev };
          for (const [k, v] of entries) next[k] = v;
          return next;
        });
        setLoadingLib(false);
      })
      .catch(() => {
        if (!cancelled) setLoadingLib(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activePrefix, query, loadedLibs]);

  const displayList = useMemo(() => {
    const targetPrefixes =
      activePrefix === 'all' ? manifest.libraries.map((l) => l.prefix) : [activePrefix];
    const out: { prefix: string; icon: BundledIcon }[] = [];
    for (const prefix of targetPrefixes) {
      const icons = loadedLibs[prefix];
      if (!icons) continue;
      for (const icon of icons) {
        if (!query || icon.n.toLowerCase().includes(query) || prefix.includes(query)) {
          out.push({ prefix, icon });
        }
      }
    }
    return out;
  }, [activePrefix, loadedLibs, query]);

  const downloadSvg = (entry: { prefix: string; icon: BundledIcon }) => {
    const svg = buildStandaloneSvg(entry.icon, iconSize, iconColor);
    const blob = new Blob([svg], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${entry.prefix}-${entry.icon.n}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getSwatchTitle = (label: string) => {
    const mapped = COLOR_SWATCH_LABELS[label];
    return mapped ? (isEn ? mapped.en : mapped.zh) : label;
  };

  // Full-Page Unified Detail View
  if (selected) {
    const idx = displayList.findIndex(
      (x) => x.prefix === selected.prefix && x.icon.n === selected.icon.n
    );
    const prev = idx > 0 ? displayList[idx - 1] : null;
    const next = idx >= 0 && idx < displayList.length - 1 ? displayList[idx + 1] : null;
    const libMeta = manifest.libraries.find((l) => l.prefix === selected.prefix);
    const svgCode = buildStandaloneSvg(selected.icon, iconSize, iconColor);
    const jsxCode = toReactJsx(selected.icon, iconSize);
    const fullPromptZh = `将矢量图标「${selected.prefix}:${selected.icon.n}」（${iconSize}px、继承 currentColor）封装为 React + TypeScript 组件，透传 SVGProps 与 className：\n\n\`\`\`svg\n${svgCode}\n\`\`\``;
    const fullPromptEn = `Wrap vector icon "${selected.prefix}:${selected.icon.n}" (${iconSize}px, currentColor) into a React + TypeScript component forwarding SVGProps and className:\n\n\`\`\`svg\n${svgCode}\n\`\`\``;
    const quickPrompt = isEn
      ? `Create a typed React icon component for "${selected.prefix}:${selected.icon.n}" (${iconSize}px, currentColor).`
      : `封装「${selected.prefix}:${selected.icon.n}」（${iconSize}px，currentColor）为 React 矢量图标组件。`;

    return (
      <UnifiedDetailView
        itemKey={`icon-${selected.prefix}-${selected.icon.n}`}
        backLabel={t('矢量图标', 'Icons')}
        title={selected.icon.n}
        subtitle={`${selected.prefix}:${selected.icon.n}`}
        badge={libMeta?.name || selected.prefix}
        onBack={() => setSelected(null)}
        prevItem={prev ? { label: prev.icon.n, onClick: () => setSelected(prev) } : null}
        nextItem={next ? { label: next.icon.n, onClick: () => setSelected(next) } : null}
        headerActions={
          <button
            type="button"
            onClick={() => downloadSvg(selected)}
            title={t('下载矢量文件', 'Download SVG file')}
            className="text-muted-foreground hover:text-foreground hover:bg-accent inline-flex h-8 items-center gap-1.5 rounded-full border border-border/70 px-3 text-xs font-medium transition-colors cursor-pointer"
          >
            <Download className="size-3.5" />
            {t('下载矢量图', 'Download SVG')}
          </button>
        }
        stageControls={
          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-muted/40 flex items-center gap-1.5 rounded-full border border-border/60 px-3 py-1 text-xs">
              <span className="text-muted-foreground text-[11px]">{t('换色:', 'Color:')}</span>
              {COLOR_SWATCHES.map(([label, hex]) => (
                <button
                  key={label}
                  type="button"
                  title={getSwatchTitle(label)}
                  onClick={() => setIconColor(hex)}
                  className={cn(
                    'size-4 rounded-full border transition-transform hover:scale-110 cursor-pointer',
                    iconColor === hex
                      ? 'ring-2 ring-foreground ring-offset-1 ring-offset-background'
                      : 'border-border'
                  )}
                  style={{
                    background:
                      hex === 'currentColor' ? 'linear-gradient(135deg,#09090b 50%,#fafafa 50%)' : hex,
                  }}
                />
              ))}
            </div>
            <div className="bg-muted/40 flex items-center gap-2 rounded-full border border-border/60 px-3 py-1 text-[11px]">
              <span className="text-muted-foreground">
                {t('尺寸', 'Size')} {detailSize}px
              </span>
              <input
                type="range"
                min={24}
                max={144}
                step={4}
                value={detailSize}
                onChange={(e) => setDetailSize(Number(e.target.value))}
                className="w-24 accent-foreground cursor-pointer"
              />
            </div>
          </div>
        }
        preview={
          <div className="flex flex-col items-center gap-4">
            <svg
              width={detailSize}
              height={detailSize}
              viewBox={`0 0 ${selected.icon.w} ${selected.icon.h}`}
              style={{ color: iconColor }}
              className="transition-all"
              dangerouslySetInnerHTML={{ __html: selected.icon.b }}
            />
            <span className="text-muted-foreground font-mono text-xs">
              {selected.icon.w} × {selected.icon.h}
            </span>
          </div>
        }
        promptFull={isEn ? fullPromptEn : fullPromptZh}
        promptQuick={quickPrompt}
        promptEn={fullPromptEn}
        codeSnippets={[
          {
            id: 'svg',
            label: t('矢量源码', 'SVG Markup'),
            filename: `${selected.prefix}-${selected.icon.n}.svg`,
            code: svgCode,
            language: 'html',
          },
          {
            id: 'jsx',
            label: t('组件源码', 'React JSX'),
            filename: `${selected.icon.n}.tsx`,
            code: jsxCode,
            language: 'tsx',
          },
        ]}
      />
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] space-y-5 px-5 py-6 sm:px-8">
      <div className="space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
          <div className="relative w-52">
            <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
            <input
              type="text"
              value={localQuery}
              onChange={(e) => {
                setLocalQuery(e.target.value);
                setVisibleCount(120);
              }}
              placeholder={t('搜索图标...', 'Search icons...')}
              className="bg-muted/50 border-border/70 h-8 w-full rounded-full border pr-7 pl-8 text-xs outline-none"
            />
            {localQuery && (
              <button
                type="button"
                onClick={() => setLocalQuery('')}
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer"
              >
                <X className="size-3" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="bg-muted/40 flex items-center gap-1.5 rounded-full border border-border/60 px-3 py-1.5 text-xs">
              <span className="text-muted-foreground text-[11px]">{t('换色:', 'Color:')}</span>
              {COLOR_SWATCHES.map(([label, hex]) => (
                <button
                  key={label}
                  type="button"
                  title={getSwatchTitle(label)}
                  onClick={() => setIconColor(hex)}
                  className={cn(
                    'size-4 rounded-full border transition-transform hover:scale-110 cursor-pointer',
                    iconColor === hex
                      ? 'ring-2 ring-foreground ring-offset-1 ring-offset-background'
                      : 'border-border'
                  )}
                  style={{
                    background:
                      hex === 'currentColor' ? 'linear-gradient(135deg,#09090b 50%,#fafafa 50%)' : hex,
                  }}
                />
              ))}
            </div>

            <div className="bg-muted/40 flex items-center gap-1.5 rounded-full border border-border/60 px-3 py-1.5 text-[11px]">
              <span className="text-muted-foreground">{iconSize}px</span>
              <input
                type="range"
                min={16}
                max={36}
                step={2}
                value={iconSize}
                onChange={(e) => setIconSize(Number(e.target.value))}
                className="w-16 accent-foreground cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Unified Level-3 Library Switcher */}
        <HubFilterPills
          value={activePrefix}
          onChange={(prefix) => {
            setActivePrefix(prefix);
            setVisibleCount(120);
          }}
          items={[
            { id: 'all', label: t('全部', 'All'), count: manifest.totalBundled.toLocaleString() },
            ...manifest.libraries.map((lib) => ({
              id: lib.prefix,
              label: lib.name,
              count: lib.count,
            })),
          ]}
        />
      </div>

      {loadingLib && displayList.length === 0 ? (
        <div className="text-muted-foreground py-20 text-center text-xs">
          {t('正在载入图标库...', 'Loading icons...')}
        </div>
      ) : displayList.length === 0 ? (
        <div className="text-muted-foreground rounded-xl border border-dashed py-16 text-center text-sm">
          {t('未找到匹配的图标，请尝试其他关键词。', 'No matching icons found.')}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 xl:grid-cols-12">
            {displayList.slice(0, visibleCount).map(({ prefix, icon }) => (
              <button
                key={`${prefix}:${icon.n}`}
                type="button"
                onClick={() => setSelected({ prefix, icon })}
                title={`${prefix}:${icon.n}`}
                className="bg-card hover:border-foreground/35 hover:bg-accent/40 group relative flex flex-col items-center justify-center gap-2 rounded-xl border border-border/60 p-3 transition-all cursor-pointer"
              >
                <Code2 className="text-muted-foreground absolute top-1.5 right-1.5 size-3 opacity-35 transition-opacity group-hover:opacity-100" />
                <svg
                  width={iconSize}
                  height={iconSize}
                  viewBox={`0 0 ${icon.w} ${icon.h}`}
                  style={{ color: iconColor }}
                  className="shrink-0 transition-transform group-hover:scale-110"
                  dangerouslySetInnerHTML={{ __html: icon.b }}
                />
                <span className="text-muted-foreground w-full truncate text-center font-mono text-[10px]">
                  {icon.n}
                </span>
              </button>
            ))}
          </div>

          {displayList.length > visibleCount && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + 120)}
                className="border-border hover:bg-accent rounded-full border px-5 py-2 text-xs font-medium cursor-pointer"
              >
                {t(
                  `加载更多图标（当前 ${visibleCount} / ${displayList.length}）`,
                  `Load more (${visibleCount} / ${displayList.length})`
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
