import React, { useCallback, useEffect, useRef } from 'react';
import { Moon, Sun } from 'lucide-react';
import { flushSync } from 'react-dom';
import { cn } from '@/lib/utils';

interface CircleThemeTogglerProps extends React.ComponentPropsWithoutRef<'button'> {
  theme: 'light' | 'dark';
  onThemeChange: (nextTheme: 'light' | 'dark') => void;
  /** Transition duration in ms (default 500) */
  duration?: number;
}

/**
 * Circle-only View Transitions API theme toggler.
 * Expands a crisp circular clip-path from the button's exact center to the farthest viewport corner,
 * using percentage coordinates so fractional DPI scaling (e.g. Windows 125%/150%) aligns accurately.
 */
export function CircleThemeToggler({
  theme,
  onThemeChange,
  duration = 500,
  className,
  onClick,
  ...props
}: CircleThemeTogglerProps) {
  const isDark = theme === 'dark';
  const buttonRef = useRef<HTMLButtonElement>(null);
  const isTransitioningRef = useRef(false);
  const activeAnimRef = useRef<Animation | null>(null);

  const cancelAnim = useCallback(() => {
    activeAnimRef.current?.cancel();
    activeAnimRef.current = null;
  }, []);

  useEffect(() => {
    return () => {
      cancelAnim();
      if (!isTransitioningRef.current) return;
      isTransitioningRef.current = false;
      const root = document.documentElement;
      if (root.dataset.chilunThemeVt !== 'active') return;
      delete root.dataset.chilunThemeVt;
      root.style.removeProperty('--chilun-theme-toggle-vt-duration');
      root.style.removeProperty('--chilun-theme-vt-clip-from');
    };
  }, [cancelAnim]);

  const toggleTheme = useCallback(() => {
    const button = buttonRef.current;
    if (
      !button ||
      isTransitioningRef.current ||
      document.documentElement.dataset.chilunThemeVt === 'active'
    ) {
      return;
    }

    let applied = false;
    const nextIsDark = !isDark;
    const applyTheme = () => {
      if (applied) return;
      applied = true;
      document.documentElement.classList.toggle('dark', nextIsDark);
      onThemeChange(nextIsDark ? 'dark' : 'light');
    };

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    if (
      prefersReducedMotion ||
      typeof document.startViewTransition !== 'function' ||
      viewportWidth <= 0 ||
      viewportHeight <= 0
    ) {
      applyTheme();
      return;
    }

    const { top, left, width, height } = button.getBoundingClientRect();
    const cx = left + width / 2;
    const cy = top + height / 2;

    const maxRadius = Math.hypot(
      Math.max(cx, viewportWidth - cx),
      Math.max(cy, viewportHeight - cy)
    );

    const cxPct = `${(cx / viewportWidth) * 100}%`;
    const cyPct = `${(cy / viewportHeight) * 100}%`;
    // circle() percentage radius resolves against hypot(w, h) / sqrt(2) of the snapshot box
    const radiusPct = `${(maxRadius / (Math.hypot(viewportWidth, viewportHeight) / Math.SQRT2)) * 100}%`;

    const clipPath: [string, string] = [
      `circle(0% at ${cxPct} ${cyPct})`,
      `circle(${radiusPct} at ${cxPct} ${cyPct})`,
    ];

    const root = document.documentElement;
    root.dataset.chilunThemeVt = 'active';
    root.style.setProperty('--chilun-theme-toggle-vt-duration', `${duration}ms`);
    root.style.setProperty('--chilun-theme-vt-clip-from', clipPath[0]);

    const cleanup = () => {
      isTransitioningRef.current = false;
      delete root.dataset.chilunThemeVt;
      root.style.removeProperty('--chilun-theme-toggle-vt-duration');
      root.style.removeProperty('--chilun-theme-vt-clip-from');
      cancelAnim();
    };

    isTransitioningRef.current = true;
    let transition: ReturnType<Document['startViewTransition']>;
    try {
      transition = document.startViewTransition(() => {
        flushSync(applyTheme);
      });
    } catch {
      cleanup();
      applyTheme();
      return;
    }

    if (typeof transition?.finished?.finally === 'function') {
      transition.finished.finally(cleanup).catch(() => {});
    } else {
      cleanup();
    }

    if (transition?.ready && typeof transition.ready.then === 'function') {
      transition.ready
        .then(() => {
          if (!isTransitioningRef.current) return;
          activeAnimRef.current = document.documentElement.animate(
            { clipPath },
            {
              duration,
              easing: 'cubic-bezier(0.4, 0, 0.2, 1)',
              fill: 'forwards',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        })
        .catch(() => {});
    }
  }, [isDark, duration, onThemeChange, cancelAnim]);

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      if (event.defaultPrevented) return;
      toggleTheme();
    },
    [onClick, toggleTheme]
  );

  return (
    <button
      ref={buttonRef}
      type="button"
      aria-label="切换深色/浅色主题"
      aria-pressed={isDark}
      onClick={handleClick}
      className={cn(className)}
      {...props}
    >
      {isDark ? <Sun className="size-3.5" aria-hidden="true" /> : <Moon className="size-3.5" aria-hidden="true" />}
    </button>
  );
}
