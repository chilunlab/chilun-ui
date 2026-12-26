import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Briefcase, Coffee, KeyRound, LogOut, Search, Star, User, X } from 'lucide-react';
import { useTheme } from 'next-themes';
import catalogRaw from '@/data/catalog-index.json';
import { GalleryView, type UnifiedLibraryMode } from '@/components/library/GalleryView';
import { CircleThemeToggler } from '@/components/library/CircleThemeToggler';
import { useAuth } from '@/lib/auth';
import { useI18n } from '@/lib/i18n';
import { useSponsor } from '@/lib/sponsor';
import { trackAnalyticsEvent } from '@/lib/analytics';
import { cn } from '@/lib/utils';
import type { CatalogData } from '@/types/catalog';

const ComponentStudio = lazy(() =>
  import('@/components/library/ComponentStudio').then((m) => ({ default: m.ComponentStudio }))
);
const LoginPage = lazy(() =>
  import('@/components/library/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const PatternsHub = lazy(() => import('@/components/library/PatternsHub'));
const ColorsHub = lazy(() => import('@/components/library/ColorsHub'));
const IconsHub = lazy(() => import('@/components/library/IconsHub'));
const FontsHub = lazy(() => import('@/components/library/FontsHub'));
const IllustrationsHub = lazy(() => import('@/components/library/IllustrationsHub'));

const catalog = catalogRaw as CatalogData;
const FAVORITES_KEY = 'chilun-ui-favorites';

type HubSection = 'components' | 'patterns' | 'colors' | 'icons' | 'fonts' | 'illustrations' | 'login';

const NAV_TABS: { id: Exclude<HubSection, 'login'>; zh: string; en: string }[] = [
  { id: 'components', zh: '交互组件', en: 'Components' },
  { id: 'patterns', zh: '界面规范', en: 'Patterns' },
  { id: 'colors', zh: '色彩方案', en: 'Colors' },
  { id: 'icons', zh: '矢量图标', en: 'Icons' },
  { id: 'fonts', zh: '字体排版', en: 'Typography' },
  { id: 'illustrations', zh: '插画纹理', en: 'Graphics' },
];

interface RouteState {
  section: HubSection;
  effectId: string | null;
}

function parseRoute(): RouteState {
  const hash = window.location.hash;
  if (hash === '#/login') return { section: 'login', effectId: null };
  const effectMatch = hash.match(/^#\/effect\/([a-z0-9-]+)$/);
  if (effectMatch) return { section: 'components', effectId: effectMatch[1] };
  const secMatch = hash.match(/^#\/(patterns|colors|icons|fonts|illustrations)$/);
  if (secMatch) return { section: secMatch[1] as HubSection, effectId: null };
  return { section: 'components', effectId: null };
}

function getInitialLibraryMode(): UnifiedLibraryMode {
  return window.location.hash === '#/components' ? 'standard' : 'react';
}

/** Crisp geometric Gear (齿轮) brand mark for 齿轮科技 / Chilun UI */
function ChilunLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={cn('size-5', className)} aria-hidden="true">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        fill="currentColor"
        d="M10.4 2.2a1.6 1.6 0 0 1 3.2 0l.22 1.65a7.8 7.8 0 0 1 1.98.82l1.33-1.01a1.6 1.6 0 0 1 2.26 2.26l-1.01 1.33c.36.62.64 1.28.82 1.98l1.65.22a1.6 1.6 0 0 1 0 3.2l-1.65.22a7.8 7.8 0 0 1-.82 1.98l1.01 1.33a1.6 1.6 0 0 1-2.26 2.26l-1.33-1.01a7.8 7.8 0 0 1-1.98.82l-.22 1.65a1.6 1.6 0 0 1-3.2 0l-.22-1.65a7.8 7.8 0 0 1-1.98-.82l-1.33 1.01a1.6 1.6 0 0 1-2.26-2.26l1.01-1.33a7.8 7.8 0 0 1-.82-1.98l-1.65-.22a1.6 1.6 0 0 1 0-3.2l1.65-.22c.18-.7.46-1.36.82-1.98L4.61 5.92a1.6 1.6 0 0 1 2.26-2.26l1.33 1.01c.62-.36 1.28-.64 1.98-.82L10.4 2.2ZM12 8.75a3.25 3.25 0 1 0 0 6.5 3.25 3.25 0 0 0 0-6.5Z"
      />
    </svg>
  );
}

export default function App() {
  const { resolvedTheme, setTheme } = useTheme();
  const { locale, toggleLocale, t } = useI18n();
  const { user, isAuthenticated, isPro, returnHash, openLogin, logout } = useAuth();
  const { openSponsor } = useSponsor();
  const [route, setRoute] = useState<RouteState>(() => parseRoute());
  const [libraryMode, setLibraryMode] = useState<UnifiedLibraryMode>(() => getInitialLibraryMode());
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [onlyFavorites, setOnlyFavorites] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');
  const [navResetKey, setNavResetKey] = useState<number>(0);
  const [accountMenuOpen, setAccountMenuOpen] = useState<boolean>(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!accountMenuOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (accountMenuRef.current && !accountMenuRef.current.contains(e.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [accountMenuOpen]);

  const [favorites, setFavorites] = useState<Set<string>>(() => {
    try {
      const raw = window.localStorage.getItem(FAVORITES_KEY);
      if (raw) return new Set(JSON.parse(raw) as string[]);
    } catch {
      // ignore
    }
    return new Set(['border-beam', 'chilun-card', 'aurora-text', 'shimmer-button', 'globe']);
  });

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseRoute());
      if (window.location.hash === '#/components') {
        setLibraryMode('standard');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    trackAnalyticsEvent({
      eventType: route.effectId ? 'effect_view' : 'pageview',
      section: route.section,
      targetId: route.effectId,
      locale,
    });
  }, [route.section, route.effectId, locale]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === 'k' && (e.ctrlKey || e.metaKey)) ||
        (e.key === '/' &&
          document.activeElement?.tagName !== 'INPUT' &&
          document.activeElement?.tagName !== 'TEXTAREA')
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navigateSection = useCallback((section: HubSection) => {
    setRoute({ section, effectId: null });
    setOnlyFavorites(false);
    setNavResetKey((k) => k + 1);
    window.location.hash = section === 'components' ? '' : `#/${section}`;
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const selectComponent = useCallback((id: string) => {
    setRoute({ section: 'components', effectId: id });
    window.location.hash = `#/effect/${id}`;
  }, []);

  const selectOverview = useCallback((category = 'all', onlyFav = false) => {
    setRoute({ section: 'components', effectId: null });
    if (onlyFav) setLibraryMode('react');
    setActiveCategory(category);
    setOnlyFavorites(onlyFav);
    setNavResetKey((k) => k + 1);
    if (window.location.hash) window.location.hash = '';
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const exitLogin = useCallback(() => {
    const target = returnHash && returnHash !== '#/login' ? returnHash : '';
    window.location.hash = target;
    setRoute(parseRoute());
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [returnHash]);

  const toggleFavorite = useCallback((id: string) => {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      try {
        window.localStorage.setItem(FAVORITES_KEY, JSON.stringify([...next]));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const selectedComponent = useMemo(
    () => (route.effectId ? catalog.components.find((c) => c.id === route.effectId) || null : null),
    [route.effectId]
  );

  const selectedCategory = useMemo(
    () =>
      selectedComponent
        ? catalog.categories.find((cat) => cat.id === selectedComponent.category)
        : undefined,
    [selectedComponent]
  );

  return (
    <div className="bg-background text-foreground flex min-h-screen w-full flex-col">
      {/* Minimalist 6-Hub Header */}
      <header className="bg-background/85 sticky top-0 z-40 border-b border-border/60 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-8">
          <button
            type="button"
            onClick={() => selectOverview('all', false)}
            className="group flex shrink-0 items-center gap-2 cursor-pointer"
          >
            <ChilunLogo className="text-foreground transition-transform duration-500 group-hover:rotate-90" />
            <span className="text-sm font-semibold tracking-tight">
              {t('齿轮组件库', 'Chilun UI')}
            </span>
            <span className="bg-muted text-muted-foreground hidden rounded-full px-2 py-0.5 text-[10px] font-medium xl:inline">
              {t('齿轮科技', 'Chilun Tech')}
            </span>
          </button>

          {/* 6 Main Tabs */}
          <nav className="hidden items-center gap-0.5 lg:flex">
            {NAV_TABS.map((tab) => {
              const active =
                route.section === tab.id && !(tab.id === 'components' && onlyFavorites);
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => navigateSection(tab.id)}
                  className={cn(
                    'rounded-full px-3.5 py-1 text-xs font-medium transition-colors cursor-pointer',
                    active
                      ? 'bg-foreground text-background'
                      : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                  )}
                >
                  {locale === 'en' ? tab.en : tab.zh}
                </button>
              );
            })}
          </nav>

          {/* Search + Language + Favorites + Theme */}
          <div className="flex shrink-0 items-center gap-1.5">
            <div className="relative w-36 sm:w-52">
              <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setNavResetKey((k) => k + 1);
                  if (route.effectId) setRoute({ section: 'components', effectId: null });
                }}
                placeholder={t('全局搜索素材...', 'Search assets...')}
                className="bg-muted/50 placeholder:text-muted-foreground focus:bg-background h-8 w-full rounded-full border border-border/70 pr-7 pl-8 text-xs outline-none transition-colors"
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="text-muted-foreground hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer"
                >
                  <X className="size-3.5" />
                </button>
              ) : (
                <kbd className="text-muted-foreground pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 rounded border border-border/70 px-1 font-mono text-[10px] sm:inline">
                  /
                </kbd>
              )}
            </div>

            <button
              type="button"
              onClick={toggleLocale}
              aria-label={t('切换为英文界面', 'Switch to Chinese')}
              title={t('切换为英文', 'Switch to Chinese')}
              className="text-muted-foreground hover:text-foreground hover:bg-accent inline-flex size-8 items-center justify-center rounded-full border border-border/70 text-[11px] font-semibold tracking-tight transition-colors cursor-pointer"
            >
              {locale === 'zh' ? 'EN' : '中'}
            </button>

            <button
              type="button"
              onClick={() => selectOverview('all', !onlyFavorites)}
              title={t('我的收藏', 'Favorites')}
              className={cn(
                'inline-flex size-8 items-center justify-center rounded-full border border-border/70 transition-colors cursor-pointer',
                route.section === 'components' && !route.effectId && onlyFavorites
                  ? 'bg-foreground text-background border-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-accent'
              )}
            >
              <Star
                className={cn(
                  'size-3.5',
                  route.section === 'components' && !route.effectId && onlyFavorites && 'fill-current'
                )}
              />
            </button>

            <CircleThemeToggler
              theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
              onThemeChange={(next) => setTheme(next)}
              duration={500}
              title={t('切换深色/浅色主题', 'Toggle dark/light theme')}
              className="text-muted-foreground hover:text-foreground hover:bg-accent inline-flex size-8 items-center justify-center rounded-full border border-border/70 transition-colors cursor-pointer"
            />

            <a
              href="https://github.com/chilunlab/chilun-ui"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('GitHub 仓库（欢迎 Star）', 'Star on GitHub')}
              title={t('GitHub 开源仓库 · 欢迎 Star', 'Star on GitHub')}
              className="text-muted-foreground hover:text-foreground hover:bg-accent inline-flex size-8 items-center justify-center rounded-full border border-border/70 transition-colors"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="size-3.5" aria-hidden="true">
                <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14 0 1.55-.01 2.79-.01 3.17 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
              </svg>
            </a>

            <button
              type="button"
              onClick={() => openSponsor('tip')}
              title={t('赞赏支持项目持续更新', 'Sponsor this project')}
              className="text-muted-foreground hover:text-foreground hover:bg-accent inline-flex h-8 items-center gap-1.5 rounded-full border border-border/70 px-2.5 text-xs font-medium transition-colors cursor-pointer"
            >
              <Coffee className="size-3.5" />
              <span className="hidden xl:inline">{t('赞赏', 'Sponsor')}</span>
            </button>

            {isAuthenticated && user ? (
              <div ref={accountMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((o) => !o)}
                  title={user.email}
                  className="bg-muted/60 hover:bg-accent text-foreground inline-flex h-8 max-w-[140px] items-center gap-1.5 rounded-full border border-border/70 px-2.5 text-xs font-medium transition-colors cursor-pointer"
                >
                  <User className="size-3.5 shrink-0" />
                  <span className="hidden truncate sm:inline">{user.nickname}</span>
                </button>
                {accountMenuOpen && (
                  <div className="bg-card border-border/80 absolute top-full right-0 z-50 mt-2 w-60 overflow-hidden rounded-xl border p-1.5 shadow-lg">
                    <div className="border-border/60 border-b px-2.5 py-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-semibold">{user.nickname}</span>
                        <span
                          className={cn(
                            'shrink-0 rounded-full px-1.5 py-px text-[10px] font-semibold uppercase',
                            isPro
                              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                              : 'bg-muted text-muted-foreground'
                          )}
                        >
                          {isPro
                            ? user.plan === 'enterprise'
                              ? t('企业版', 'ENT')
                              : 'PRO'
                            : t('免费版', 'FREE')}
                        </span>
                      </div>
                      <div className="text-muted-foreground mt-0.5 truncate text-[11px]">
                        {user.email}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountMenuOpen(false);
                        openSponsor('pro');
                      }}
                      className="text-muted-foreground hover:text-foreground hover:bg-accent mt-1 flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors cursor-pointer"
                    >
                      <KeyRound className="size-3.5" />
                      {isPro
                        ? t('CLI / MCP 与授权信息', 'CLI / MCP & License')
                        : t('激活 Pro 授权码', 'Activate Pro Key')}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        setAccountMenuOpen(false);
                        await logout();
                      }}
                      className="text-muted-foreground hover:text-foreground hover:bg-accent flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs transition-colors cursor-pointer"
                    >
                      <LogOut className="size-3.5" />
                      {t('退出登录', 'Sign out')}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => openLogin()}
                className="bg-foreground text-background hover:opacity-90 inline-flex h-8 items-center rounded-full px-3.5 text-xs font-medium transition-opacity cursor-pointer"
              >
                {t('登录', 'Sign in')}
              </button>
            )}
          </div>
        </div>

        {/* Mobile/Tablet scrollable hub strip */}
        <div className="border-border/50 flex items-center gap-1 overflow-x-auto border-t px-4 py-1.5 lg:hidden">
          {NAV_TABS.map((tab) => {
            const active = route.section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => navigateSection(tab.id)}
                className={cn(
                  'shrink-0 rounded-full px-3 py-1 text-xs font-medium cursor-pointer',
                  active
                    ? 'bg-foreground text-background'
                    : 'text-muted-foreground hover:text-foreground'
                )}
              >
                {locale === 'en' ? tab.en : tab.zh}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Active Hub */}
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="text-muted-foreground flex items-center justify-center py-28 text-xs">
              {t('正在加载素材库...', 'Loading library...')}
            </div>
          }
        >
          {route.section === 'login' && (
            <LoginPage onBack={exitLogin} onSuccess={exitLogin} />
          )}

          {route.section === 'components' &&
            (selectedComponent ? (
              <ComponentStudio
                component={selectedComponent}
                category={selectedCategory}
                allComponents={catalog.components}
                isFavorite={favorites.has(selectedComponent.id)}
                onToggleFavorite={toggleFavorite}
                onBack={() => selectOverview(activeCategory, onlyFavorites)}
                onSelectComponent={selectComponent}
              />
            ) : (
              <GalleryView
                categories={catalog.categories}
                components={catalog.components}
                activeCategory={activeCategory}
                onlyFavorites={onlyFavorites}
                favorites={favorites}
                search={search}
                resetSignal={navResetKey}
                mode={libraryMode}
                onModeChange={(nextMode) => {
                  setLibraryMode(nextMode);
                  setOnlyFavorites(false);
                }}
                onCategoryChange={(cat) => {
                  setActiveCategory(cat);
                  setOnlyFavorites(false);
                }}
                onToggleFavorite={toggleFavorite}
                onSelectComponent={selectComponent}
              />
            ))}

          {route.section === 'patterns' && (
            <PatternsHub search={search} resetSignal={navResetKey} />
          )}
          {route.section === 'colors' && (
            <ColorsHub search={search} resetSignal={navResetKey} />
          )}
          {route.section === 'icons' && <IconsHub search={search} resetSignal={navResetKey} />}
          {route.section === 'fonts' && <FontsHub search={search} resetSignal={navResetKey} />}
          {route.section === 'illustrations' && (
            <IllustrationsHub search={search} resetSignal={navResetKey} />
          )}
        </Suspense>
      </main>

      {/* Minimalist Company Footer */}
      <footer className="border-t border-border/50 py-6">
        <div className="text-muted-foreground mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 text-xs sm:px-8">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <a
              href="https://www.chilunlab.com"
              target="_blank"
              rel="noreferrer"
              className="hover:text-foreground inline-flex items-center gap-1.5 transition-colors"
            >
              <ChilunLogo className="size-3.5" />
              <span>
                {t(
                  '© 2026 CHILUN LAB · 郑州驰轮网络科技工作室',
                  '© 2026 CHILUN LAB · Zhengzhou Chilun Studio'
                )}
              </span>
            </a>
            <span className="opacity-40">·</span>
            <a
              href="https://beian.miit.gov.cn/"
              target="_blank"
              rel="noreferrer"
              className="hover:text-foreground transition-colors"
            >
              豫ICP备2026060938号-1
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={`mailto:chilunlab@163.com?subject=${encodeURIComponent(
                locale === 'en'
                  ? 'Custom Website / SaaS / App Development Inquiry'
                  : '官网 / SaaS / 小程序高颜值定制咨询'
              )}`}
              title="chilunlab@163.com"
              className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 transition-colors"
            >
              <Briefcase className="size-3.5" />
              <span>
                {t(
                  '官网 / SaaS / 小程序高颜值定制咨询（chilunlab@163.com）',
                  'Custom Website / SaaS / App Dev (chilunlab@163.com)'
                )}
              </span>
            </a>
            <a
              href="https://github.com/chilunlab/chilun-ui"
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 transition-colors"
            >
              <span>GitHub</span>
            </a>
            <a
              href={locale === 'en' ? 'https://www.creem.io/stores/chilun-ui' : 'https://ifdian.net/a/chilunlab'}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 transition-colors"
            >
              <span>
                {t(
                  '爱发电主页（ifdian.net/a/chilunlab）',
                  'Pro Store (creem.io/stores/chilun-ui)'
                )}
              </span>
            </a>
            <button
              type="button"
              onClick={() => openSponsor('tip')}
              className="text-muted-foreground hover:text-foreground inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Coffee className="size-3.5" />
              <span>{t('赞赏支持', 'Sponsor')}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
