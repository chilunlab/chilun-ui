import React, { useEffect, useRef } from 'react';

interface ShadowPreviewProps {
  html: string;
  css: string;
  scale?: number;
  fillMode?: boolean;
  className?: string;
}

/**
 * Renders pure HTML + CSS assets inside an isolated Shadow DOM root.
 * Zero style leakage, instant render (<1ms), preserves real :hover/:checked/@keyframes interactivity.
 */
export const ShadowPreview: React.FC<ShadowPreviewProps> = ({
  html,
  css,
  scale = 1,
  fillMode = false,
  className = '',
}) => {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const shadow = host.shadowRoot || host.attachShadow({ mode: 'open' });

    const baseReset = fillMode
      ? `
        :host { display: block; width: 100%; height: 100%; overflow: hidden; }
        *, *::before, *::after { box-sizing: border-box; }
        .cl-stage-root { width: 100%; height: 100%; position: relative; overflow: hidden; }
        .cl-stage-root > * { width: 100% !important; height: 100% !important; min-height: 100%; }
      `
      : `
        :host { display: block; width: 100%; height: 100%; overflow: hidden; }
        *, *::before, *::after { box-sizing: border-box; }
        .cl-stage-root {
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
          font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        }
        .cl-stage-inner {
          display: flex;
          align-items: center;
          justify-content: center;
          transform: scale(${scale});
          transform-origin: center center;
        }
      `;

    shadow.innerHTML = `<style>${baseReset}\n${css}</style><div class="cl-stage-root">${
      fillMode ? html : `<div class="cl-stage-inner">${html}</div>`
    }</div>`;

    const preventNav = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('a')) {
        e.preventDefault();
      }
    };
    const preventSubmit = (e: Event) => {
      e.preventDefault();
    };

    shadow.addEventListener('click', preventNav);
    shadow.addEventListener('submit', preventSubmit);
    return () => {
      shadow.removeEventListener('click', preventNav);
      shadow.removeEventListener('submit', preventSubmit);
    };
  }, [html, css, scale, fillMode]);

  return <div ref={hostRef} className={className} style={{ width: '100%', height: '100%' }} />;
};
