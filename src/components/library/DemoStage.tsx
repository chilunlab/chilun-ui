import React, { Suspense, useMemo, useState } from 'react';
import { Maximize2, Minimize2, Moon, RotateCcw, Sun } from 'lucide-react';
import { DEMO_COMPONENTS } from '@/data/demo-registry';
import { ErrorBoundary } from '@/components/library/ErrorBoundary';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import type { CatalogComponent } from '@/types/catalog';

type StageTheme = 'auto' | 'dark' | 'light';

const SCROLL_DRIVEN_COMPONENTS = new Set([
  'text-reveal',
  'scroll-progress',
  'scroll-based-velocity',
]);

interface DemoStageProps {
  component: CatalogComponent;
  activeDemoName: string;
  onSelectDemo: (demoName: string) => void;
}

export function DemoStage({ component, activeDemoName, onSelectDemo }: DemoStageProps) {
  const { isEn, t } = useI18n();
  const [replayKey, setReplayKey] = useState(0);
  const [stageTheme, setStageTheme] = useState<StageTheme>('auto');
  const [isFullscreen, setIsFullscreen] = useState(false);

  const DemoComponent = useMemo(() => DEMO_COMPONENTS[activeDemoName], [activeDemoName]);
  const isScrollDriven = SCROLL_DRIVEN_COMPONENTS.has(component.id);

  const stageThemeClass =
    stageTheme === 'dark'
      ? 'dark bg-zinc-950 text-zinc-50'
      : stageTheme === 'light'
        ? 'bg-white text-zinc-950'
        : 'bg-background';

  const cycleStageTheme = () => {
    setStageTheme((prev) => (prev === 'auto' ? 'light' : prev === 'light' ? 'dark' : 'auto'));
  };

  const renderPreview = (fullscreen = false) => (
    <div
      className={cn(
        'preview-dots relative flex w-full items-center justify-center p-6 sm:p-10 transition-colors',
        stageThemeClass,
        fullscreen ? 'min-h-[calc(100vh-56px)]' : 'min-h-[380px]',
        isScrollDriven ? 'overflow-visible' : 'overflow-hidden'
      )}
    >
      {/* Floating minimal controls inside top-right corner */}
      {!fullscreen && (
        <div className="absolute top-3 right-3 z-20 flex items-center gap-1">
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
            className="bg-background/80 text-muted-foreground hover:text-foreground inline-flex size-7 items-center justify-center rounded-md border border-border/70 backdrop-blur-xs transition-colors cursor-pointer"
          >
            {stageTheme === 'light' ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => setReplayKey((k) => k + 1)}
            title={t('重播动画', 'Replay animation')}
            className="bg-background/80 text-muted-foreground hover:text-foreground inline-flex size-7 items-center justify-center rounded-md border border-border/70 backdrop-blur-xs transition-colors cursor-pointer"
          >
            <RotateCcw className="size-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsFullscreen(true)}
            title={t('全屏预览', 'Fullscreen preview')}
            className="bg-background/80 text-muted-foreground hover:text-foreground inline-flex size-7 items-center justify-center rounded-md border border-border/70 backdrop-blur-xs transition-colors cursor-pointer"
          >
            <Maximize2 className="size-3.5" />
          </button>
        </div>
      )}

      <ErrorBoundary
        resetKey={`${activeDemoName}-${replayKey}`}
        componentName={component.title}
      >
        {DemoComponent ? (
          <Suspense
            fallback={
              <div className="border-muted-foreground/30 border-t-foreground size-6 animate-spin rounded-full border-2" />
            }
          >
            <div
              key={`${activeDemoName}-${replayKey}`}
              className="flex w-full items-center justify-center"
            >
              <DemoComponent />
            </div>
          </Suspense>
        ) : (
          <div className="text-muted-foreground text-sm">
            {t(`未找到示例：${activeDemoName}`, `Demo not found: ${activeDemoName}`)}
          </div>
        )}
      </ErrorBoundary>
    </div>
  );

  return (
    <>
      <div className="space-y-3">
        {/* Clean variant selector (only when multiple demos exist) */}
        {component.demos.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {component.demos.map((demo, idx) => {
              const shortLabel = demo.title
                .replace(new RegExp(`^${component.title}\\s*`, 'i'), '')
                .replace(/^Demo\s*/i, '')
                .replace(/^—\s*/, '')
                .trim();
              const label = isEn
                ? !shortLabel || /^\d+$/.test(shortLabel)
                  ? `Demo ${shortLabel || idx + 1}`
                  : shortLabel
                : `示例 ${idx + 1}`;
              const active = demo.name === activeDemoName;
              return (
                <button
                  key={demo.name}
                  type="button"
                  onClick={() => onSelectDemo(demo.name)}
                  className={cn(
                    'rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? 'bg-muted text-foreground font-semibold'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/45'
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        <div className="overflow-hidden rounded-xl border border-border/70">
          {isScrollDriven && (
            <div className="text-muted-foreground border-b border-border/60 bg-muted/40 px-4 py-1.5 text-xs">
              {t(
                '提示：上下滚动当前页面以触发滚动特效。',
                'Tip: Scroll the page up or down to trigger this scroll effect.'
              )}
            </div>
          )}
          {renderPreview(false)}
        </div>
      </div>

      {/* Minimal Fullscreen Overlay */}
      {isFullscreen && (
        <div className="bg-background fixed inset-0 z-50 flex flex-col">
          <div className="flex h-14 shrink-0 items-center justify-between border-b border-border/60 px-5">
            <span className="text-sm font-medium">{isEn ? component.title : component.zhTitle}</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setReplayKey((k) => k + 1)}
                className="text-muted-foreground hover:text-foreground inline-flex h-8 items-center gap-1.5 rounded-md border px-2.5 text-xs cursor-pointer"
              >
                <RotateCcw className="size-3.5" />
                {t('重播', 'Replay')}
              </button>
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
          <div className="flex-1 overflow-auto">{renderPreview(true)}</div>
        </div>
      )}
    </>
  );
}
