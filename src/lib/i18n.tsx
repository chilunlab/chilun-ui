import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type Locale = 'zh' | 'en';

const LOCALE_STORAGE_KEY = 'chilun-ui-locale';

interface I18nContextValue {
  locale: Locale;
  isEn: boolean;
  setLocale: (next: Locale) => void;
  toggleLocale: () => void;
  /** Inline quick bilingual picker */
  t: (zh: string, en: string) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => {
    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved === 'en' || saved === 'zh') return saved;
    } catch {
      // ignore
    }
    return 'zh';
  });

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      // ignore
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === 'zh' ? 'en' : 'zh');
  }, [locale, setLocale]);

  useEffect(() => {
    document.documentElement.lang = locale === 'en' ? 'en' : 'zh-CN';
    document.title =
      locale === 'en'
        ? 'Chilun UI · AI Prompt & Interactive UI Library'
        : '齿轮 UI · 齿轮科技智能提示词与交互组件库';
  }, [locale]);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      isEn: locale === 'en',
      setLocale,
      toggleLocale,
      t: (zh: string, en: string) => (locale === 'en' ? en : zh),
    }),
    [locale, setLocale, toggleLocale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}

// ---------------------------------------------------------------------------
// Shared Pure-ZH & Pure-EN Category / Taxonomy Translators
// ---------------------------------------------------------------------------

export const STANDARD_CAT_LABELS: Record<string, { zh: string; en: string }> = {
  basic: { zh: '基础组件', en: 'Basic' },
  form: { zh: '表单组件', en: 'Form' },
  data: { zh: '数据展示', en: 'Data' },
  notice: { zh: '反馈通知', en: 'Notice' },
  nav: { zh: '导航组件', en: 'Navigation' },
  mobile: { zh: '移动端与小程序', en: 'Mobile & MiniApp' },
};

export const MICRO_PACK_LABELS: Record<string, { zh: string; en: string }> = {
  buttons: { zh: '微动效按钮', en: 'Buttons' },
  loaders: { zh: '创意加载器', en: 'Loaders' },
  toggles: { zh: '动效开关', en: 'Toggles' },
  checkboxes: { zh: '勾选与单选', en: 'Checkboxes' },
  radios: { zh: '创意单选组', en: 'Radios' },
  tooltips: { zh: '悬浮提示气泡', en: 'Tooltips' },
  classic: { zh: '经典悬停与加载', en: 'Classic Hover' },
};

export const CSS_ANIM_CAT_LABELS: Record<string, { zh: string; en: string }> = {
  全部: { zh: '全部', en: 'All' },
  吸引注意: { zh: '吸引注意', en: 'Attention' },
  回弹入场: { zh: '回弹入场', en: 'Back In' },
  回弹退场: { zh: '回弹退场', en: 'Back Out' },
  弹跳入场: { zh: '弹跳入场', en: 'Bounce In' },
  弹跳退场: { zh: '弹跳退场', en: 'Bounce Out' },
  淡入过渡: { zh: '淡入过渡', en: 'Fade In' },
  淡出过渡: { zh: '淡出过渡', en: 'Fade Out' },
  '3D 翻转': { zh: '立体翻转', en: '3D Flip' },
  光速滑动: { zh: '光速滑动', en: 'Light Speed' },
  旋转入场: { zh: '旋转入场', en: 'Rotate In' },
  旋转退场: { zh: '旋转退场', en: 'Rotate Out' },
  滑入过渡: { zh: '滑入过渡', en: 'Slide In' },
  滑出过渡: { zh: '滑出过渡', en: 'Slide Out' },
  特色创意: { zh: '特色创意', en: 'Specials' },
  缩放入场: { zh: '缩放入场', en: 'Zoom In' },
  缩放退场: { zh: '缩放退场', en: 'Zoom Out' },
  震动反馈: { zh: '震动反馈', en: 'Shake' },
};

export const UI_BLOCK_CAT_LABELS: Record<string, { zh: string; en: string }> = {
  landing: { zh: '落地页区块', en: 'Landing Pages' },
  cards: { zh: '卡片与列表', en: 'Cards & Lists' },
  forms: { zh: '表单与认证', en: 'Forms & Auth' },
  navigation: { zh: '导航与布局', en: 'Navigation' },
  data: { zh: '数据与控制台', en: 'Data & Dashboards' },
  ecommerce: { zh: '电商与定价', en: 'Ecommerce' },
  feedback: { zh: '反馈与弹窗', en: 'Feedback' },
};

export const FLOW_PLATFORM_LABELS: Record<string, { zh: string; en: string }> = {
  全部端: { zh: '全部端', en: 'All Platforms' },
  'Web SaaS': { zh: '网页应用', en: 'Web SaaS' },
  'Mobile App': { zh: '移动应用', en: 'Mobile App' },
  微信小程序: { zh: '微信小程序', en: 'Mini Program' },
  'Web & 中后台': { zh: '桌面端', en: 'Web' },
  'Mobile / App': { zh: '移动端', en: 'Mobile' },
};

export const COLOR_MOOD_LABELS: Record<string, { zh: string; en: string }> = {
  全部: { zh: '全部', en: 'All' },
  暗黑高级: { zh: '暗黑高级', en: 'Dark Luxury' },
  极简中性: { zh: '极简中性', en: 'Minimal Neutral' },
  科技蓝: { zh: '科技蓝', en: 'Tech Blue' },
  赛博紫粉: { zh: '赛博紫粉', en: 'Cyber Purple' },
  森系青绿: { zh: '森系青绿', en: 'Forest Green' },
  暖阳橙红: { zh: '暖阳橙红', en: 'Warm Sunset' },
  莫兰迪柔和: { zh: '莫兰迪柔和', en: 'Soft Pastel' },
};

export const FONT_PAIRING_EN: Record<string, { name: string; style: string }> = {
  'saas-modern': { name: 'Modern SaaS Minimal', style: 'Tech / DevTools' },
  'editorial-luxury': { name: 'Editorial Luxury', style: 'Brand / Creative' },
  'cyber-studio': { name: 'Futuristic Studio', style: 'AI / Creative Lab' },
  'chinese-editorial': { name: 'Eastern Editorial', style: 'Publishing / Content' },
  'neo-grotesque': { name: 'Swiss Grid Grotesk', style: 'Indie / Productivity' },
  'warm-serif': { name: 'Warm Modern Serif', style: 'Writing / Editorial' },
  'bold-agency': { name: 'Bold Brand Agency', style: 'Studio / Portfolio' },
  'fintech-trust': { name: 'Enterprise Fintech', style: 'Enterprise / Finance' },
};

export const FONT_PAIRING_ZH: Record<string, { name: string; style: string }> = {
  'saas-modern': { name: '现代极简系统', style: '科技 / 开发工具' },
  'editorial-luxury': { name: '杂志编辑高级感', style: '品牌官网 / 创意' },
  'cyber-studio': { name: '未来先锋工作室', style: '智能产品 / 创意工坊' },
  'chinese-editorial': { name: '东方人文知性风', style: '内容 / 知识产品' },
  'neo-grotesque': { name: '瑞士网格极客风', style: '独立开发 / 工具产品' },
  'warm-serif': { name: '现代温润衬线风', style: '内容写作 / 精致产品' },
  'bold-agency': { name: '视觉冲击品牌风', style: '设计机构 / 作品集' },
  'fintech-trust': { name: '金融企业稳健风', style: '企业服务 / 金融' },
};

export const FONT_CATEGORY_LABELS: Record<string, { zh: string; en: string }> = {
  all: { zh: '全部', en: 'All' },
  'sans-serif': { zh: '无衬线', en: 'Sans-serif' },
  serif: { zh: '衬线', en: 'Serif' },
  monospace: { zh: '等宽代码', en: 'Monospace' },
  display: { zh: '展示标题', en: 'Display' },
  handwriting: { zh: '手写体', en: 'Handwriting' },
};

export const ILLUSTRATION_PACK_LABELS: Record<string, { zh: string; en: string }> = {
  pajamas: { zh: '界面与空状态', en: 'UI & Empty States' },
  flowbite: { zh: '立体与扁平场景', en: '3D & Flat Scenes' },
  scenes: { zh: '全彩创意插画', en: 'Color Illustrations' },
  'carbon-tech': { zh: '科技与智能图腾', en: 'Tech & AI Pictograms' },
  'carbon-biz': { zh: '商业与行业图腾', en: 'Business Pictograms' },
};

export const PATTERN_CAT_LABELS: Record<string, { zh: string; en: string }> = {
  全部: { zh: '全部', en: 'All' },
  'SVG 矢量平铺': { zh: '矢量平铺', en: 'SVG Tiles' },
  现代渐变与网格: { zh: '现代渐变与网格', en: 'Gradients & Grids' },
  '经典 CSS3 纹理': { zh: '经典纹理', en: 'Classic CSS' },
  极简建筑底纹: { zh: '极简建筑底纹', en: 'Minimal Patterns' },
};

export const COLOR_SWATCH_LABELS: Record<string, { zh: string; en: string }> = {
  原色: { zh: '原色', en: 'Original' },
  默认: { zh: '默认', en: 'Default' },
  科技蓝: { zh: '科技蓝', en: 'Blue' },
  极光紫: { zh: '极光紫', en: 'Purple' },
  翡翠绿: { zh: '翡翠绿', en: 'Emerald' },
  琥珀橙: { zh: '琥珀橙', en: 'Amber' },
  暖阳橙: { zh: '暖阳橙', en: 'Orange' },
  珊瑚红: { zh: '珊瑚红', en: 'Rose' },
  极简黑: { zh: '极简黑', en: 'Charcoal' },
};

export const COLOR_SCALE_LABELS: Record<string, { zh: string; en: string }> = {
  red: { zh: '赤红', en: 'Red' },
  orange: { zh: '活力橙', en: 'Orange' },
  amber: { zh: '琥珀黄', en: 'Amber' },
  yellow: { zh: '明黄', en: 'Yellow' },
  lime: { zh: '青柠绿', en: 'Lime' },
  green: { zh: '翠绿', en: 'Green' },
  emerald: { zh: '翡翠绿', en: 'Emerald' },
  teal: { zh: '青黛', en: 'Teal' },
  cyan: { zh: '青蓝', en: 'Cyan' },
  sky: { zh: '天蓝', en: 'Sky' },
  blue: { zh: '蔚蓝', en: 'Blue' },
  indigo: { zh: '靛蓝', en: 'Indigo' },
  violet: { zh: '紫罗兰', en: 'Violet' },
  purple: { zh: '皇家紫', en: 'Purple' },
  fuchsia: { zh: '品红', en: 'Fuchsia' },
  pink: { zh: '樱花粉', en: 'Pink' },
  rose: { zh: '玫瑰红', en: 'Rose' },
  slate: { zh: '石板灰', en: 'Slate' },
  gray: { zh: '中性灰', en: 'Gray' },
  zinc: { zh: '锌铁灰', en: 'Zinc' },
  neutral: { zh: '纯净灰', en: 'Neutral' },
  stone: { zh: '暖石灰', en: 'Stone' },
  mauve: { zh: '淡紫灰', en: 'Mauve' },
  olive: { zh: '橄榄灰', en: 'Olive' },
  mist: { zh: '薄雾灰', en: 'Mist' },
  taupe: { zh: '暖褐灰', en: 'Taupe' },
  grape: { zh: '葡萄紫', en: 'Grape' },
};

export function formatColorScale(name: string, locale: Locale): string {
  const entry = COLOR_SCALE_LABELS[name.toLowerCase()];
  if (entry) return locale === 'en' ? entry.en : entry.zh;
  return name.charAt(0).toUpperCase() + name.slice(1);
}

// ---------------------------------------------------------------------------
// Smart Title Cleaners: Eliminate Mixed ZH+EN Clutter in Both Locales
// ---------------------------------------------------------------------------

const VARIANT_TOKEN_ZH: Record<string, string> = {
  AddOn: '前缀扩展',
  Arrow: '箭头样式',
  Arrows: '箭头引导',
  Article: '文章卡片',
  ArticleWithSMicons: '图文社交卡',
  Avatar: '头像展示',
  BGImage: '背景大图',
  BackgroundImage: '背景大图',
  CTA: '行动号召',
  CTAWithLinks: '行动号召与链接',
  Card: '卡片版',
  CardNumber: '卡号输入',
  Cards: '多卡布局',
  CenterContent: '居中排版',
  Centered: '居中对齐',
  CenteredFooter: '居中页脚',
  Checkbox: '复选定价',
  CheckboxWithDetails: '复选明细版',
  Classic: '经典版',
  Collapse: '折叠菜单',
  CollapseWithSideLinks: '折叠与侧链',
  ComingSoon: '敬请期待',
  Compact: '紧凑版',
  Contact: '联系表单',
  CustomFile: '自定义上传',
  Dark: '深色版',
  Date: '日期输入',
  Default: '默认版',
  Details: '详情展开',
  Disabled: '禁用状态',
  'E-Commerce': '电商首屏',
  'E-commerce': '电商首屏',
  EmailWithIcon: '图标邮箱',
  EmailWithMessage: '带提示邮箱',
  Empty: '空状态',
  EndClosed: '闭合末端',
  EndClosedWithIcons: '图标闭合版',
  ErrorWithMessage: '错误校验',
  File: '文件上传',
  Filter: '筛选表单',
  Form: '表单布局',
  FullPage: '整页布局',
  FullPageCards: '整页卡片',
  FullWidth: '通栏版',
  FullWidthWithIcons: '通栏图标版',
  Gradient: '渐变版',
  Grid: '网格布局',
  Grid2x2: '双行双列网格',
  Grid3xWithHeader: '三列带标题',
  Grid4x2RoundedFullWithHeader: '圆角网格',
  Grid4x2WithHeader: '四列带标题',
  GridListWithImage: '图文网格列表',
  GridWithImage: '配图网格',
  HeaderWithParagraph: '标题与段落',
  Horizontal: '横向布局',
  HoverEffect: '悬停动效',
  Icons: '图标版',
  Image: '图文布局',
  ImageWithNewsletter: '图文订阅',
  Invite: '邀请表单',
  LabelSection: '分组标签',
  Large: '大尺寸',
  Light: '浅色版',
  Links: '链接列表',
  List: '列表版',
  Login: '登录版',
  Map: '地图定位',
  Media: '媒体图文',
  Minimal: '极简版',
  Modern: '现代版',
  MultiLevel: '多级菜单',
  News: '新闻资讯',
  Newsletter: '邮件订阅',
  NewsletterForm: '邮件订阅',
  Notification: '消息通知',
  NotificationWithImage: '配图通知',
  Outline: '描边版',
  PageSideBySide: '左右分栏页',
  PasswordWithShowIcon: '密码显隐切换',
  Pattern: '底纹背景',
  Pricing: '定价版',
  Product: '商品卡片',
  RecentPosts: '最新文章',
  Register: '注册版',
  Rounded: '圆角版',
  Search: '搜索栏',
  Shadow: '阴影版',
  SideBySide: '左右并排',
  SideImage: '侧边配图',
  SideLinks: '侧边链接',
  Sidebar: '侧边栏',
  SignIn: '登录版',
  SignInCardWithSocialMediaLinks: '社交登录卡',
  SignInPage: '登录页面',
  SignInPageWithImage: '配图登录页',
  SignInPageWithSelectUser: '切换账号登录',
  SignInPageWithSocailMediaLinks: '社交账号登录',
  SignUp: '注册版',
  SignUpPage: '注册页面',
  SignUpPageWithSideImage: '配图注册页',
  Simple: '极简版',
  SimpleWithLinks: '极简链接版',
  Single: '单栏版',
  SinglePost: '单篇详情',
  SinglePostWithRecent: '精选与最新',
  Slide: '滑动切换',
  Slider: '轮播滑块',
  Small: '小尺寸',
  Social: '社交链接',
  SpaceBetweenFooter: '两端对齐页脚',
  SpaceBetweenNavbar: '两端对齐导航',
  Split: '分栏布局',
  Subscribe: '订阅版',
  SubscribeForm: '订阅表单',
  SubscribeFromAndLinks: '订阅与导航链',
  Table: '表格版',
  Testimonial: '口碑评价',
  Textarea: '多行文本',
  TextareaWithMessage: '带提示文本域',
  TwoColumn: '双栏布局',
  User: '用户资料',
  Verification: '验证码校验',
  Vertical: '纵向布局',
  Welcome: '欢迎横幅',
  WithAvatar: '带头像',
  WithFooter: '带页脚',
  WithForm: '带表单',
  WithGrid: '网格版',
  WithHeader: '带页头',
  WithIcons: '带图标',
  WithImage: '带配图',
  WithMap: '带地图',
  Bordered: '带边框',
};

/** Produce clean pure-Chinese display title (strips redundant embedded English tokens) */
export function formatZhTitle(rawZh: string): string {
  if (!rawZh) return '';
  let out = rawZh
    .replace(/\bKPI\b/g, '关键指标')
    .replace(/\bHero\b/gi, '')
    .replace(/\bFAQ\b/gi, '问答')
    .replace(/\bCTA\b/gi, '行动号召')
    .replace(/\bLogo\b/gi, '标志')
    .replace(/\bSaaS\b/gi, '云端')
    .replace(/\bWeUI\b/gi, '微信风格');

  // Translate known CamelCase / variant suffix after "·"
  const dotParts = out.split('·').map((s) => s.trim());
  if (dotParts.length === 2) {
    let [left, right] = dotParts;
    if (/[\u4e00-\u9fa5]/.test(left)) {
      left = left.replace(/\s+[A-Za-z][A-Za-z0-9/\s-]*$/, '').trim();
    }
    // Check exact match or trailing number variant like "Product2", "Newsletter2", "Centered2"
    const numSuffixMatch = right.match(/^([A-Za-z][A-Za-z-]+?)(\d+)$/);
    if (VARIANT_TOKEN_ZH[right]) {
      right = VARIANT_TOKEN_ZH[right];
    } else if (numSuffixMatch && VARIANT_TOKEN_ZH[numSuffixMatch[1]]) {
      right = `${VARIANT_TOKEN_ZH[numSuffixMatch[1]]} ${numSuffixMatch[2]}`;
    } else if (/^[A-Za-z][A-Za-z0-9_-]*$/.test(right)) {
      const translated = right
        .replace(/([a-z])([A-Z])/g, '$1 $2')
        .replace(/[-_]/g, ' ')
        .split(/\s+/)
        .map((w) => VARIANT_TOKEN_ZH[w] || (/^\d+$/.test(w) ? ` ${w}` : ''))
        .filter(Boolean)
        .join('');
      if (translated) right = translated.trim();
    }
    return right ? `${left} · ${right}` : left;
  }

  // Strip trailing English duplicate from single-part Chinese title (e.g. "加载反馈按钮 LoadingButton")
  if (/[\u4e00-\u9fa5]/.test(out)) {
    out = out.replace(/\s+[A-Za-z][A-Za-z0-9/\s-]*$/, '').trim();
  }
  return out.replace(/\s{2,}/g, ' ').trim() || rawZh;
}

/** Produce clean Title-Case English display title */
export function formatEnTitle(rawEn: string, fallback = ''): string {
  const src = (rawEn || fallback).trim();
  if (!src) return '';
  // If rawEn itself contains Chinese (e.g. micro-effects title), map cleanly
  if (/[\u4e00-\u9fa5]/.test(src)) {
    const numMatch = src.match(/#\d+/);
    const num = numMatch ? ` ${numMatch[0]}` : '';
    if (src.includes('按钮')) return `Animated Button${num}`;
    if (src.includes('加载')) return `Creative Loader${num}`;
    if (src.includes('开关')) return `Toggle Switch${num}`;
    if (src.includes('勾选')) return `Animated Checkbox${num}`;
    if (src.includes('单选')) return `Radio Group${num}`;
    if (src.includes('气泡') || src.includes('提示')) return `Hover Tooltip${num}`;
    if (src.includes('卡片')) return `Interactive Card${num}`;
    if (src.includes('输入框')) return `Animated Input${num}`;
    if (src.includes('表单')) return `Interactive Form${num}`;
    if (src.includes('通知')) return `Notification Card${num}`;
    return `UI Component${num}`;
  }

  return src
    .replace(/^heros\s+/i, 'Hero · ')
    .replace(/^banners\s+/i, 'Hero Banner ')
    .replace(/^footers\s+/i, 'Footer · ')
    .replace(/^features\s+/i, 'Feature · ')
    .replace(/^testimonials\s+/i, 'Testimonial · ')
    .replace(/^pricing\s+/i, 'Pricing · ')
    .replace(/^blog\s+/i, 'Blog · ')
    .replace(/^contact\s+/i, 'Contact · ')
    .replace(/^cta\s+/i, 'CTA · ')
    .replace(/^faq\s+/i, 'FAQ · ')
    .replace(/^teams?\s+/i, 'Team · ')
    .replace(/^portfolio\s+/i, 'Portfolio · ')
    .replace(/^sidebar\s+/i, 'Sidebar · ')
    .replace(/^skeleton\s+/i, 'Skeleton · ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[-_]+/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .replace(/\b[a-z]/g, (ch) => ch.toUpperCase())
    .trim();
}

export function formatPlatform(pf: string, locale: Locale): string {
  const entry = FLOW_PLATFORM_LABELS[pf];
  if (entry) return locale === 'en' ? entry.en : entry.zh;
  return pf;
}
