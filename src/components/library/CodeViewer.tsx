import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, WrapText } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

type ShikiHighlighter = Awaited<ReturnType<typeof import('shiki')['createHighlighter']>>;

let highlighterPromise: Promise<ShikiHighlighter> | null = null;

function getHighlighter() {
  if (!highlighterPromise) {
    highlighterPromise = import('shiki').then(({ createHighlighter }) =>
      createHighlighter({
        themes: ['github-dark-default', 'github-light-default'],
        langs: ['tsx', 'typescript', 'css', 'bash', 'json', 'html', 'markdown'],
      })
    );
  }
  return highlighterPromise;
}

export type CodeLanguage = 'tsx' | 'typescript' | 'css' | 'bash' | 'json' | 'html' | 'markdown';

interface CodeViewerProps {
  code: string;
  filename: string;
  language?: CodeLanguage;
  maxHeightClass?: string;
}

export function CodeViewer({
  code,
  filename,
  language = 'tsx',
  maxHeightClass = 'max-h-[560px]',
}: CodeViewerProps) {
  const { resolvedTheme } = useTheme();
  const { t } = useI18n();
  const [highlightedHtml, setHighlightedHtml] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [wrapLines, setWrapLines] = useState(false);

  const lineCount = useMemo(() => code.split('\n').length, [code]);

  useEffect(() => {
    let active = true;
    const theme = resolvedTheme === 'light' ? 'github-light-default' : 'github-dark-default';
    getHighlighter()
      .then((hl) => {
        if (!active) return;
        const html = hl.codeToHtml(code, { lang: language, theme });
        setHighlightedHtml(html);
      })
      .catch(() => {
        if (active) setHighlightedHtml(null);
      });
    return () => {
      active = false;
    };
  }, [code, language, resolvedTheme]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback for non-secure context
      const ta = document.createElement('textarea');
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-card overflow-hidden rounded-xl border shadow-xs">
      <div className="bg-muted/50 flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs">
          <FileCode2 className="text-muted-foreground size-4" />
          <span className="font-mono font-medium">{filename}</span>
          <span className="bg-secondary text-muted-foreground rounded px-1.5 py-0.5 font-mono text-[10px] uppercase">
            {language}
          </span>
          <span className="text-muted-foreground text-[11px]">
            {lineCount} {t('行', 'lines')}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setWrapLines((w) => !w)}
            title={t('自动换行', 'Toggle word wrap')}
            className={cn(
              'inline-flex h-7 items-center gap-1 rounded-md border px-2 text-xs transition-colors cursor-pointer',
              wrapLines
                ? 'border-primary/40 bg-primary/10 text-primary'
                : 'border-transparent hover:bg-accent text-muted-foreground hover:text-foreground'
            )}
          >
            <WrapText className="size-3.5" />
            <span className="hidden sm:inline">{t('换行', 'Wrap')}</span>
          </button>

          <button
            type="button"
            onClick={handleDownload}
            title={t('下载源码文件', 'Download file')}
            className="text-muted-foreground hover:text-foreground hover:bg-accent inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs transition-colors cursor-pointer"
          >
            <Download className="size-3.5" />
            <span className="hidden sm:inline">{t('下载', 'Download')}</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className={cn(
              'inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-all cursor-pointer',
              copied
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-500'
                : 'bg-background hover:bg-accent text-foreground'
            )}
          >
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            {copied ? t('已复制', 'Copied') : t('复制代码', 'Copy')}
          </button>
        </div>
      </div>

      <div
        className={cn(
          'overflow-auto font-mono text-[13px] leading-relaxed',
          maxHeightClass,
          wrapLines && '[&_pre]:whitespace-pre-wrap [&_code]:break-words'
        )}
      >
        {highlightedHtml ? (
          <div
            className="[&_pre]:!m-0 [&_pre]:min-w-full [&_pre]:!bg-transparent [&_pre]:p-4 [&_code]:font-mono"
            dangerouslySetInnerHTML={{ __html: highlightedHtml }}
          />
        ) : (
          <pre className="m-0 p-4 font-mono text-[13px] leading-relaxed">
            <code>{code}</code>
          </pre>
        )}
      </div>
    </div>
  );
}
