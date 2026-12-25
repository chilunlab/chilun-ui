import React, { useState } from 'react';
import {
  ArrowRight,
  Bell,
  ChevronDown,
  Command,
  CreditCard,
  Filter,
  Heart,
  Home,
  Inbox,
  Key,
  Lock,
  MapPin,
  MessageCircle,
  Play,
  QrCode,
  Search,
  Send,
  Settings,
  ShoppingBag,
  Sparkles,
  Star,
  Ticket,
  TrendingUp,
  User,
} from 'lucide-react';
import { useI18n } from '@/lib/i18n';
import { cn } from '@/lib/utils';

export interface CoreFlowPattern {
  id: string;
  zhTitle: string;
  title: string;
  platform: 'Web SaaS' | 'Mobile App' | '微信小程序';
  category: string;
  desc: string;
  descEn: string;
  prompt: string;
  promptEn: string;
  renderPreview: () => React.ReactNode;
}

function MiniHero() {
  const { t } = useI18n();
  return (
    <div className="flex w-full flex-col items-center justify-center px-5 py-4 text-center">
      <span className="border-border/80 bg-muted/60 text-muted-foreground mb-2 inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px]">
        <Sparkles className="size-2.5" /> {t('齿轮智能 2.0 发布', 'Chilun AI 2.0 Live')}
      </span>
      <h3 className="text-base font-bold tracking-tight">
        {t('用极简提示词构建下一代界面', 'Ship Next-Gen UI with Prompts')}
      </h3>
      <p className="text-muted-foreground mt-1 max-w-[250px] text-[10px] leading-relaxed">
        {t(
          '集实时预览、全端组件与智能提示词于一体的现代工作台。',
          'Live previews, cross-platform UI, and production AI prompts in one studio.'
        )}
      </p>
      <div className="mt-3 flex items-center gap-2">
        <span className="bg-foreground text-background rounded-full px-3 py-1 text-[10px] font-medium">
          {t('免费开始', 'Get Started')}
        </span>
        <span className="border-border rounded-full border px-3 py-1 text-[10px] font-medium">
          {t('查看示例', 'Live Demo')}
        </span>
      </div>
    </div>
  );
}

function MiniPricing() {
  const { t } = useI18n();
  const [annual, setAnnual] = useState(true);
  return (
    <div className="flex w-full flex-col items-center gap-2 px-4">
      <div className="bg-muted flex items-center gap-1 rounded-full p-0.5 text-[10px]">
        <button
          type="button"
          onClick={() => setAnnual(false)}
          className={cn(
            'rounded-full px-2.5 py-0.5 cursor-pointer',
            !annual ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground'
          )}
        >
          {t('按月', 'Monthly')}
        </button>
        <button
          type="button"
          onClick={() => setAnnual(true)}
          className={cn(
            'rounded-full px-2.5 py-0.5 cursor-pointer',
            annual ? 'bg-background text-foreground shadow-xs' : 'text-muted-foreground'
          )}
        >
          {t('按年 -20%', 'Annual -20%')}
        </button>
      </div>
      <div className="grid w-full max-w-[290px] grid-cols-2 gap-2">
        <div className="border-border/70 bg-background rounded-lg border p-2.5">
          <div className="text-[10px] text-muted-foreground">{t('基础版', 'Starter')}</div>
          <div className="text-base font-bold">{t('¥0', '$0')}</div>
          <div className="text-muted-foreground mt-1 text-[9px]">{t('✓ 基础组件', '✓ Core UI')}</div>
        </div>
        <div className="border-foreground/50 bg-background relative rounded-lg border p-2.5">
          <span className="bg-foreground text-background absolute -top-2 right-2 rounded-full px-1.5 py-0.5 text-[8px]">
            {t('推荐', 'Popular')}
          </span>
          <div className="text-[10px] font-medium">{t('专业团队', 'Pro Team')}</div>
          <div className="text-base font-bold">
            {annual ? t('¥79', '$19') : t('¥99', '$24')}
          </div>
          <div className="text-muted-foreground mt-1 text-[9px]">{t('✓ 全量提示词', '✓ Full Prompts')}</div>
        </div>
      </div>
    </div>
  );
}

function MiniOnboarding() {
  const { t } = useI18n();
  const [step, setStep] = useState(1);
  return (
    <div className="border-border/70 bg-background w-full max-w-[275px] rounded-xl border p-3.5">
      <div className="mb-2 flex items-center justify-between text-[10px] text-muted-foreground">
        <span>{t(`步骤 ${step} / 3`, `Step ${step} / 3`)}</span>
        <div className="flex gap-1">
          {[1, 2, 3].map((n) => (
            <span
              key={n}
              className={cn('h-1 w-5 rounded-full', n <= step ? 'bg-foreground' : 'bg-muted')}
            />
          ))}
        </div>
      </div>
      <div className="text-xs font-semibold">
        {step === 1
          ? t('选择核心角色', 'Choose your role')
          : step === 2
            ? t('选择首选技术栈', 'Pick your tech stack')
            : t('工作空间已就绪', 'Workspace ready')}
      </div>
      <div className="mt-3 flex justify-end">
        <button
          type="button"
          onClick={() => setStep((s) => (s >= 3 ? 1 : s + 1))}
          className="bg-foreground text-background inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[10px] cursor-pointer"
        >
          {step === 3 ? t('重新演示', 'Restart') : t('下一步', 'Next')}{' '}
          <ArrowRight className="size-2.5" />
        </button>
      </div>
    </div>
  );
}

function MiniKanban() {
  const { t } = useI18n();
  const [col, setCol] = useState(0);
  const cols = [t('待处理', 'To Do'), t('进行中', 'In Progress'), t('已完成', 'Done')];
  return (
    <div className="grid w-full max-w-[300px] grid-cols-3 gap-1.5 px-2 text-[9px]">
      {cols.map((c, idx) => (
        <div
          key={idx}
          onClick={() => setCol(idx)}
          className={cn(
            'border-border/70 bg-background cursor-pointer rounded-lg border p-2',
            col === idx && 'border-foreground/50'
          )}
        >
          <div className="font-semibold">{c}</div>
          <div className="bg-muted mt-1.5 rounded p-1.5 text-muted-foreground">
            {t(`界面规范 #${idx + 1}`, `UI Spec #${idx + 1}`)}
          </div>
          <div className="bg-muted/60 mt-1 rounded p-1.5 text-muted-foreground">
            {t('动效验收', 'Motion QA')}
          </div>
        </div>
      ))}
    </div>
  );
}

function MiniMobileTabbar() {
  const { t } = useI18n();
  const [tab, setTab] = useState(0);
  const tabs = [
    { label: t('首页', 'Home'), icon: Home },
    { label: t('探索', 'Explore'), icon: Search },
    { label: t('消息', 'Inbox'), icon: Bell },
    { label: t('我的', 'Profile'), icon: User },
  ];
  return (
    <div className="border-border/80 bg-background flex w-[235px] flex-col overflow-hidden rounded-2xl border shadow-xs">
      <div className="bg-muted/30 flex h-24 items-center justify-center text-[11px] font-medium">
        {t(`当前页面：${tabs[tab].label}`, `Active View: ${tabs[tab].label}`)}
      </div>
      <div className="border-border/60 grid grid-cols-4 border-t py-1.5">
        {tabs.map((item, i) => {
          const Icon = item.icon;
          return (
            <button
              key={i}
              type="button"
              onClick={() => setTab(i)}
              className={cn(
                'flex flex-col items-center gap-0.5 text-[9px] cursor-pointer',
                tab === i ? 'text-foreground font-semibold' : 'text-muted-foreground'
              )}
            >
              <Icon className="size-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function MiniSkuSelector() {
  const { t } = useI18n();
  const [size, setSize] = useState('M');
  return (
    <div className="border-border/80 bg-background w-[250px] space-y-2 rounded-2xl border p-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold">{t('商品规格选择', 'Variant Picker')}</span>
        <span className="font-mono text-xs font-bold text-emerald-500">{t('¥189', '$29')}</span>
      </div>
      <div className="flex gap-1.5">
        {['S', 'M', 'L', 'XL'].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setSize(s)}
            className={cn(
              'rounded-md border px-2.5 py-1 text-[10px] cursor-pointer',
              size === s
                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-500 font-semibold'
                : 'border-border text-muted-foreground'
            )}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="rounded-full bg-emerald-600 py-1.5 text-center text-[10px] font-medium text-white">
        {t(`已选 ${size} 码 · 立即购买`, `Size ${size} · Buy Now`)}
      </div>
    </div>
  );
}

function MiniMiniProgramHome() {
  const { t } = useI18n();
  const menus = [
    t('生鲜闪送', 'Fresh'),
    t('拼团特惠', 'Deals'),
    t('领券中心', 'Coupons'),
    t('积分商城', 'Rewards'),
  ];
  return (
    <div className="border-border/80 bg-background w-[250px] space-y-2 rounded-2xl border p-3">
      <div className="flex items-center justify-between text-[10px]">
        <span className="font-semibold">{t('齿轮优选小程序', 'Chilun Store')}</span>
        <span className="border-border rounded-full border px-2 py-0.5 text-[9px]">··· | ◉</span>
      </div>
      <div className="bg-muted/60 text-muted-foreground flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px]">
        <Search className="size-3" /> {t('搜索好物与优惠券', 'Search items & coupons')}
      </div>
      <div className="grid grid-cols-4 gap-1.5 pt-1 text-center text-[9px]">
        {menus.map((m, i) => (
          <div key={i} className="bg-muted/50 rounded-lg py-1.5">
            <div className="mx-auto mb-1 size-4 rounded-full bg-emerald-500/20" />
            {m}
          </div>
        ))}
      </div>
    </div>
  );
}

function MiniFaq() {
  const { t } = useI18n();
  const [open, setOpen] = useState(0);
  const qs = [
    t('支持哪些主流大模型？', 'Which AI coding tools work?'),
    t('所有组件如何集成？', 'How fast can I integrate?'),
  ];
  return (
    <div className="w-full max-w-[270px] space-y-1.5">
      {qs.map((q, idx) => (
        <div key={idx} className="border-border/70 bg-background rounded-lg border">
          <button
            type="button"
            onClick={() => setOpen(open === idx ? -1 : idx)}
            className="flex w-full items-center justify-between px-3 py-1.5 text-[10px] font-medium cursor-pointer"
          >
            <span>{q}</span>
            <ChevronDown
              className={cn('size-3 transition-transform', open === idx && 'rotate-180')}
            />
          </button>
          {open === idx && (
            <div className="text-muted-foreground border-t border-border/50 px-3 py-1.5 text-[9px]">
              {t(
                '适配 Cursor / Claude / Gemini，一键复制提示词即可精准生成。',
                'Works with Cursor, Claude, and Gemini — paste the prompt for drop-in code.'
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function MiniCardBox({
  icon,
  titleZh,
  titleEn,
  subZh,
  subEn,
  badgeZh,
  badgeEn,
  actionZh,
  actionEn,
  accent = 'default',
}: {
  icon: React.ReactNode;
  titleZh: string;
  titleEn: string;
  subZh: string;
  subEn: string;
  badgeZh?: string;
  badgeEn?: string;
  actionZh?: string;
  actionEn?: string;
  accent?: 'default' | 'wechat' | 'mobile';
}) {
  const { t } = useI18n();
  const badge = badgeZh ? t(badgeZh, badgeEn || badgeZh) : undefined;
  const action = actionZh ? t(actionZh, actionEn || actionZh) : undefined;
  return (
    <div className="border-border/80 bg-background w-full max-w-[270px] space-y-2 rounded-xl border p-3.5 shadow-xs">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
          {icon} {t(titleZh, titleEn)}
        </span>
        {badge && (
          <span
            className={cn(
              'rounded-full px-2 py-0.5 text-[9px] font-medium',
              accent === 'wechat'
                ? 'bg-emerald-500/15 text-emerald-500'
                : accent === 'mobile'
                  ? 'bg-blue-500/15 text-blue-500'
                  : 'bg-muted text-muted-foreground'
            )}
          >
            {badge}
          </span>
        )}
      </div>
      <p className="text-muted-foreground text-[10px] leading-relaxed">{t(subZh, subEn)}</p>
      {action && (
        <div
          className={cn(
            'rounded-lg py-1.5 text-center text-[10px] font-medium',
            accent === 'wechat'
              ? 'bg-emerald-600 text-white'
              : 'bg-foreground text-background'
          )}
        >
          {action}
        </div>
      )}
    </div>
  );
}

export const CORE_FLOW_PATTERNS: CoreFlowPattern[] = [
  // === Web SaaS (16) ===
  {
    id: 'hero-minimal',
    zhTitle: '极简云端首屏区块',
    title: 'Minimal SaaS Hero',
    platform: 'Web SaaS',
    category: '落地页结构',
    desc: '顶部公告胶囊 + 高对比大标题 + 双主次操作按钮标准转化首屏。',
    descEn: 'Announcement pill, tight display headline, value subtitle, and primary/secondary CTAs.',
    renderPreview: () => <MiniHero />,
    prompt:
      '用 React + TypeScript + Tailwind CSS 构建居中极简首屏区块：包含顶部公告胶囊、tracking-tight 大标题、两行副标题与主次双按钮，适配移动端响应式与深浅主题。',
    promptEn:
      'Build a centered minimalist SaaS hero section in React + TypeScript + Tailwind CSS with an announcement badge pill, tightly tracked headline, concise subtitle, primary/secondary CTA buttons, and light/dark mode support.',
  },
  {
    id: 'pricing-toggle',
    zhTitle: '按月/按年切换定价表',
    title: 'SaaS Pricing Table',
    platform: 'Web SaaS',
    category: '转化与商业化',
    desc: '按月/按年平滑切换 + 推荐方案高亮边框的三栏商业定价模块。',
    descEn: 'Monthly/annual billing toggle with animated price switch and highlighted recommended tier.',
    renderPreview: () => <MiniPricing />,
    prompt:
      '用 React + TypeScript + Tailwind CSS + motion/react 构建三栏定价表：支持按月/按年切换并动态更新价格与折扣徽章，推荐方案带高亮边框与反色主按钮，附权益清单，兼容深浅主题。',
    promptEn:
      'Build a 3-tier SaaS pricing section in React + TypeScript + Tailwind CSS + motion/react with a monthly/annual toggle (20% discount badge), animated price transitions, highlighted recommended tier, feature checklist, and dark/light themes.',
  },
  {
    id: 'onboarding-flow',
    zhTitle: '三步渐进式新手引导流',
    title: 'Multi-Step Onboarding',
    platform: 'Web SaaS',
    category: '产品用户流程',
    desc: '分段进度条 + 角色选择 + 平滑滑入过渡的新用户首次引导卡片。',
    descEn: 'Segmented progress bar, role/stack picker cards, and animated step transitions.',
    renderPreview: () => <MiniOnboarding />,
    prompt:
      '用 React + TypeScript + Tailwind CSS + motion/react 实现 3 步新手引导流：顶部分段进度条、AnimatePresence 左右平滑切换步骤、角色与技术栈单选卡片、上一步/下一步校验及完成状态。',
    promptEn:
      'Build a 3-step onboarding wizard in React + TypeScript + Tailwind CSS + motion/react featuring a segmented progress bar, AnimatePresence slide transitions, selectable role/stack cards, step validation, and a completion summary.',
  },
  {
    id: 'command-palette',
    zhTitle: '全局命令搜索面板',
    title: 'Command Palette (⌘K)',
    platform: 'Web SaaS',
    category: '效率与导航',
    desc: '快捷键唤起毛玻璃搜索弹窗，支持键盘上下选择与分组高亮。',
    descEn: 'Cmd/Ctrl+K frosted modal with fuzzy filtering, grouped actions, and arrow-key navigation.',
    renderPreview: () => (
      <MiniCardBox
        icon={<Command className="size-3.5" />}
        titleZh="全局指令面板"
        titleEn="Command Palette"
        badgeZh="快捷键"
        badgeEn="⌘K"
        subZh="模糊搜索页面与操作，支持方向键回车直达与分组高亮。"
        subEn="Fuzzy search pages and actions with ↑↓ navigation and grouped results."
        actionZh="按 ⌘K 唤起演示"
        actionEn="Press ⌘K to Open"
      />
    ),
    prompt:
      '用 React + TypeScript + Tailwind CSS 实现 ⌘K / Ctrl+K 全局命令搜索面板：全局监听快捷键唤起毛玻璃弹窗，支持实时模糊检索、分组列表、↑↓ 方向键切换选中、Enter 执行与 Esc/点击遮罩关闭。',
    promptEn:
      'Build a Cmd/Ctrl+K command palette modal in React + TypeScript + Tailwind CSS with global keyboard shortcut listener, fuzzy filtering, grouped command sections, ↑↓ arrow selection, Enter execution, and Esc/backdrop dismissal.',
  },
  {
    id: 'auth-minimal',
    zhTitle: '极简邮箱与第三方登录流',
    title: 'Frictionless Auth Flow',
    platform: 'Web SaaS',
    category: '产品用户流程',
    desc: '单栏居中邮箱验证码登录 + 第三方一键授权低阻力认证流。',
    descEn: 'Clean single-column email verification and OAuth sign-in card with validation states.',
    renderPreview: () => (
      <MiniCardBox
        icon={<Lock className="size-3.5" />}
        titleZh="登录齿轮工作台"
        titleEn="Sign In to Chilun"
        badgeZh="单点登录"
        badgeEn="OAuth"
        subZh="支持邮箱免密验证码与第三方账号一键授权登录。"
        subEn="Passwordless email code login plus one-click social OAuth providers."
        actionZh="继续使用邮箱登录"
        actionEn="Continue with Email"
      />
    ),
    prompt:
      '用 React + TypeScript + Tailwind CSS 构建单栏居中登录认证卡片：含邮箱格式校验、提交加载态、6 位验证码输入切换，以及分割线下方的第三方 OAuth 登录按钮，支持深浅主题。',
    promptEn:
      'Build a minimalist centered authentication card in React + TypeScript + Tailwind CSS with email validation, loading feedback, transition to 6-digit OTP verification, and OAuth provider buttons below a divider.',
  },
  {
    id: 'dashboard-kpi',
    zhTitle: '高信噪比指标数据看板',
    title: 'Analytics KPI Dashboard',
    platform: 'Web SaaS',
    category: '数据与控制台',
    desc: '等宽数字关键指标卡组 + 涨跌徽章 + 时间维度柱状趋势图。',
    descEn: '4-column tabular-nums KPI cards with delta badges and switchable trend bar chart.',
    renderPreview: () => (
      <MiniCardBox
        icon={<TrendingUp className="size-3.5 text-emerald-500" />}
        titleZh="24,890 日活跃用户"
        titleEn="24,890 Active Users"
        badgeZh="+18.4%"
        badgeEn="+18.4%"
        subZh="4 列等宽数字核心指标卡搭配 7/30/90 天可切换趋势图。"
        subEn="4-column tabular-nums stat cards paired with 7d/30d/90d bar trend chart."
      />
    ),
    prompt:
      '用 React + TypeScript + Tailwind CSS 构建高信噪比数据看板头部：4 列响应式 KPI 指标卡（tabular-nums 数字、绿升红降环比徽章）及支持 7/30/90 天切换与悬停提示的柱状趋势图。',
    promptEn:
      'Build a high-signal analytics dashboard header in React + TypeScript + Tailwind CSS: 4 responsive KPI cards with tabular-nums and positive/negative delta pills plus an interactive 7d/30d/90d bar chart with tooltips.',
  },
  {
    id: 'ai-chat-composer',
    zhTitle: '智能对话提示词工作台',
    title: 'AI Prompt Composer',
    platform: 'Web SaaS',
    category: 'AI 交互界面',
    desc: '自适应多行输入 + 深度思考/联网切换胶囊 + 发送与停止状态。',
    descEn: 'Auto-growing textarea with model/reasoning toggles, prompt chips, and stop-generation state.',
    renderPreview: () => (
      <MiniCardBox
        icon={<Send className="size-3.5" />}
        titleZh="智能提示词输入框"
        titleEn="AI Prompt Composer"
        badgeZh="对话"
        badgeEn="LLM"
        subZh="支持回车发送、深度思考开关与快捷提示词建议条。"
        subEn="Enter to send, Shift+Enter newline, reasoning toggle, and quick prompt chips."
        actionZh="发送给大模型"
        actionEn="Send Prompt"
      />
    ),
    prompt:
      '用 React + TypeScript + Tailwind CSS 构建现代 AI 对话输入工作台：自适应高度 textarea（Enter 发送 / Shift+Enter 换行）、深度思考与联网切换胶囊、附件上传入口及发送/停止生成按钮态。',
    promptEn:
      'Build a modern AI chat composer in React + TypeScript + Tailwind CSS featuring an auto-resizing textarea (Enter to send, Shift+Enter newline), reasoning/search toggle pills, attachment trigger, and send/stop button states.',
  },
  {
    id: 'empty-state',
    zhTitle: '行动引导空状态页',
    title: 'Actionable Empty State',
    platform: 'Web SaaS',
    category: '产品用户流程',
    desc: '虚线边框容器 + 图标徽章 + 明确下一步主次操作按钮。',
    descEn: 'Dashed surface with centered icon badge, clear guidance, and primary/secondary actions.',
    renderPreview: () => (
      <MiniCardBox
        icon={<Inbox className="size-3.5" />}
        titleZh="暂无项目记录"
        titleEn="No Projects Yet"
        subZh="将空白页面转化为首次激活入口，引导新建或导入模板。"
        subEn="Turn empty views into first-use onboarding with create or import actions."
        actionZh="+ 新建第一个项目"
        actionEn="+ Create First Project"
      />
    ),
    prompt:
      '用 React + TypeScript + Tailwind CSS 封装通用 EmptyState 空状态组件：居中虚线容器、柔和图标徽章、清晰标题说明与主/次行动按钮，支持自定义插槽与深浅模式。',
    promptEn:
      'Build a reusable EmptyState component in React + TypeScript + Tailwind CSS with a dashed container, subtle icon badge, concise title/description, primary/secondary action buttons, and light/dark styling.',
  },
  {
    id: 'paywall-modal',
    zhTitle: '应用内升级付费墙弹窗',
    title: 'In-App Upgrade Paywall',
    platform: 'Web SaaS',
    category: '转化与商业化',
    desc: '免费试用背书 + 权益对比清单 + 随时取消安心提示弹窗。',
    descEn: 'Trial badge, feature comparison checklist, plan radio cards, and risk-free cancellation copy.',
    renderPreview: () => (
      <MiniCardBox
        icon={<CreditCard className="size-3.5" />}
        titleZh="解锁专业团队版"
        titleEn="Unlock Pro Team"
        badgeZh="7天免费"
        badgeEn="7-Day Trial"
        subZh="无限导出组件与主题变量，支持随时一键取消订阅。"
        subEn="Unlimited component exports & tokens. Cancel anytime in one click."
        actionZh="开启免费试用"
        actionEn="Start Free Trial"
      />
    ),
    prompt:
      '用 React + TypeScript + Tailwind CSS 实现高转化应用内升级付费墙弹窗：包含 7 天免费试用徽章、月付/年付单选卡片、核心权益勾选清单、主 CTA 与底部随时取消信任说明。',
    promptEn:
      'Build a conversion-focused in-app upgrade paywall modal in React + TypeScript + Tailwind CSS with a 7-day trial badge, monthly/annual plan cards, checked benefits list, primary CTA, and cancel-anytime footer note.',
  },
  {
    id: 'faq-accordion',
    zhTitle: '折叠问答手风琴',
    title: 'Minimal FAQ Accordion',
    platform: 'Web SaaS',
    category: '落地页结构',
    desc: '平滑折叠展开的常见问答列表，支持单选/多选展开模式。',
    descEn: 'Smooth height-animating FAQ accordion supporting single or multi-item expansion.',
    renderPreview: () => <MiniFaq />,
    prompt:
      '用 React + TypeScript + Tailwind CSS + motion/react 实现平滑高度展开的 FAQ 问答手风琴：支持单选/多选模式、箭头旋转指示、键盘可达性与深浅主题细线边框。',
    promptEn:
      'Build a smooth height-animating FAQ accordion in React + TypeScript + Tailwind CSS + motion/react supporting single/multiple open items, rotating chevrons, ARIA attributes, and hairline borders.',
  },
  {
    id: 'settings-panel',
    zhTitle: '分组偏好设置中心',
    title: 'Grouped Settings Panel',
    platform: 'Web SaaS',
    category: '数据与控制台',
    desc: '细线分组卡片 + 左说明/右开关对齐布局 + 底部危险操作区。',
    descEn: 'Hairline grouped cards pairing left labels with right toggles/selects plus danger zone.',
    renderPreview: () => (
      <MiniCardBox
        icon={<Settings className="size-3.5" />}
        titleZh="团队偏好设置"
        titleEn="Workspace Settings"
        badgeZh="自动保存"
        badgeEn="Auto-Save"
        subZh="左右分栏说明与开关对齐，底部附带红色危险操作确认区。"
        subEn="Aligned label/control rows with save toast feedback and red danger zone."
      />
    ),
    prompt:
      '用 React + TypeScript + Tailwind CSS 构建分组偏好设置面板：细线分割设置卡片、左侧标题说明与右侧开关/下拉选择对齐、自动保存状态反馈条，以及底部带二次确认的红色危险操作区。',
    promptEn:
      'Build a grouped settings panel in React + TypeScript + Tailwind CSS with hairline-separated cards, left-aligned descriptions paired with right-aligned switches/selects, save feedback banner, and a confirmed danger zone.',
  },
  {
    id: 'testimonial-wall',
    zhTitle: '用户口碑瀑布流评价墙',
    title: 'Social Proof Wall',
    platform: 'Web SaaS',
    category: '落地页结构',
    desc: '三列错落瀑布流口碑卡片，搭配底部柔和渐隐与展开按钮。',
    descEn: '3-column masonry testimonial cards with avatars, roles, and bottom fade-out expand toggle.',
    renderPreview: () => (
      <MiniCardBox
        icon={<Star className="size-3.5 text-amber-400" />}
        titleZh="98% 开发者推荐"
        titleEn="98% Developer Rating"
        badgeZh="4.9 / 5.0"
        badgeEn="4.9 / 5.0"
        subZh="“复制提示词发给大模型，极速还原整套流光定价页面！”"
        subEn='"Pasted the prompt into Cursor and got the entire pricing flow in seconds!"'
      />
    ),
    prompt:
      '用 React + TypeScript + Tailwind CSS 构建 3 列 Masonry 用户口碑瀑布流评价墙：包含头像、姓名头衔、评价正文、底部渐变渐隐遮罩与“展开全部评价”切换状态。',
    promptEn:
      'Build a 3-column masonry social proof testimonial wall in React + TypeScript + Tailwind CSS with avatar headers, author titles, quotes, and a bottom gradient fade with an expand-all toggle.',
  },
  {
    id: 'kanban-board',
    zhTitle: '敏捷看板拖拽任务流',
    title: 'Interactive Kanban Board',
    platform: 'Web SaaS',
    category: '数据与控制台',
    desc: '多列状态看板（待处理 / 进行中 / 已完成）支持拖拽与优先级标签。',
    descEn: 'Multi-column task board with column counts, priority pills, drag/move actions, and quick add.',
    renderPreview: () => <MiniKanban />,
    prompt:
      '用 React + TypeScript + Tailwind CSS 构建三列敏捷看板（待处理 / 进行中 / 已完成）：包含列头任务计数、优先级标签、负责人头像、跨列拖拽或快捷移动以及底部快速新建任务输入。',
    promptEn:
      'Build a 3-column interactive Kanban board (To Do, In Progress, Done) in React + TypeScript + Tailwind CSS with task counts, priority badges, assignee avatars, drag-and-drop column transfer, and inline quick-add.',
  },
  {
    id: 'workspace-switcher',
    zhTitle: '多租户工作空间切换器',
    title: 'Workspace Switcher',
    platform: 'Web SaaS',
    category: '效率与导航',
    desc: '侧边栏顶部团队/组织下拉切换器，支持新建团队与套餐标识。',
    descEn: 'Sidebar organization dropdown showing team avatars, plan badges, checkmarks, and create action.',
    renderPreview: () => (
      <MiniCardBox
        icon={<Settings className="size-3.5" />}
        titleZh="齿轮科技 · 生产环境"
        titleEn="Chilun Tech · Prod"
        badgeZh="专业版"
        badgeEn="Pro"
        subZh="一键切换个人与企业空间，附成员计数与新建组织入口。"
        subEn="Switch personal and team workspaces with member counts and create entry."
      />
    ),
    prompt:
      '用 React + TypeScript + Tailwind CSS 实现侧边栏多租户工作空间下拉切换器：展示当前组织头像、名称与套餐徽章，展开列表支持搜索、当前项勾号高亮及底部「新建工作空间」按钮。',
    promptEn:
      'Build a sidebar multi-tenant workspace switcher dropdown in React + TypeScript + Tailwind CSS with org avatars, plan badges, searchable team list, active checkmark, and a Create Workspace action.',
  },
  {
    id: 'api-keys-manager',
    zhTitle: '密钥与事件钩子管理台',
    title: 'API Keys & Webhooks',
    platform: 'Web SaaS',
    category: '数据与控制台',
    desc: '掩码密钥展示、一键复制、权限范围标签与二次撤销确认。',
    descEn: 'Masked key table with reveal/copy controls, scope badges, creation dialog, and revoke confirmation.',
    renderPreview: () => (
      <MiniCardBox
        icon={<Key className="size-3.5" />}
        titleZh="sk_live_••••9f2a"
        titleEn="sk_live_••••9f2a"
        badgeZh="只读"
        badgeEn="Read-Only"
        subZh="记录最近调用时间、速率限制与一键轮换/吊销确认弹窗。"
        subEn="Tracks last-used time, scope tags, one-click copy, and revoke confirmation."
        actionZh="+ 生成新密钥"
        actionEn="+ Create API Key"
      />
    ),
    prompt:
      '用 React + TypeScript + Tailwind CSS 构建开发者 API Key 管理表格：支持掩码显隐切换、一键复制反馈、权限范围徽章、最近调用时间、新建密钥弹窗与吊销二次确认。',
    promptEn:
      'Build a developer API Keys management table in React + TypeScript + Tailwind CSS with masked value reveal/copy, scope badges, last-used timestamps, key creation modal, and revoke confirmation.',
  },
  {
    id: 'billing-invoices',
    zhTitle: '订阅账单与发票中心',
    title: 'Billing & Invoices',
    platform: 'Web SaaS',
    category: '转化与商业化',
    desc: '套餐用量进度条 + 支付方式卡片 + 历史发票下载表格。',
    descEn: 'Plan usage progress bar, saved card panel, and downloadable invoice status table.',
    renderPreview: () => (
      <MiniCardBox
        icon={<CreditCard className="size-3.5" />}
        titleZh="本月额度 68% 已用"
        titleEn="68% Monthly Usage"
        badgeZh="正常"
        badgeEn="Active"
        subZh="展示计费周期、自动续费卡号与历史发票一键导出。"
        subEn="Shows billing cycle, payment method card, and one-click PDF invoice downloads."
      />
    ),
    prompt:
      '用 React + TypeScript + Tailwind CSS 构建订阅账单与发票中心页面：含当前套餐用量进度条、升级入口、支付卡片信息与历史发票状态表格（支持状态标签与导出按钮）。',
    promptEn:
      'Build a billing and invoices dashboard in React + TypeScript + Tailwind CSS featuring plan usage progress bars, upgrade CTA, saved payment card summary, and an invoice history table with status badges and PDF download actions.',
  },

  // === Mobile App (10) ===
  {
    id: 'mobile-tabbar-nav',
    zhTitle: '移动端底部安全区标签栏',
    title: 'Mobile Bottom TabBar',
    platform: 'Mobile App',
    category: '移动端导航',
    desc: '4~5 栏底部导航栏，支持未读红点角标与底部安全区适配。',
    descEn: '4–5 item fixed bottom tab bar with unread badges, active feedback, and safe-area padding.',
    renderPreview: () => <MiniMobileTabbar />,
    prompt:
      '用 React + TypeScript + Tailwind CSS 构建适配 iOS/Android 安全区（env(safe-area-inset-bottom)）的底部 TabBar 导航：4~5 栏图标与文字、选中态缩放高亮及未读红点/数字角标。',
    promptEn:
      'Build a mobile bottom TabBar in React + TypeScript + Tailwind CSS with env(safe-area-inset-bottom) padding, 4–5 icon+label tabs, active scale highlight, and unread dot/count badges.',
  },
  {
    id: 'mobile-action-sheet',
    zhTitle: '移动端底部操作抽屉',
    title: 'Mobile ActionSheet',
    platform: 'Mobile App',
    category: '移动端交互',
    desc: '底部圆角滑出操作菜单，支持分组危险项与独立取消键。',
    descEn: 'Swipe-dismissible bottom action sheet with grouped options, red destructive item, and cancel button.',
    renderPreview: () => (
      <MiniCardBox
        icon={<ChevronDown className="size-3.5" />}
        titleZh="底部操作抽屉"
        titleEn="Bottom ActionSheet"
        badgeZh="移动端"
        badgeEn="Mobile"
        accent="mobile"
        subZh="顶部拖拽把手、分享/收藏/举报操作项与底部独立取消键。"
        subEn="Drag handle, grouped share/save/report items, and separated cancel action."
        actionZh="取消操作"
        actionEn="Cancel"
      />
    ),
    prompt:
      '用 React + TypeScript + Tailwind CSS + motion/react 实现移动端底部 ActionSheet 抽屉：半透明背景遮罩、顶部拖拽条支持下滑关闭、分组操作列表、红色危险操作项与独立圆角取消按钮。',
    promptEn:
      'Build an iOS-style mobile bottom ActionSheet in React + TypeScript + Tailwind CSS + motion/react with backdrop dimming, drag-down-to-dismiss handle, grouped action items, red destructive action, and a separated cancel button.',
  },
  {
    id: 'mobile-social-feed',
    zhTitle: '移动端社交图文动态流',
    title: 'Mobile Social Feed',
    platform: 'Mobile App',
    category: '移动端内容',
    desc: '头像时间栏 + 多图网格 + 点赞心形动效/评论/转发底栏。',
    descEn: 'Author header, responsive photo grid, and animated like/comment/share footer bar.',
    renderPreview: () => (
      <MiniCardBox
        icon={<Heart className="size-3.5 text-rose-500" />}
        titleZh="@设计探索者 · 2分钟前"
        titleEn="@designer · 2m ago"
        badgeZh="移动端"
        badgeEn="Mobile"
        accent="mobile"
        subZh="分享极简暗夜移动端界面规范，评论 48 · 点赞 312。"
        subEn="Sharing a minimalist dark mobile spec · 48 comments · 312 likes."
      />
    ),
    prompt:
      '用 React + TypeScript + Tailwind CSS 实现移动端社交图文动态卡片：含头像昵称时间栏、自适应 1~9 宫格配图、双击/点击心形弹簧点赞动效，以及评论、收藏、转发互动底栏。',
    promptEn:
      'Build a mobile social feed card in React + TypeScript + Tailwind CSS featuring an author header, adaptive 1–9 image grid, spring-animated heart like toggle, and comment/bookmark/share action bar.',
  },
  {
    id: 'mobile-audio-miniplayer',
    zhTitle: '悬浮迷你音频播放条',
    title: 'Floating Mini Player',
    platform: 'Mobile App',
    category: '移动端内容',
    desc: '吸底悬浮毛玻璃迷你播放条：封面、细进度条与播放暂停切换。',
    descEn: 'Frosted floating mini audio bar above TabBar with cover art, progress hairline, and play/pause.',
    renderPreview: () => (
      <MiniCardBox
        icon={<Play className="size-3.5 text-blue-500" />}
        titleZh="设计系统播客 第12期"
        titleEn="Design Systems EP.12"
        badgeZh="04:28"
        badgeEn="04:28"
        accent="mobile"
        subZh="悬浮在导航栏上方的毛玻璃播放条，点击展开全屏播放器。"
        subEn="Frosted mini player floating above TabBar that expands into full view."
      />
    ),
    prompt:
      '用 React + TypeScript + Tailwind CSS + motion/react 实现移动端吸底悬浮毛玻璃迷你音频播放条：圆角专辑封面、标题与时间、播放/暂停切换、底部细线进度条，支持点击平滑展开全屏视图。',
    promptEn:
      'Build a floating frosted-glass mini audio player in React + TypeScript + Tailwind CSS + motion/react with album art, track info, play/pause toggle, thin progress bar, and shared-layout expansion to full player.',
  },
  {
    id: 'mobile-search-hot',
    zhTitle: '移动端历史与热搜搜索页',
    title: 'Mobile Search & Trending',
    platform: 'Mobile App',
    category: '移动端导航',
    desc: '顶部圆角搜索框 + 历史搜索清空胶囊 + 带排名角标的热搜榜。',
    descEn: 'Pill search header, clearable local history chips, ranked trending list, and live autocomplete.',
    renderPreview: () => (
      <MiniCardBox
        icon={<Search className="size-3.5" />}
        titleZh="历史搜索与热门榜单"
        titleEn="History & Trending"
        badgeZh="移动端"
        badgeEn="Mobile"
        accent="mobile"
        subZh="胶囊标签一键回填搜索词，实时联想高亮匹配关键词。"
        subEn="One-tap history chips, ranked hot topics, and highlighted live suggestions."
      />
    ),
    prompt:
      '用 React + TypeScript + Tailwind CSS 构建移动端搜索页：顶部圆角搜索框与取消返回、本地存储历史搜索胶囊与一键清空、带前 3 名高亮角标的热搜榜单，以及输入时关键词高亮联想。',
    promptEn:
      'Build a mobile search view in React + TypeScript + Tailwind CSS with a pill search bar + cancel button, clearable localStorage history chips, top-3 highlighted trending list, and real-time highlighted autocomplete.',
  },
  {
    id: 'mobile-filter-drawer',
    zhTitle: '移动端多维条件筛选抽屉',
    title: 'Mobile Multi-Filter Sheet',
    platform: 'Mobile App',
    category: '移动端交互',
    desc: '价格区间 + 多选标签组 + 吸底重置与确定双按钮。',
    descEn: 'Multi-select filter chips, price range inputs, selected count, and sticky reset/apply bar.',
    renderPreview: () => (
      <MiniCardBox
        icon={<Filter className="size-3.5" />}
        titleZh="多维条件筛选抽屉"
        titleEn="Multi-Filter Sheet"
        badgeZh="已选 3"
        badgeEn="3 Active"
        accent="mobile"
        subZh="价格区间、分类多选胶囊与吸底重置/查看结果双按钮。"
        subEn="Price range, multi-select tags, and sticky Reset / Show Results bar."
      />
    ),
    prompt:
      '用 React + TypeScript + Tailwind CSS 构建移动端右侧/底部滑出多维筛选抽屉：包含价格区间输入与快捷档位、分类多选胶囊组、已选计数与吸底「重置 / 查看结果」双按钮。',
    promptEn:
      'Build a mobile multi-filter drawer in React + TypeScript + Tailwind CSS with price range inputs, multi-select tag groups, active filter count badge, and a sticky Reset / Apply Results footer bar.',
  },
  {
    id: 'mobile-notification-group',
    zhTitle: '移动端分组消息通知中心',
    title: 'Notification Center',
    platform: 'Mobile App',
    category: '移动端交互',
    desc: '按时间维度分组，支持未读红点、一键已读与滑动删除。',
    descEn: 'Time-grouped inbox (Today/This Week) with unread dots, mark-all-read, and swipe delete.',
    renderPreview: () => (
      <MiniCardBox
        icon={<Bell className="size-3.5" />}
        titleZh="消息通知中心"
        titleEn="Notifications"
        badgeZh="3 未读"
        badgeEn="3 Unread"
        accent="mobile"
        subZh="按今天/本周分组展示系统与互动消息，支持一键全部已读。"
        subEn="Grouped by Today & This Week with unread dots and mark-all-read."
      />
    ),
    prompt:
      '用 React + TypeScript + Tailwind CSS 构建移动端分组消息通知列表：按「今天 / 本周 / 更早」分组、未读圆点标识、顶部分类筛选与「全部已读」按钮，支持单条标记已读或左滑删除。',
    promptEn:
      'Build a grouped mobile notification center in React + TypeScript + Tailwind CSS organized by Today / This Week / Earlier, featuring unread indicator dots, category tabs, mark-all-read, and swipe-to-delete.',
  },
  {
    id: 'mobile-checkout-bar',
    zhTitle: '移动端购物车与吸底结算栏',
    title: 'Mobile Cart & Checkout',
    platform: 'Mobile App',
    category: '移动端电商',
    desc: '全选联动、数量步进器、优惠明细与吸底安全区结算条。',
    descEn: 'Select-all sync, item quantity steppers, discount breakdown, and sticky checkout bar.',
    renderPreview: () => (
      <MiniCardBox
        icon={<ShoppingBag className="size-3.5" />}
        titleZh="购物车合计 ¥368.00"
        titleEn="Cart Total $58.00"
        badgeZh="2 件"
        badgeEn="2 Items"
        accent="mobile"
        subZh="单品全选联动、步进增减数量与吸底实时金额结算条。"
        subEn="Item checkboxes, steppers, live subtotal, and safe-area checkout bar."
        actionZh="去结算 (2)"
        actionEn="Checkout (2)"
      />
    ),
    prompt:
      '用 React + TypeScript + Tailwind CSS 实现移动端购物车与吸底结算栏：支持单选/全选双向联动、商品数量步进器、优惠减免实时计算，以及带底部安全区适配的合计金额与结算按钮。',
    promptEn:
      'Build a mobile shopping cart and sticky checkout bar in React + TypeScript + Tailwind CSS with synced select-all checkboxes, quantity steppers, live discount calculation, and safe-area checkout CTA.',
  },
  {
    id: 'mobile-rating-sheet',
    zhTitle: '移动端五星评分与标签评价',
    title: 'Mobile Rating Sheet',
    platform: 'Mobile App',
    category: '移动端交互',
    desc: '五星点选动效 + 快捷好评/槽点标签胶囊 + 补充评价提交。',
    descEn: 'Animated 5-star picker, dynamic quick-feedback tags, comment box, and thank-you state.',
    renderPreview: () => (
      <MiniCardBox
        icon={<Star className="size-3.5 text-amber-400" />}
        titleZh="本次服务体验如何？"
        titleEn="How was your experience?"
        badgeZh="5.0 ★"
        badgeEn="5.0 ★"
        accent="mobile"
        subZh="点亮星级动态切换快捷标签胶囊与提交按钮反馈状态。"
        subEn="Interactive star scale dynamically updates quick tags and submit state."
        actionZh="提交匿名评价"
        actionEn="Submit Feedback"
      />
    ),
    prompt:
      '用 React + TypeScript + Tailwind CSS 实现移动端底部五星评分弹窗：点选星级带弹性缩放动效并动态切换对应快捷评价标签多选胶囊，附补充意见输入框与提交成功反馈态。',
    promptEn:
      'Build a mobile 5-star rating sheet in React + TypeScript + Tailwind CSS with spring star animations, score-dependent quick feedback tag chips, optional textarea, and submitted confirmation state.',
  },
  {
    id: 'mobile-profile-vip',
    zhTitle: '个人中心与黑金会员权益卡',
    title: 'Mobile Profile & VIP Card',
    platform: 'Mobile App',
    category: '移动端内容',
    desc: '用户信息头 + 渐变黑金会员卡 + 订单四宫格 + 功能菜单。',
    descEn: 'Profile header, dark-gold VIP membership card, asset metrics, and grouped settings menu.',
    renderPreview: () => (
      <MiniCardBox
        icon={<User className="size-3.5" />}
        titleZh="齿轮黑金会员 · 等级 5"
        titleEn="Chilun VIP · Tier 5"
        badgeZh="权益"
        badgeEn="Perks"
        accent="mobile"
        subZh="积分、余额与优惠券三栏数据搭配快捷服务入口网格。"
        subEn="Points, balance, and coupon counters with quick service grid."
      />
    ),
    prompt:
      '用 React + TypeScript + Tailwind CSS 构建移动端个人中心页：顶部头像资料栏、金属质感渐变黑金会员卡、积分/余额/券三栏资产数字、4 列订单状态入口与分组功能列表。',
    promptEn:
      'Build a mobile profile screen in React + TypeScript + Tailwind CSS with user avatar header, metallic dark-gold VIP membership card, 3-column asset stats, 4-column order shortcuts, and grouped menu cells.',
  },

  // === 微信小程序 (10) ===
  {
    id: 'mp-home-grid',
    zhTitle: '小程序商城首页金刚区',
    title: 'Mini-Program Home Grid',
    platform: '微信小程序',
    category: '小程序页面',
    desc: '适配右上角胶囊按钮的自定义导航栏 + 搜索条 + 宫格金刚区。',
    descEn: 'Custom capsule-safe header bar, pill search, promo banner, and 4/5-column icon grid.',
    renderPreview: () => <MiniMiniProgramHome />,
    prompt:
      '用微信小程序（WXML/WXSS）与 React + Tailwind 实现商城首页：自定义导航栏避让右上角胶囊安全区、圆角搜索条、轮播横幅及 4/5 列图标金刚区导航。',
    promptEn:
      'Build a mini-program storefront home layout (WeChat WXML/WXSS + React/Tailwind) with a custom capsule-safe top navbar, rounded search bar, promo banner, and 4/5-column quick-entry icon grid.',
  },
  {
    id: 'mp-sku-sheet',
    zhTitle: '小程序商品规格半屏弹窗',
    title: 'Mini-Program SKU Picker',
    platform: '微信小程序',
    category: '小程序电商',
    desc: '缩略图 + 动态价格库存 + 颜色/尺码规格矩阵 + 数量步进。',
    descEn: 'Half-screen SKU sheet with dynamic price/stock, disabled out-of-stock variants, and stepper.',
    renderPreview: () => <MiniSkuSelector />,
    prompt:
      '实现小程序商品规格半屏选择弹窗（React + Tailwind / 小程序双适配）：顶部缩略图与实时价格库存、颜色/尺码互斥矩阵（无库存自动禁用）、数量步进器及底部「加入购物车 / 立即购买」双键。',
    promptEn:
      'Build a half-screen e-commerce SKU picker sheet (React/Tailwind + mini-program friendly) with product thumbnail, live price/stock display, color/size matrix disabling out-of-stock combos, quantity stepper, and dual cart/buy CTAs.',
  },
  {
    id: 'mp-order-tracking',
    zhTitle: '小程序订单与物流追踪页',
    title: 'Mini-Program Order Tracking',
    platform: '微信小程序',
    category: '小程序电商',
    desc: '状态横幅 + 物流节点时间线 + 收货地址 + 底部操作条。',
    descEn: 'Status banner, expandable courier timeline, delivery address card, and sticky action bar.',
    renderPreview: () => (
      <MiniCardBox
        icon={<MapPin className="size-3.5 text-emerald-500" />}
        titleZh="运输中 · 预计今日送达"
        titleEn="In Transit · Arriving Today"
        badgeZh="小程序"
        badgeEn="MiniApp"
        accent="wechat"
        subZh="郑州转运中心已发出，附收件地址、商品清单与确认收货底栏。"
        subEn="Dispatched from hub with courier timeline, address, and confirm bar."
        actionZh="确认收货"
        actionEn="Confirm Receipt"
      />
    ),
    prompt:
      '构建小程序订单详情与物流追踪页：顶部状态渐变横幅、可展开物流节点时间线、收货人地址卡、商品金额明细与底部联系客服/确认收货操作条。',
    promptEn:
      'Build an order detail and shipment tracking page with a status header banner, expandable delivery timeline, recipient address card, itemized order summary, and sticky support / confirm-delivery footer.',
  },
  {
    id: 'mp-coupon-card',
    zhTitle: '小程序缺口优惠券卡片',
    title: 'Mini-Program Coupon Card',
    platform: '微信小程序',
    category: '小程序电商',
    desc: '左右半圆缺口虚线票券布局：大号金额 + 满减门槛 + 三态领取。',
    descEn: 'Perforated ticket card with semicircular side notches, discount figure, and 3 claim states.',
    renderPreview: () => (
      <MiniCardBox
        icon={<Ticket className="size-3.5 text-emerald-500" />}
        titleZh="¥30 满 199 可用"
        titleEn="$10 Off $50+"
        badgeZh="限时"
        badgeEn="Limited"
        accent="wechat"
        subZh="双侧半圆缺口虚线票券，支持未领取、已领取、已过期三态。"
        subEn="Notched ticket layout supporting unclaimed, claimed, and expired states."
        actionZh="立即领取"
        actionEn="Claim Now"
      />
    ),
    prompt:
      '实现经典左右半圆缺口虚线优惠券卡片（CSS radial-gradient 裁切缺口）：左侧大号金额与满减条件、中间虚线分割、右侧标题有效期及「立即领取 / 已领取 / 已过期」三态按钮。',
    promptEn:
      'Build a notched coupon ticket card using CSS radial-gradient side cutouts: bold discount value and threshold on the left, dashed divider, validity details on the right, and Claim / Claimed / Expired states.',
  },
  {
    id: 'mp-qr-member',
    zhTitle: '小程序扫码核销与动态会员码',
    title: 'Mini-Program QR Code Card',
    platform: '微信小程序',
    category: '小程序工具',
    desc: '线下门店核销页：条形码 + 二维码 + 60 秒自动刷新提示 + 资产栏。',
    descEn: 'High-contrast white barcode/QR card with 60s countdown refresh and balance/points bar.',
    renderPreview: () => (
      <MiniCardBox
        icon={<QrCode className="size-3.5 text-emerald-500" />}
        titleZh="门店核销会员码"
        titleEn="Member QR Pass"
        badgeZh="60s刷新"
        badgeEn="60s Auto"
        accent="wechat"
        subZh="高对比纯白扫码区、条码与二维码双码展示及积分余额概览。"
        subEn="High-contrast white scan surface with barcode, QR, and auto-refresh timer."
      />
    ),
    prompt:
      '实现线下门店扫码核销/会员码页面：高对比纯白扫码卡片、条形码与二维码双码展示、60 秒倒计时自动刷新与手动刷新按钮，下方附余额、积分与卡券三栏概览。',
    promptEn:
      'Build an in-store membership QR verification card with a high-contrast white scan surface, barcode + QR display, 60-second auto-refresh countdown with manual reload, and balance/points/coupons summary.',
  },
  {
    id: 'mp-dual-category',
    zhTitle: '小程序双栏联动商品分类页',
    title: 'Mini-Program Dual Category',
    platform: '微信小程序',
    category: '小程序电商',
    desc: '左侧竖向一级分类导航 + 右侧锚点滚动商品网格与加购按钮。',
    descEn: 'Sticky left category rail synced with scrollable right product groups and quick-add cart bar.',
    renderPreview: () => (
      <MiniCardBox
        icon={<ShoppingBag className="size-3.5 text-emerald-500" />}
        titleZh="双栏联动分类选品"
        titleEn="Dual-Pane Catalog"
        badgeZh="点餐/零售"
        badgeEn="Retail"
        accent="wechat"
        subZh="左栏选中绿条指示与右栏滚动同步，附快速加购与悬浮购物车。"
        subEn="Synced left rail indicator, right product groups, quick + buttons, and cart bar."
      />
    ),
    prompt:
      '实现点餐/零售双栏联动商品分类页：左侧固定宽度一级分类吸顶菜单（选中态左侧指示条）、右侧滚动商品分组列表（含快捷加购「+」步进按钮）及吸底悬浮购物车结算条。',
    promptEn:
      'Build a dual-column retail/ordering catalog page with a fixed left category rail (active indicator bar), scroll-synced right product sections with quick +/− add buttons, and a floating bottom cart bar.',
  },
  {
    id: 'mp-address-book',
    zhTitle: '小程序收货地址管理页',
    title: 'Mini-Program Address Book',
    platform: '微信小程序',
    category: '小程序工具',
    desc: '一键导入微信地址 + 默认地址绿标 + 便捷编辑与吸底新增按钮。',
    descEn: 'Address cards with default/home/office tags, quick edit, native import, and sticky add button.',
    renderPreview: () => (
      <MiniCardBox
        icon={<MapPin className="size-3.5 text-emerald-500" />}
        titleZh="郑州市高新区 · 默认"
        titleEn="Default Shipping Address"
        badgeZh="一键导入"
        badgeEn="Import"
        accent="wechat"
        subZh="支持一键导入收货地址、家/公司标签分类与快速编辑切换。"
        subEn="Supports one-tap address import, Home/Work tags, default badge, and quick edit."
        actionZh="+ 新增收货地址"
        actionEn="+ Add New Address"
      />
    ),
    prompt:
      '实现小程序收货地址管理页：顶部一键导入微信地址入口、地址卡片列表（默认/家/公司标签、姓名手机号、详细地址与编辑图标）以及适配底部安全区的吸底「新增地址」主按钮。',
    promptEn:
      'Build a shipping address management list with a one-tap import banner, address cards (Default / Home / Office badges, contact info, edit trigger), and a safe-area sticky Add Address button.',
  },
  {
    id: 'mp-auth-halfsheet',
    zhTitle: '小程序合规授权半屏弹窗',
    title: 'Mini-Program Auth Dialog',
    platform: '微信小程序',
    category: '小程序规范',
    desc: '半屏授权引导：清晰权限说明、隐私协议勾选与主次双按钮。',
    descEn: 'Compliant half-sheet permission dialog with brand header, privacy checkbox, and allow/deny actions.',
    renderPreview: () => (
      <MiniCardBox
        icon={<Lock className="size-3.5 text-emerald-500" />}
        titleZh="申请获取手机号快捷登录"
        titleEn="Phone Number Sign-In"
        badgeZh="合规"
        badgeEn="Verified"
        accent="wechat"
        subZh="品牌标识、权限用途说明、隐私协议勾选与允许/暂不登录双键。"
        subEn="Brand logo, purpose copy, required privacy checkbox, and Allow/Decline actions."
        actionZh="手机号一键登录"
        actionEn="Allow One-Tap Login"
      />
    ),
    prompt:
      '实现符合规范的小程序半屏授权弹窗：包含品牌头像与名称、清晰权限用途说明、必选隐私协议复选框（未勾选点击允许时抖动提示）以及微信绿允许按钮与暂不授权按钮。',
    promptEn:
      'Build a compliant half-sheet authorization dialog featuring a brand header, clear permission scope copy, required privacy checkbox (with shake validation if unchecked), and Allow / Decline action buttons.',
  },
  {
    id: 'mp-floating-service',
    zhTitle: '小程序悬浮客服与分享球',
    title: 'Floating Service Bubble',
    platform: '微信小程序',
    category: '小程序工具',
    desc: '可拖拽自动贴边悬浮入口 + 展开客服/电话/海报分享气泡。',
    descEn: 'Draggable edge-snapping floating bubble expanding into chat, call, and share-poster actions.',
    renderPreview: () => (
      <MiniCardBox
        icon={<MessageCircle className="size-3.5 text-emerald-500" />}
        titleZh="贴边悬浮客服与分享"
        titleEn="Floating Support Orb"
        badgeZh="可拖拽"
        badgeEn="Draggable"
        accent="wechat"
        subZh="支持拖拽后自动吸附屏幕边缘，点击展开客服与海报分享入口。"
        subEn="Snaps to left/right screen edge on release and expands quick support menu."
      />
    ),
    prompt:
      '实现可拖拽自动贴边悬浮客服球（React + Tailwind / 小程序双适配）：支持手指拖拽并松手自动吸附左右边缘，点击展开柔和气泡菜单（在线客服、电话咨询、生成分享海报）。',
    promptEn:
      'Build a draggable edge-snapping floating support button that snaps smoothly to the nearest horizontal screen edge on release and expands a popover menu for live chat, phone support, and poster sharing.',
  },
  {
    id: 'mp-live-banner',
    zhTitle: '小程序直播讲解悬浮商品条',
    title: 'Live Commerce Product Card',
    platform: '微信小程序',
    category: '小程序电商',
    desc: '暗色毛玻璃直播讲解商品卡 + 红色脉冲直播标 + 抢购按钮。',
    descEn: 'Dark frosted live-stream product overlay with pulsing LIVE badge, stock meter, and buy CTA.',
    renderPreview: () => (
      <MiniCardBox
        icon={<Play className="size-3.5 text-rose-500" />}
        titleZh="直播中 · 正在讲解 2 号链接"
        titleEn="LIVE · Highlighted Item #2"
        badgeZh="1.2w 观看"
        badgeEn="12k Live"
        accent="wechat"
        subZh="毛玻璃悬浮商品卡带实时库存提示与一键抢购直达下单。"
        subEn="Frosted floating product card with live stock count and instant buy CTA."
        actionZh="立即抢购"
        actionEn="Buy Now"
      />
    ),
    prompt:
      '实现直播带货底部悬浮讲解商品卡片：暗色毛玻璃背景、红色脉冲「直播中」徽标、商品缩略图与编号角标、划价/秒杀价、实时库存提示与高亮抢购按钮，支持手动收起关闭。',
    promptEn:
      'Build a live-commerce floating product card overlay with dark frosted backdrop, pulsing red LIVE badge, numbered thumbnail, flash-sale pricing, live stock indicator, dismiss button, and high-contrast Buy Now CTA.',
  },
];
