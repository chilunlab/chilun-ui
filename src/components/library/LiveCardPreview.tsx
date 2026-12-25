import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { DEMO_COMPONENTS } from '@/data/demo-registry';
import { ErrorBoundary } from '@/components/library/ErrorBoundary';
import type { CatalogComponent } from '@/types/catalog';

interface PreviewLayout {
  demoName?: string;
  scale: number;
  stageWidth?: number;
  stageHeight?: number;
  fill?: boolean;
}

/**
 * Per-component optimal thumbnail scale so every live effect fits cleanly
 * inside a uniform 240px-tall minimalist card without clipping or overflow.
 */
const PREVIEW_LAYOUTS: Record<string, PreviewLayout> = {
  // Compact natural items (buttons, short text effects, small widgets)
  'rainbow-button': { scale: 0.95 },
  'shimmer-button': { scale: 0.9 },
  'ripple-button': { scale: 0.95 },
  'ripple-button-shader': { scale: 0.95 },
  'shiny-button': { scale: 0.95 },
  'pulsating-button': { scale: 0.95 },
  'interactive-hover-button': { scale: 0.95 },
  'cool-mode': { scale: 0.95 },
  'animated-theme-toggler': { scale: 1.1 },
  'avatar-circles': { scale: 0.95 },
  'animated-circular-progress-bar': { scale: 0.88 },
  'dock': { demoName: 'dock-demo-2', scale: 0.96 },
  'pointer': { scale: 0.68, stageWidth: 520 },

  // Text animations
  'text-animate': { scale: 0.85 },
  'typing-animation': { scale: 0.78 },
  'line-shadow-text': { scale: 0.45, stageWidth: 620 },
  'aurora-text': { scale: 0.56, stageWidth: 580 },
  'video-text': { scale: 0.75, stageWidth: 480, stageHeight: 220 },
  'number-ticker': { scale: 0.75 },
  'animated-shiny-text': { scale: 0.88 },
  'animated-gradient-text': { scale: 0.92 },
  'dia-text-reveal': { scale: 0.72, stageWidth: 520 },
  'hyper-text': { scale: 0.85 },
  'word-rotate': { scale: 0.8 },
  'scroll-based-velocity': { scale: 0.42, stageWidth: 760 },
  'sparkles-text': { scale: 0.56, stageWidth: 540 },
  'morphing-text': { scale: 0.55, stageWidth: 560 },
  'spinning-text': { scale: 0.88 },
  'highlighter': { scale: 1 },
  'text-3d-flip': { scale: 0.78, stageWidth: 480 },
  'comic-text': { scale: 0.55, stageWidth: 520 },
  'kinetic-text': { scale: 0.62, stageWidth: 520 },
  'blur-fade': { demoName: 'blur-fade-text-demo', scale: 0.68, stageWidth: 520 },

  // Cards & medium containers
  'marquee': { scale: 0.56, fill: true },
  'terminal': { scale: 0.56, stageWidth: 540 },
  'hero-video-dialog': { scale: 0.48, stageWidth: 640 },
  'bento-grid': { scale: 0.3, stageWidth: 960, stageHeight: 620 },
  'animated-list': { scale: 0.48, stageWidth: 520, stageHeight: 460 },
  'globe': { scale: 0.56, stageWidth: 560, stageHeight: 420 },
  'tweet-card': { scale: 0.52, stageWidth: 540 },
  'client-tweet-card': { scale: 0.52, stageWidth: 540 },
  'orbiting-circles': { scale: 0.46, stageWidth: 580, stageHeight: 480 },
  'icon-cloud': { scale: 0.58, stageWidth: 440, stageHeight: 380 },
  'lens': { scale: 0.48, stageWidth: 480 },
  'progressive-blur': { scale: 0.55, stageWidth: 480, stageHeight: 380 },
  'dotted-map': { scale: 0.52, fill: true },
  'animated-beam': { scale: 0.68, stageWidth: 520 },
  'border-beam': { scale: 0.52, stageWidth: 420 },
  'shine-border': { scale: 0.52, stageWidth: 420 },
  'chilun-card': { scale: 0.52, stageWidth: 420 },
  'glare-hover': { scale: 0.43, stageWidth: 420 },
  'file-tree': { scale: 0.68, stageWidth: 380 },
  'code-comparison': { scale: 0.42, stageWidth: 820 },
  'neon-gradient-card': { scale: 0.56, stageWidth: 440 },
  'pixel-image': { scale: 0.5, stageWidth: 480 },
  'warp-background': { scale: 0.56, stageWidth: 560 },
  'backlight': { scale: 0.56, stageWidth: 520 },

  // Device Mocks
  'safari': { scale: 0.27, stageWidth: 1203 },
  'iphone': { scale: 0.23, stageWidth: 434 },
  'android': { scale: 0.23, stageWidth: 434 },

  // Full 500px backgrounds & canvas effects (edge-to-edge fill!)
  'meteors': { scale: 0.54, fill: true },
  'confetti': { scale: 0.54, fill: true },
  'particles': { scale: 0.54, fill: true },
  'flickering-grid': { scale: 0.75, fill: true },
  'animated-grid-pattern': { scale: 0.54, fill: true },
  'retro-grid': { scale: 0.54, fill: true },
  'ripple': { scale: 0.54, fill: true },
  'dot-pattern': { scale: 0.54, fill: true },
  'grid-pattern': { scale: 0.54, fill: true },
  'hexagon-pattern': { scale: 0.54, fill: true },
  'striped-pattern': { scale: 0.54, fill: true },
  'interactive-grid-pattern': { scale: 0.54, fill: true },
  'light-rays': { scale: 0.54, fill: true },
  'noise-texture': { scale: 0.54, fill: true },
  'floating-3d-particles': { scale: 0.54, fill: true },
  'dither': { scale: 0.54, fill: true },
  'glyph-matrix': { scale: 0.6, fill: true },
  // 20 new MIT effects (total 100!)
  'magnetic': { scale: 0.95 },
  'tilt': { scale: 0.78 },
  'glow-effect': { scale: 0.95 },
  'spotlight': { scale: 0.85 },
  'image-comparison': { scale: 0.72, stageWidth: 460 },
  'animated-background': { scale: 0.86 },
  'text-shimmer-wave': { scale: 0.95 },
  'text-roll': { scale: 0.88 },
  'text-loop': { scale: 0.9 },
  'cosmic-button': { scale: 0.95 },
  'neumorph-button': { scale: 0.85, stageWidth: 420 },
  'copy-button': { scale: 0.95 },
  'texture-card': { scale: 0.82 },
  'shift-card': { scale: 0.66, stageWidth: 360 },
  'dynamic-island': { scale: 0.68, stageWidth: 480 },
  'distorted-glass': { scale: 0.85 },
  'lightboard': { scale: 0.76, stageWidth: 440 },
  'grid-beam': { scale: 0.56, fill: true },
  'bg-animated-gradient': { scale: 0.56, fill: true },
  'squiggle-arrow': { scale: 0.88 },
  // 20 wave-2 MIT effects (total 120!)
  'border-trail': { scale: 0.9 },
  'text-scramble': { scale: 0.9 },
  'animated-number': { scale: 0.95 },
  'motion-accordion': { scale: 0.82 },
  'disclosure': { scale: 0.84 },
  'texture-button': { scale: 0.88, stageWidth: 420 },
  'bg-animate-button': { scale: 0.88, stageWidth: 420 },
  'gradient-heading': { scale: 0.72, stageWidth: 520 },
  'neumorph-eyebrow': { scale: 0.92, stageWidth: 420 },
  'organic-button': { scale: 0.95 },
  'shadow-card': { scale: 0.85 },
  'speech-bubble': { scale: 0.85, stageWidth: 400 },
  'mock-browser-window': { scale: 0.7, stageWidth: 480 },
  'mac-screen': { scale: 0.45, stageWidth: 620 },
  'merging-bubbles': { scale: 0.92 },
  'stripe-bg-guides': { scale: 0.56, fill: true },
  'timer': { scale: 0.95 },
  'rolling-number': { scale: 0.95 },
  'multi-typewriter': { scale: 0.88, stageWidth: 460 },
  'canvas-fractal-grid': { scale: 0.56, fill: true },
  // 50 wave-3 real live MIT React animations (total 170!)
  'blurry-blob': { scale: 0.9, fill: true },
  'moving-gradient': { scale: 0.88 },
  'arrow-button': { scale: 0.95 },
  'get-started-button': { scale: 0.95 },
  'icon-ripple': { scale: 0.95 },
  'shining-button': { scale: 0.95 },
  'slide-arrow-button': { scale: 0.95 },
  'status-button': { scale: 0.95 },
  'work-button': { scale: 0.95 },
  'glow-button': { scale: 0.95 },
  'card-spread': { scale: 0.58, stageWidth: 420 },
  'glowing-card': { scale: 0.54, stageWidth: 420 },
  'led-board': { scale: 0.72, stageWidth: 420 },
  'swap-text-card': { scale: 0.66, stageWidth: 400 },
  'tilted-card': { scale: 0.85 },
  'bar-chart': { scale: 0.86, stageWidth: 360 },
  'donut-chart': { scale: 0.95 },
  'gauge-chart': { scale: 0.95 },
  'progress-bar': { scale: 0.9 },
  'menu-animation': { scale: 0.88 },
  'ring-spinner': { scale: 1 },
  'nav-tabs': { scale: 0.95 },
  'bold-copy': { scale: 0.8 },
  'anim-counter': { scale: 0.95 },
  'cycle-text': { scale: 0.92 },
  'double-underline': { scale: 0.95 },
  'gibberish-text': { scale: 0.95 },
  'jitter-text': { scale: 0.95 },
  'mirror-text': { scale: 0.9 },
  'split-text': { scale: 0.72, stageWidth: 500 },
  'staggered-letter': { scale: 0.95 },
  'swap-text': { scale: 0.95 },
  'text-border-animation': { scale: 0.95 },
  'text-flip': { scale: 0.9 },
  'typing-text': { scale: 0.92 },
  'wave-reveal': { scale: 0.9 },
  'ai-text-loading': { scale: 0.95 },
  'orbital-loader': { scale: 0.85 },
  'split-flap-text': { scale: 0.65, stageWidth: 520 },
  'text-morph': { scale: 0.95 },
  'text-shimmer': { scale: 0.95 },
  'battery-widget': { scale: 0.86 },
  'delivery-card': { scale: 0.82 },
  'flight-widget': { scale: 0.82 },
  'security-alert': { scale: 0.82 },
  'storage-status': { scale: 0.82 },
  'study-timer': { scale: 0.82 },
  'vpn-widget': { scale: 0.82 },
  'water-tracker': { scale: 0.82 },
  'weekly-progress': { scale: 0.82 },
};

/**
 * Isolated card previews ONLY for the 3 components that hijack global viewport state
 * (document.body cursor, fixed window scroll bar, or 200vh scroll page).
 * Clicking into their detail page still runs the real Chilun UI component.
 */
function SafeSpecialCardPreview({ id }: { id: string }) {
  if (id === 'smooth-cursor') {
    return (
      <div className="relative flex size-full flex-col items-center justify-center gap-2 select-none">
        <div
          className="pointer-events-none"
          style={{ animation: 'card-cursor-glide 3.2s cubic-bezier(0.22, 1, 0.36, 1) infinite' }}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
            <path
              d="M5.5 3.21V20.8c0 .45.54.67.85.35l4.86-4.86a.5.5 0 0 1 .35-.15h6.87a.5.5 0 0 0 .35-.85L6.35 2.86a.5.5 0 0 0-.85.35Z"
              className="fill-foreground stroke-background"
              strokeWidth="1.5"
            />
          </svg>
        </div>
        <span className="text-muted-foreground text-xs">物理弹簧平滑光标 · 点击进入体验</span>
      </div>
    );
  }

  if (id === 'scroll-progress') {
    return (
      <div className="bg-background relative mx-auto flex h-32 w-64 flex-col justify-between overflow-hidden rounded-lg border p-4 shadow-xs">
        <div
          className="absolute inset-x-0 top-0 h-[3px] origin-left bg-gradient-to-r from-[#A97CF8] via-[#F38CB8] to-[#FDCC92]"
          style={{ animation: 'card-scroll-bar 3.4s ease-in-out infinite' }}
        />
        <div className="space-y-2 pt-2">
          <div className="bg-muted h-2.5 w-3/4 rounded-full" />
          <div className="bg-muted h-2 w-full rounded-full" />
          <div className="bg-muted h-2 w-5/6 rounded-full" />
        </div>
        <span className="text-muted-foreground text-[11px]">顶部滚动进度条</span>
      </div>
    );
  }

  if (id === 'text-reveal') {
    const words = ['Chilun', 'UI', 'will', 'change', 'the', 'way', 'you', 'design.'];
    return (
      <div className="flex max-w-[260px] flex-wrap justify-center gap-x-1.5 gap-y-1 px-4 text-center text-xl font-bold tracking-tight">
        {words.map((word, idx) => (
          <span
            key={idx}
            style={{
              animation: 'card-word-reveal 3.6s ease-in-out infinite',
              animationDelay: `${idx * 0.22}s`,
            }}
          >
            {word}
          </span>
        ))}
      </div>
    );
  }

  return null;
}

interface LiveCardPreviewProps {
  component: CatalogComponent;
  replayKey: number;
}

export function LiveCardPreview({ component, replayKey }: LiveCardPreviewProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  // Mount only when near/in viewport to keep 60fps & protect WebGL context limits
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      { rootMargin: '180px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const layout = PREVIEW_LAYOUTS[component.id] || { scale: 0.72, stageWidth: 520 };
  const targetDemoName = layout.demoName || component.demos[0]?.name || '';
  const DemoComponent = useMemo(() => DEMO_COMPONENTS[targetDemoName], [targetDemoName]);

  const isGlobalSideEffect =
    component.id === 'smooth-cursor' ||
    component.id === 'scroll-progress' ||
    component.id === 'text-reveal';

  return (
    <div
      ref={hostRef}
      className="relative flex h-[240px] w-full items-center justify-center overflow-hidden bg-background/60"
    >
      {!isVisible ? (
        <div className="flex flex-col items-center gap-1.5 opacity-40">
          <div className="bg-muted size-6 rounded-full" />
        </div>
      ) : isGlobalSideEffect ? (
        <SafeSpecialCardPreview id={component.id} />
      ) : DemoComponent ? (
        <ErrorBoundary resetKey={`${component.id}-${replayKey}`} componentName={component.title}>
          <Suspense
            fallback={
              <div className="border-muted-foreground/30 border-t-foreground size-5 animate-spin rounded-full border-2" />
            }
          >
            <div
              key={`${targetDemoName}-${replayKey}`}
              className={
                layout.fill
                  ? 'flex items-center justify-center [&>div]:size-full [&>div]:rounded-none [&>div]:border-0'
                  : 'flex items-center justify-center'
              }
              style={{
                width: layout.fill
                  ? `${(100 / layout.scale).toFixed(2)}%`
                  : layout.stageWidth
                    ? `${layout.stageWidth}px`
                    : '100%',
                height: layout.fill
                  ? `${(100 / layout.scale).toFixed(2)}%`
                  : layout.stageHeight
                    ? `${layout.stageHeight}px`
                    : undefined,
                transform: layout.scale !== 1 ? `scale(${layout.scale})` : undefined,
                transformOrigin: 'center center',
                flexShrink: 0,
              }}
            >
              <div
                className={
                  layout.fill
                    ? 'flex size-full items-center justify-center [&>*]:size-full [&>*]:rounded-none [&>*]:border-0'
                    : 'flex w-full items-center justify-center px-3 [&>*]:max-w-full'
                }
              >
                <DemoComponent />
              </div>
            </div>
          </Suspense>
        </ErrorBoundary>
      ) : (
        <span className="text-muted-foreground text-xs">{component.title}</span>
      )}
    </div>
  );
}
