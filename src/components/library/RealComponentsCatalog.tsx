import React, { useState } from 'react';
import {
  AlertCircle,
  ArrowUpDown,
  Bell,
  Calendar,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Home,
  Info,
  Loader2,
  MessageSquare,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  Star,
  Ticket,
  Trash2,
  Upload,
  User,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export interface LiveInteractiveComponent {
  id: string;
  zhTitle: string;
  title: string;
  category: 'basic' | 'form' | 'data' | 'notice' | 'nav' | 'mobile';
  platform: 'Web & 中后台' | 'Mobile / App' | '微信小程序';
  stack: string;
  code: string;
  behaviorEn: string;
  render: () => React.ReactNode;
}

/* ==================== FORM INTERACTIVE ==================== */
function LiveCascader() {
  const tree: Record<string, string[]> = {
    河南: ['郑州', '洛阳', '开封'],
    上海: ['浦东新区', '徐汇区', '静安区'],
    浙江: ['杭州', '宁波', '温州'],
  };
  const [open, setOpen] = useState(false);
  const [prov, setProv] = useState('河南');
  const [city, setCity] = useState('郑州');
  return (
    <div className="relative w-56 text-xs text-zinc-900">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between rounded-lg border border-zinc-300 bg-white px-3 py-2 text-left shadow-xs hover:border-blue-500 cursor-pointer"
      >
        <span className="font-medium">{prov} / {city}</span>
        <ChevronDown className={cn('size-3.5 text-zinc-400 transition-transform', open && 'rotate-180')} />
      </button>
      {open && (
        <div className="absolute top-full left-0 z-20 mt-1.5 grid w-full grid-cols-2 overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-lg">
          <div className="border-r border-zinc-100 py-1">
            {Object.keys(tree).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setProv(p);
                  setCity(tree[p][0]);
                }}
                className={cn(
                  'flex w-full items-center justify-between px-2.5 py-1.5 text-left cursor-pointer',
                  prov === p ? 'bg-blue-50 font-medium text-blue-600' : 'hover:bg-zinc-50'
                )}
              >
                {p} <ChevronRight className="size-3" />
              </button>
            ))}
          </div>
          <div className="py-1">
            {tree[prov].map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setCity(c);
                  setOpen(false);
                }}
                className={cn(
                  'block w-full px-2.5 py-1.5 text-left cursor-pointer',
                  city === c ? 'font-medium text-blue-600' : 'hover:bg-zinc-50'
                )}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function LiveSearchSelect() {
  const opts = ['React 19', 'Vue 3', 'Tailwind v4', 'TypeScript', '微信小程序'];
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const [val, setVal] = useState('React 19');
  const list = opts.filter((o) => o.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="relative w-56 text-xs text-zinc-900">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between rounded-lg border border-zinc-300 bg-white px-3 py-2 cursor-pointer"
      >
        <span>{val}</span>
        <ChevronDown className="size-3.5 text-zinc-400" />
      </button>
      {open && (
        <div className="absolute top-full left-0 z-20 mt-1 w-full rounded-lg border border-zinc-200 bg-white p-1.5 shadow-lg">
          <div className="mb-1 flex items-center gap-1.5 rounded border border-zinc-200 px-2 py-1">
            <Search className="size-3 text-zinc-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="搜索选项..."
              className="w-full bg-transparent text-[11px] outline-none"
            />
          </div>
          {list.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => {
                setVal(item);
                setOpen(false);
              }}
              className={cn(
                'flex w-full items-center justify-between rounded px-2 py-1 text-left cursor-pointer',
                val === item ? 'bg-blue-50 text-blue-600 font-medium' : 'hover:bg-zinc-50'
              )}
            >
              {item} {val === item && <Check className="size-3" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function LiveSlider() {
  const [v, setV] = useState(64);
  return (
    <div className="w-56 space-y-2 rounded-xl border border-zinc-200 bg-white p-3.5 text-xs text-zinc-900">
      <div className="flex items-center justify-between">
        <span className="font-medium">音量 / 权重滑块</span>
        <span className="rounded bg-blue-50 px-1.5 py-0.5 font-mono font-semibold text-blue-600">{v}%</span>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={v}
        onChange={(e) => setV(Number(e.target.value))}
        className="w-full accent-blue-600 cursor-pointer"
      />
    </div>
  );
}

function LiveRate() {
  const [score, setScore] = useState(4);
  return (
    <div className="flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-zinc-900">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" onClick={() => setScore(n)} className="cursor-pointer transition-transform hover:scale-115">
          <Star className={cn('size-5', n <= score ? 'fill-amber-400 text-amber-400' : 'text-zinc-300')} />
        </button>
      ))}
      <span className="ml-1 font-mono text-xs font-semibold text-amber-600">{score}.0</span>
    </div>
  );
}

function LiveInputNumber() {
  const [n, setN] = useState(3);
  return (
    <div className="inline-flex items-center overflow-hidden rounded-lg border border-zinc-300 bg-white text-zinc-900">
      <button type="button" onClick={() => setN((v) => Math.max(1, v - 1))} className="px-3 py-2 hover:bg-zinc-100 cursor-pointer">
        <Minus className="size-3.5" />
      </button>
      <span className="w-12 border-x border-zinc-200 py-1.5 text-center font-mono text-sm font-semibold">{n}</span>
      <button type="button" onClick={() => setN((v) => Math.min(99, v + 1))} className="px-3 py-2 hover:bg-zinc-100 cursor-pointer">
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}

function LiveInputTag() {
  const [tags, setTags] = useState(['React', 'Tailwind']);
  const [draft, setDraft] = useState('');
  const add = () => {
    const t = draft.trim();
    if (t && !tags.includes(t) && tags.length < 5) setTags([...tags, t]);
    setDraft('');
  };
  return (
    <div className="flex w-60 flex-wrap items-center gap-1.5 rounded-lg border border-zinc-300 bg-white p-2 text-xs text-zinc-900">
      {tags.map((t) => (
        <span key={t} className="inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
          {t}
          <button type="button" onClick={() => setTags(tags.filter((x) => x !== t))} className="cursor-pointer hover:text-blue-900">
            <X className="size-2.5" />
          </button>
        </span>
      ))}
      <input
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && add()}
        placeholder="回车添加标签"
        className="min-w-[72px] flex-1 bg-transparent text-[11px] outline-none"
      />
    </div>
  );
}

function LiveSegmented() {
  const opts = ['日视图', '周视图', '月视图'];
  const [active, setActive] = useState('周视图');
  return (
    <div className="inline-flex rounded-lg bg-zinc-200/80 p-1 text-xs text-zinc-700">
      {opts.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => setActive(o)}
          className={cn(
            'rounded-md px-3 py-1.5 font-medium transition-all cursor-pointer',
            active === o ? 'bg-white text-zinc-900 shadow-xs' : 'hover:text-zinc-900'
          )}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function LiveColorPicker() {
  const [c, setC] = useState('#4F46E5');
  return (
    <div className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-xs text-zinc-900">
      <input type="color" value={c} onChange={(e) => setC(e.target.value.toUpperCase())} className="size-8 cursor-pointer rounded border-0 bg-transparent" />
      <div>
        <div className="font-mono font-semibold">{c}</div>
        <div className="text-[10px] text-zinc-500">点击色块实时取色</div>
      </div>
    </div>
  );
}

function LiveDatePicker() {
  const [day, setDay] = useState(18);
  return (
    <div className="w-56 rounded-xl border border-zinc-200 bg-white p-3 text-xs text-zinc-900 shadow-xs">
      <div className="mb-2 flex items-center justify-between font-semibold">
        <span className="inline-flex items-center gap-1"><Calendar className="size-3.5 text-blue-600" /> 2026 年 12 月</span>
        <span className="font-mono text-[10px] text-blue-600">12-{day}</span>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[10px]">
        {[14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27].map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => setDay(d)}
            className={cn(
              'rounded py-1 cursor-pointer',
              day === d ? 'bg-blue-600 font-semibold text-white' : 'hover:bg-zinc-100'
            )}
          >
            {d}
          </button>
        ))}
      </div>
    </div>
  );
}

function LiveTransfer() {
  const [left, setLeft] = useState(['权限管理', '日志审计', '导出 Excel']);
  const [right, setRight] = useState(['仪表盘']);
  const moveRight = () => {
    if (!left.length) return;
    setRight([...right, left[0]]);
    setLeft(left.slice(1));
  };
  const moveLeft = () => {
    if (!right.length) return;
    setLeft([...left, right[0]]);
    setRight(right.slice(1));
  };
  return (
    <div className="flex items-center gap-2 text-[10px] text-zinc-900">
      <div className="h-24 w-24 overflow-hidden rounded-lg border border-zinc-200 bg-white p-1.5">
        <div className="mb-1 border-b border-zinc-100 pb-0.5 font-semibold text-zinc-500">可选 ({left.length})</div>
        {left.map((x) => <div key={x} className="truncate py-0.5">{x}</div>)}
      </div>
      <div className="flex flex-col gap-1">
        <button type="button" onClick={moveRight} className="rounded border border-zinc-300 bg-white p-1 hover:bg-blue-50 cursor-pointer"><ChevronRight className="size-3" /></button>
        <button type="button" onClick={moveLeft} className="rounded border border-zinc-300 bg-white p-1 hover:bg-blue-50 cursor-pointer"><ChevronLeft className="size-3" /></button>
      </div>
      <div className="h-24 w-24 overflow-hidden rounded-lg border border-zinc-200 bg-white p-1.5">
        <div className="mb-1 border-b border-zinc-100 pb-0.5 font-semibold text-blue-600">已选 ({right.length})</div>
        {right.map((x) => <div key={x} className="truncate py-0.5">{x}</div>)}
      </div>
    </div>
  );
}

function LiveOtpInput() {
  const [code, setCode] = useState(['4', '8', '2', '9']);
  return (
    <div className="flex items-center gap-2 text-zinc-900">
      {code.map((digit, i) => (
        <input
          key={i}
          maxLength={1}
          value={digit}
          onChange={(e) => {
            const next = [...code];
            next[i] = e.target.value.replace(/\D/g, '');
            setCode(next);
          }}
          className="size-10 rounded-lg border border-zinc-300 bg-white text-center font-mono text-base font-bold outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20"
        />
      ))}
    </div>
  );
}

function LiveUploadDropzone() {
  const [count, setCount] = useState(0);
  return (
    <button
      type="button"
      onClick={() => setCount((c) => c + 1)}
      className="flex w-60 flex-col items-center gap-1 rounded-xl border-2 border-dashed border-zinc-300 bg-white px-4 py-4 text-xs text-zinc-700 transition-colors hover:border-blue-500 hover:bg-blue-50/40 cursor-pointer"
    >
      <Upload className="size-5 text-blue-600" />
      <span className="font-medium">{count > 0 ? `已模拟上传 ${count} 个文件` : '点击或拖拽文件上传'}</span>
      <span className="text-[10px] text-zinc-400">支持 PNG / SVG / PDF，≤ 10MB</span>
    </button>
  );
}

/* ==================== DATA INTERACTIVE ==================== */
function LiveSortableTable() {
  const [asc, setAsc] = useState(false);
  const rows = [
    { name: 'Chilun Pro', score: 98, status: '运行中' },
    { name: 'Design Token', score: 86, status: '运行中' },
    { name: 'AI Engine', score: 94, status: '维护中' },
  ].sort((a, b) => (asc ? a.score - b.score : b.score - a.score));
  return (
    <div className="w-64 overflow-hidden rounded-lg border border-zinc-200 bg-white text-[11px] text-zinc-900">
      <div className="grid grid-cols-3 border-b border-zinc-200 bg-zinc-50 px-2.5 py-1.5 font-semibold">
        <span>服务</span>
        <button type="button" onClick={() => setAsc((v) => !v)} className="inline-flex items-center gap-0.5 text-blue-600 cursor-pointer">
          评分 <ArrowUpDown className="size-2.5" />
        </button>
        <span className="text-right">状态</span>
      </div>
      {rows.map((r) => (
        <div key={r.name} className="grid grid-cols-3 border-b border-zinc-100 px-2.5 py-1.5 last:border-0">
          <span className="truncate font-medium">{r.name}</span>
          <span className="font-mono">{r.score}</span>
          <span className={cn('text-right text-[10px]', r.status === '运行中' ? 'text-emerald-600' : 'text-amber-600')}>● {r.status}</span>
        </div>
      ))}
    </div>
  );
}

function LiveCheckTree() {
  const [checked, setChecked] = useState<string[]>(['按钮', '表格']);
  const toggle = (k: string) =>
    setChecked((prev) => (prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]));
  return (
    <div className="w-56 space-y-1 rounded-xl border border-zinc-200 bg-white p-3 text-xs text-zinc-900">
      <div className="font-semibold">▾ Chilun UI 组件树</div>
      {['按钮', '表单', '表格'].map((n) => (
        <label key={n} className="flex cursor-pointer items-center gap-2 pl-4 text-[11px]">
          <input type="checkbox" checked={checked.includes(n)} onChange={() => toggle(n)} className="accent-blue-600" />
          <span>{n}组件模块</span>
        </label>
      ))}
    </div>
  );
}

function LivePagination() {
  const [p, setP] = useState(2);
  return (
    <div className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white p-1.5 text-xs text-zinc-900">
      <button type="button" onClick={() => setP((v) => Math.max(1, v - 1))} className="rounded p-1 hover:bg-zinc-100 cursor-pointer"><ChevronLeft className="size-3.5" /></button>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" onClick={() => setP(n)} className={cn('size-7 rounded font-mono text-xs cursor-pointer', p === n ? 'bg-blue-600 font-semibold text-white' : 'hover:bg-zinc-100')}>
          {n}
        </button>
      ))}
      <button type="button" onClick={() => setP((v) => Math.min(5, v + 1))} className="rounded p-1 hover:bg-zinc-100 cursor-pointer"><ChevronRight className="size-3.5" /></button>
    </div>
  );
}

function LiveProgressInteractive() {
  const [pct, setPct] = useState(72);
  return (
    <div className="w-60 space-y-2 rounded-xl border border-zinc-200 bg-white p-3.5 text-xs text-zinc-900">
      <div className="flex items-center justify-between">
        <span className="font-medium">构建进度</span>
        <span className="font-mono font-semibold text-blue-600">{pct}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-100">
        <div className="h-full rounded-full bg-blue-600 transition-all duration-300" style={{ width: `${pct}%` }} />
      </div>
      <div className="flex justify-end gap-1.5 text-[10px]">
        <button type="button" onClick={() => setPct((v) => Math.max(0, v - 15))} className="rounded border border-zinc-200 px-2 py-0.5 hover:bg-zinc-50 cursor-pointer">-15%</button>
        <button type="button" onClick={() => setPct((v) => Math.min(100, v + 15))} className="rounded border border-zinc-200 px-2 py-0.5 hover:bg-zinc-50 cursor-pointer">+15%</button>
      </div>
    </div>
  );
}

function LiveCollapse() {
  const [open, setOpen] = useState(0);
  const list = [
    ['一致性设计规范', '遵循极简黑白灰与统一圆角节奏。'],
    ['无障碍键盘交互', '全部交互组件支持 Tab 与 Esc 焦点管理。'],
  ];
  return (
    <div className="w-60 divide-y divide-zinc-200 overflow-hidden rounded-xl border border-zinc-200 bg-white text-xs text-zinc-900">
      {list.map(([t, b], i) => (
        <div key={t}>
          <button type="button" onClick={() => setOpen(open === i ? -1 : i)} className="flex w-full items-center justify-between px-3 py-2 font-medium cursor-pointer">
            <span>{t}</span>
            {open === i ? <ChevronUp className="size-3.5 text-zinc-400" /> : <ChevronDown className="size-3.5 text-zinc-400" />}
          </button>
          {open === i && <div className="bg-zinc-50 px-3 py-2 text-[10px] text-zinc-600">{b}</div>}
        </div>
      ))}
    </div>
  );
}

function LiveSkeletonToggle() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="w-60 space-y-2.5 rounded-xl border border-zinc-200 bg-white p-3 text-xs text-zinc-900">
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-medium text-zinc-500">{loading ? '骨架屏加载中' : '真实数据已渲染'}</span>
        <button type="button" onClick={() => setLoading((v) => !v)} className="rounded bg-zinc-900 px-2 py-0.5 text-[10px] text-white cursor-pointer">
          切换状态
        </button>
      </div>
      {loading ? (
        <div className="flex items-center gap-2.5">
          <div className="size-9 animate-pulse rounded-full bg-zinc-200" />
          <div className="flex-1 space-y-1.5">
            <div className="h-2.5 w-3/4 animate-pulse rounded bg-zinc-200" />
            <div className="h-2 w-1/2 animate-pulse rounded bg-zinc-100" />
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-2.5">
          <div className="flex size-9 items-center justify-center rounded-full bg-blue-600 font-bold text-white">C</div>
          <div>
            <div className="font-semibold">齿轮科技设计系统</div>
            <div className="text-[10px] text-zinc-500">骨架屏平滑切换完成</div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ==================== NOTICE INTERACTIVE ==================== */
function LiveToastTrigger() {
  const [msg, setMsg] = useState<string | null>(null);
  return (
    <div className="flex flex-col items-center gap-2 text-xs text-zinc-900">
      <div className="flex gap-1.5">
        <button type="button" onClick={() => setMsg('✓ 配置已成功保存')} className="rounded-md bg-emerald-600 px-3 py-1.5 font-medium text-white cursor-pointer">成功提示</button>
        <button type="button" onClick={() => setMsg('⚠ 网络延迟稍高')} className="rounded-md bg-amber-500 px-3 py-1.5 font-medium text-white cursor-pointer">警告提示</button>
      </div>
      {msg && (
        <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-[11px] font-medium shadow-md">
          <span>{msg}</span>
          <button type="button" onClick={() => setMsg(null)} className="text-zinc-400 hover:text-zinc-700 cursor-pointer"><X className="size-3" /></button>
        </div>
      )}
    </div>
  );
}

function LivePopconfirm() {
  const [ask, setAsk] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <div className="relative flex flex-col items-center text-xs text-zinc-900">
      {ask && (
        <div className="mb-2 w-48 rounded-lg border border-zinc-200 bg-white p-2.5 shadow-lg">
          <div className="flex items-center gap-1 font-medium text-rose-600"><AlertCircle className="size-3.5" /> 确认删除此记录？</div>
          <div className="mt-2 flex justify-end gap-1.5 text-[10px]">
            <button type="button" onClick={() => setAsk(false)} className="rounded border border-zinc-200 px-2 py-0.5 cursor-pointer">取消</button>
            <button type="button" onClick={() => { setDone(true); setAsk(false); }} className="rounded bg-rose-600 px-2 py-0.5 text-white cursor-pointer">确定</button>
          </div>
        </div>
      )}
      <button type="button" onClick={() => { setDone(false); setAsk((v) => !v); }} className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 font-medium text-rose-600 cursor-pointer">
        <Trash2 className="size-3.5" /> {done ? '已删除（点击重置）' : '点击触发气泡确认'}
      </button>
    </div>
  );
}

function LiveInlineDialog() {
  const [open, setOpen] = useState(true);
  return open ? (
    <div className="w-60 rounded-xl border border-zinc-200 bg-white p-3.5 text-xs text-zinc-900 shadow-lg">
      <div className="flex items-center justify-between font-semibold">
        <span className="inline-flex items-center gap-1"><Info className="size-3.5 text-blue-600" /> 发布确认对话框</span>
        <button type="button" onClick={() => setOpen(false)} className="text-zinc-400 cursor-pointer"><X className="size-3.5" /></button>
      </div>
      <p className="mt-1.5 text-[10px] text-zinc-500">即将把最新设计 Token 同步到生产环境。</p>
      <div className="mt-3 flex justify-end gap-1.5 text-[10px]">
        <button type="button" onClick={() => setOpen(false)} className="rounded border border-zinc-200 px-2.5 py-1 cursor-pointer">取消</button>
        <button type="button" onClick={() => setOpen(false)} className="rounded bg-zinc-900 px-2.5 py-1 text-white cursor-pointer">确认发布</button>
      </div>
    </div>
  ) : (
    <button type="button" onClick={() => setOpen(true)} className="rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white cursor-pointer">
      重新打开 Dialog 对话框
    </button>
  );
}

function LiveLoadingButton() {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      onClick={() => {
        setBusy(true);
        setTimeout(() => setBusy(false), 1200);
      }}
      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white shadow-xs transition-opacity hover:bg-blue-700 cursor-pointer"
    >
      {busy && <Loader2 className="size-3.5 animate-spin" />}
      <span>{busy ? '正在提交请求...' : '点击测试加载态按钮'}</span>
    </button>
  );
}

/* ==================== NAV INTERACTIVE ==================== */
function LiveTabs() {
  const [t, setT] = useState(0);
  const labels = ['概览', '配置', '日志'];
  const contents = ['核心指标运行健康，P99 延迟 18ms。', '已开启自动深浅色与 Tailwind v4。', '今日已完成 14 次平滑灰度发布。'];
  return (
    <div className="w-60 overflow-hidden rounded-xl border border-zinc-200 bg-white text-xs text-zinc-900">
      <div className="flex border-b border-zinc-200 bg-zinc-50">
        {labels.map((l, i) => (
          <button key={l} type="button" onClick={() => setT(i)} className={cn('flex-1 py-2 font-medium cursor-pointer', t === i ? 'border-b-2 border-blue-600 bg-white text-blue-600' : 'text-zinc-500')}>
            {l}
          </button>
        ))}
      </div>
      <div className="p-3 text-[11px] text-zinc-600">{contents[t]}</div>
    </div>
  );
}

function LiveSteps() {
  const [s, setS] = useState(1);
  return (
    <div className="w-64 space-y-3 rounded-xl border border-zinc-200 bg-white p-3.5 text-xs text-zinc-900">
      <div className="flex items-center justify-between text-[10px]">
        {['需求', '设计', '上线'].map((lbl, i) => (
          <React.Fragment key={lbl}>
            <div className="flex items-center gap-1">
              <span className={cn('inline-flex size-5 items-center justify-center rounded-full font-mono text-[10px] font-semibold', i <= s ? 'bg-blue-600 text-white' : 'bg-zinc-200 text-zinc-600')}>
                {i < s ? '✓' : i + 1}
              </span>
              <span className={cn(i <= s ? 'font-semibold text-zinc-900' : 'text-zinc-400')}>{lbl}</span>
            </div>
            {i < 2 && <span className={cn('h-0.5 flex-1 mx-1.5', i < s ? 'bg-blue-600' : 'bg-zinc-200')} />}
          </React.Fragment>
        ))}
      </div>
      <div className="flex justify-end gap-1.5 text-[10px]">
        <button type="button" onClick={() => setS((v) => Math.max(0, v - 1))} className="rounded border border-zinc-200 px-2 py-0.5 cursor-pointer">上一步</button>
        <button type="button" onClick={() => setS((v) => (v >= 2 ? 0 : v + 1))} className="rounded bg-blue-600 px-2 py-0.5 text-white cursor-pointer">下一步</button>
      </div>
    </div>
  );
}

function LiveDropdown() {
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState('快捷操作');
  return (
    <div className="relative text-xs text-zinc-900">
      <button type="button" onClick={() => setOpen((o) => !o)} className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 bg-white px-3.5 py-2 font-medium cursor-pointer">
        <span>{picked}</span>
        <ChevronDown className="size-3.5 text-zinc-400" />
      </button>
      {open && (
        <div className="absolute top-full left-0 z-20 mt-1 w-36 rounded-lg border border-zinc-200 bg-white p-1 shadow-lg">
          {['复制链接', '导出 JSON', '归档项目'].map((x) => (
            <button key={x} type="button" onClick={() => { setPicked(x); setOpen(false); }} className="block w-full rounded px-2.5 py-1.5 text-left hover:bg-zinc-100 cursor-pointer">
              {x}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ==================== MOBILE & 微信小程序 INTERACTIVE ==================== */
function LiveMpTabbar() {
  const [idx, setIdx] = useState(0);
  const tabs = [
    { name: '首页', Icon: Home },
    { name: '消息', Icon: MessageSquare },
    { name: '购物车', Icon: ShoppingCart },
    { name: '我的', Icon: User },
  ];
  return (
    <div className="w-60 overflow-hidden rounded-2xl border border-zinc-200 bg-white text-zinc-900 shadow-xs">
      <div className="bg-zinc-50 py-5 text-center text-xs font-semibold text-zinc-700">小程序 · {tabs[idx].name}</div>
      <div className="grid grid-cols-4 border-t border-zinc-100 py-1.5">
        {tabs.map(({ name, Icon }, i) => (
          <button key={name} type="button" onClick={() => setIdx(i)} className={cn('flex flex-col items-center gap-0.5 text-[10px] cursor-pointer', idx === i ? 'font-semibold text-[#07C160]' : 'text-zinc-400')}>
            <Icon className="size-3.5" />
            {name}
          </button>
        ))}
      </div>
    </div>
  );
}

function LiveMpSkuPicker() {
  const [color, setColor] = useState('曜石黑');
  const [cap, setCap] = useState('256G');
  return (
    <div className="w-60 space-y-2 rounded-2xl border border-zinc-200 bg-white p-3 text-xs text-zinc-900 shadow-xs">
      <div className="flex items-center justify-between">
        <span className="font-semibold">SKU 规格选择</span>
        <span className="font-mono font-bold text-[#07C160]">{cap === '512G' ? '¥3,499' : '¥2,999'}</span>
      </div>
      <div className="flex gap-1.5 text-[10px]">
        {['曜石黑', '远峰蓝'].map((c) => (
          <button key={c} type="button" onClick={() => setColor(c)} className={cn('rounded-md border px-2 py-1 cursor-pointer', color === c ? 'border-[#07C160] bg-[#07C160]/10 font-medium text-[#07C160]' : 'border-zinc-200')}>
            {c}
          </button>
        ))}
        {['256G', '512G'].map((s) => (
          <button key={s} type="button" onClick={() => setCap(s)} className={cn('rounded-md border px-2 py-1 cursor-pointer', cap === s ? 'border-[#07C160] bg-[#07C160]/10 font-medium text-[#07C160]' : 'border-zinc-200')}>
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}

function LiveMpSwipeCell() {
  const [swiped, setSwiped] = useState(false);
  return (
    <div className="relative w-60 overflow-hidden rounded-xl border border-zinc-200 bg-white text-xs text-zinc-900">
      <div className="flex items-center">
        <div
          onClick={() => setSwiped((v) => !v)}
          className={cn('flex w-full shrink-0 cursor-pointer items-center justify-between bg-white px-3.5 py-3 transition-transform duration-200', swiped && '-translate-x-16')}
        >
          <div>
            <div className="font-medium">左滑操作单元格</div>
            <div className="text-[10px] text-zinc-400">点击卡片模拟左滑展开</div>
          </div>
          <span className="text-[10px] text-zinc-400">‹ 滑动</span>
        </div>
        <button
          type="button"
          onClick={() => setSwiped(false)}
          className="absolute top-0 right-0 flex h-full w-16 items-center justify-center bg-rose-500 text-xs font-medium text-white cursor-pointer"
        >
          删除
        </button>
      </div>
    </div>
  );
}

function LiveMpCoupon() {
  const [claimed, setClaimed] = useState(false);
  return (
    <div className="flex w-60 overflow-hidden rounded-xl border border-emerald-200 bg-white text-zinc-900 shadow-xs">
      <div className="flex w-20 flex-col items-center justify-center bg-[#07C160] p-2 text-white">
        <div className="font-mono text-lg font-bold">¥30</div>
        <div className="text-[9px] opacity-90">满199可用</div>
      </div>
      <div className="flex flex-1 items-center justify-between px-3 py-2.5 text-xs">
        <div>
          <div className="inline-flex items-center gap-1 font-semibold"><Ticket className="size-3 text-[#07C160]" /> 新人专享券</div>
          <div className="mt-0.5 text-[10px] text-zinc-400">2026.12.31 截止</div>
        </div>
        <button
          type="button"
          onClick={() => setClaimed((v) => !v)}
          className={cn('rounded-full px-2.5 py-1 text-[10px] font-medium cursor-pointer', claimed ? 'bg-zinc-100 text-zinc-500' : 'bg-[#07C160] text-white')}
        >
          {claimed ? '已领取' : '领取'}
        </button>
      </div>
    </div>
  );
}

function LiveMpNumberKeyboard() {
  const [val, setVal] = useState('128');
  return (
    <div className="w-56 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 p-2 text-zinc-900">
      <div className="mb-1.5 flex items-center justify-between rounded-md bg-white px-2.5 py-1 font-mono text-xs font-bold">
        <span>¥ {val || '0'}</span>
        <button type="button" onClick={() => setVal('')} className="text-[10px] font-normal text-zinc-400 cursor-pointer">清空</button>
      </div>
      <div className="grid grid-cols-3 gap-1 text-center font-mono text-xs font-semibold">
        {['1', '2', '3', '4', '5', '6'].map((k) => (
          <button key={k} type="button" onClick={() => setVal((v) => (v + k).slice(0, 6))} className="rounded bg-white py-1.5 shadow-2xs active:bg-zinc-200 cursor-pointer">
            {k}
          </button>
        ))}
      </div>
    </div>
  );
}

function LiveMpNoticeBar() {
  const [show, setShow] = useState(true);
  return show ? (
    <div className="flex w-60 items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-[11px] text-amber-800 border border-amber-200">
      <Bell className="size-3.5 shrink-0 text-amber-500" />
      <span className="truncate flex-1">系统公告：微信小程序新版本已全量上线</span>
      <button type="button" onClick={() => setShow(false)} className="cursor-pointer"><X className="size-3" /></button>
    </div>
  ) : (
    <button type="button" onClick={() => setShow(true)} className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs text-zinc-700 cursor-pointer">
      恢复公告栏
    </button>
  );
}

export const REAL_INTERACTIVE_COMPONENTS: LiveInteractiveComponent[] = [
  // Basic
  {
    id: 'live-basic-loading-btn',
    zhTitle: '加载反馈按钮',
    title: 'Interactive Loading Button',
    category: 'basic',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveLoadingButton />,
    code: `点击切换异步加载态，显示旋转 Spinner 并自动禁用防重复提交`,
    behaviorEn: 'Click toggles async loading state with spinning loader and disabled duplicate-submit guard',
  },
  // Form
  {
    id: 'live-form-cascader',
    zhTitle: '多级联动级联选择器',
    title: 'Multi-Level Cascader',
    category: 'form',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveCascader />,
    code: `多级省市联动面板，点击展开双栏选择并实时回填完整路径`,
    behaviorEn: 'Multi-column hierarchical region dropdown that expands cascaded panels and updates selected path',
  },
  {
    id: 'live-form-search-select',
    zhTitle: '可检索下拉选择器',
    title: 'Searchable Select Dropdown',
    category: 'form',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveSearchSelect />,
    code: `下拉面板内置关键词实时过滤、空状态处理与选中勾号回显`,
    behaviorEn: 'Dropdown select with inline keyword filtering, checkmark indicator, and keyboard navigation',
  },
  {
    id: 'live-form-datepicker',
    zhTitle: '交互式日期选择器',
    title: 'Interactive DatePicker',
    category: 'form',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveDatePicker />,
    code: `7 列月历网格支持点选日期、高亮当前选中态并回显格式化日期`,
    behaviorEn: '7-column calendar popover allowing date selection with active highlight and formatted value',
  },
  {
    id: 'live-form-slider',
    zhTitle: '数值实时滑块',
    title: 'Interactive Range Slider',
    category: 'form',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveSlider />,
    code: `平滑拖拽调节范围值并实时联动等宽百分比标签显示`,
    behaviorEn: 'Smooth range input slider with live tabular percentage readout badge',
  },
  {
    id: 'live-form-rate',
    zhTitle: '五星互动评分',
    title: 'Star Rating Input',
    category: 'form',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveRate />,
    code: `支持悬停预览与点击点亮 1–5 星并实时同步右侧分值`,
    behaviorEn: 'Interactive 1–5 star selector with hover scale feedback and synchronized numeric score',
  },
  {
    id: 'live-form-input-number',
    zhTitle: '数字步进输入框',
    title: 'Numeric Stepper Input',
    category: 'form',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveInputNumber />,
    code: `带最小/最大值边界保护的左右加减数字步进控件`,
    behaviorEn: 'Increment/decrement numeric stepper enforcing min/max bounds with disabled boundary buttons',
  },
  {
    id: 'live-form-input-tag',
    zhTitle: '动态标签输入框',
    title: 'Dynamic Tag Input',
    category: 'form',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveInputTag />,
    code: `回车键新增去重标签、点击叉号或退格删除标签的多值输入框`,
    behaviorEn: 'Multi-value tag input adding deduplicated chips on Enter and removing via close button or Backspace',
  },
  {
    id: 'live-form-segmented',
    zhTitle: '分段控制器',
    title: 'Segmented Control',
    category: 'form',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveSegmented />,
    code: `日/周/月等互斥选项平滑切换的分段胶囊控制器`,
    behaviorEn: 'Mutually exclusive pill track switcher with elevated active segment indicator',
  },
  {
    id: 'live-form-color-picker',
    zhTitle: '实时取色器',
    title: 'Color Picker Control',
    category: 'form',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveColorPicker />,
    code: `色盘选取与快捷预设色联动更新并实时展示大写 HEX 色值`,
    behaviorEn: 'Color swatch & native picker synchronized with live uppercase HEX readout',
  },
  {
    id: 'live-form-transfer',
    zhTitle: '双栏穿梭框',
    title: 'Dual-List Transfer',
    category: 'form',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveTransfer />,
    code: `左右双栏勾选权限或字段项并通过方向按钮实时穿梭分配`,
    behaviorEn: 'Dual-pane selection list transferring checked items cleanly between source and target lists',
  },
  {
    id: 'live-form-otp',
    zhTitle: '分段验证码输入框',
    title: 'OTP Verification Input',
    category: 'form',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveOtpInput />,
    code: `独立格数字验证码输入，支持自动跳格、退格回退、粘贴填充与聚焦高亮`,
    behaviorEn: 'Segmented verification code cells with auto-advance, backspace focus shift, and paste support',
  },
  {
    id: 'live-form-upload',
    zhTitle: '拖拽文件上传区',
    title: 'Drag & Drop File Upload',
    category: 'form',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveUploadDropzone />,
    code: `虚线拖拽与点击选文件上传区，带拖入高亮、文件列表与数量反馈`,
    behaviorEn: 'Dashed drag-and-drop / click file dropzone with drag-over highlight and uploaded file feedback',
  },
  // Data
  {
    id: 'live-data-sortable-table',
    zhTitle: '可排序状态表格',
    title: 'Sortable Data Table',
    category: 'data',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveSortableTable />,
    code: `点击列头实时切换升降序重排数据，搭配状态指示圆点与等宽数字`,
    behaviorEn: 'Data table with clickable column headers toggling ascending/descending sort and status badges',
  },
  {
    id: 'live-data-tree',
    zhTitle: '可勾选树形控件',
    title: 'Checkable Tree View',
    category: 'data',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveCheckTree />,
    code: `支持父子节点展开折叠、复选框多选联动与层级缩进`,
    behaviorEn: 'Hierarchical expandable tree supporting parent-child checkbox cascade and keyboard focus',
  },
  {
    id: 'live-data-pagination',
    zhTitle: '交互分页器',
    title: 'Interactive Pagination',
    category: 'data',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LivePagination />,
    code: `支持上一页、下一页禁用边界保护与页码直达激活高亮`,
    behaviorEn: 'Pagination bar with previous/next boundary states, active page indicator, and ellipsis handling',
  },
  {
    id: 'live-data-progress',
    zhTitle: '动态进度条',
    title: 'Interactive Progress Bar',
    category: 'data',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveProgressInteractive />,
    code: `平滑宽度过渡、百分比实时更新与完成态语义变色`,
    behaviorEn: 'Smooth animated progress bar with live percentage label and semantic completion styling',
  },
  {
    id: 'live-data-collapse',
    zhTitle: '交互折叠面板',
    title: 'Interactive Collapse Panel',
    category: 'data',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveCollapse />,
    code: `手风琴式单选/多选平滑展开收起分组面板，带指示箭头旋转`,
    behaviorEn: 'Grouped collapsible accordion panels with rotating chevron indicator and smooth height transition',
  },
  {
    id: 'live-data-skeleton',
    zhTitle: '骨架屏加载切换',
    title: 'Skeleton Loading Switch',
    category: 'data',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveSkeletonToggle />,
    code: `脉动占位骨架屏与真实卡片内容无缝切换对比，零布局抖动`,
    behaviorEn: 'Pulsing skeleton placeholder matching real card dimensions for zero layout shift on load',
  },
  // Notice
  {
    id: 'live-notice-toast',
    zhTitle: '全局轻提示触发器',
    title: 'Interactive Toast Trigger',
    category: 'notice',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveToastTrigger />,
    code: `点击触发成功/警告/错误多语义轻提示，支持自动消失与手动关闭`,
    behaviorEn: 'Multi-variant toast notification queue with auto-dismiss timer and manual close action',
  },
  {
    id: 'live-notice-popconfirm',
    zhTitle: '气泡二次确认框',
    title: 'Interactive Popconfirm',
    category: 'notice',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LivePopconfirm />,
    code: `高危删除操作前就地锚定弹出轻量化气泡确认框，含取消与危险确认键`,
    behaviorEn: 'Inline anchored confirmation popover for destructive actions with cancel and danger confirm controls',
  },
  {
    id: 'live-notice-dialog',
    zhTitle: '确认模态对话框',
    title: 'Confirmation Dialog',
    category: 'notice',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveInlineDialog />,
    code: `带半透明遮罩、Esc 关闭、标题说明与取消/确认操作栏的标准弹窗`,
    behaviorEn: 'Accessible modal confirmation dialog with dimmed backdrop, Esc dismiss, and footer actions',
  },
  // Nav
  {
    id: 'live-nav-tabs',
    zhTitle: '交互选项卡',
    title: 'Interactive Tabs Panel',
    category: 'nav',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveTabs />,
    code: `底部指示条高亮切换多标签面板内容，支持键盘左右键切换`,
    behaviorEn: 'Underline-indicator tab bar switching panel views with ARIA tab roles and arrow-key support',
  },
  {
    id: 'live-nav-steps',
    zhTitle: '可交互步骤条',
    title: 'Interactive Stepper',
    category: 'nav',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveSteps />,
    code: `区分已完成打勾、当前进行高亮与待完成三态，连接线随进度变色`,
    behaviorEn: 'Multi-step progress indicator distinguishing completed (check), active, and pending steps with synced connectors',
  },
  {
    id: 'live-nav-dropdown',
    zhTitle: '下拉操作菜单',
    title: 'Dropdown Menu',
    category: 'nav',
    platform: 'Web & 中后台',
    stack: 'React + Tailwind',
    render: () => <LiveDropdown />,
    code: `点击展开带图标与分割线的操作菜单项，点击外部或 Esc 自动收起`,
    behaviorEn: 'Action dropdown menu with icons, dividers, outside-click dismissal, and keyboard navigation',
  },
  // Mobile & 微信小程序
  {
    id: 'live-mp-tabbar',
    zhTitle: '小程序底部标签栏',
    title: 'Mini-Program TabBar',
    category: 'mobile',
    platform: '微信小程序',
    stack: '微信小程序 / React',
    render: () => <LiveMpTabbar />,
    code: `4 栏底部标签切换，含微信绿选中高亮、角标提示与底部安全区适配`,
    behaviorEn: '4-tab bottom navigation bar with active green highlight, badge counters, and bottom safe-area padding',
  },
  {
    id: 'live-mp-sku',
    zhTitle: '小程序商品规格选择器',
    title: 'Mini-Program SKU Picker',
    category: 'mobile',
    platform: '微信小程序',
    stack: '微信小程序 / React',
    render: () => <LiveMpSkuPicker />,
    code: `颜色与容量规格多维互斥选择，实时联动更新价格与选中态`,
    behaviorEn: 'Color and capacity SKU matrix updating live price, stock availability, and active selection pills',
  },
  {
    id: 'live-mp-swipecell',
    zhTitle: '移动端左滑操作单元格',
    title: 'Mobile SwipeCell Action',
    category: 'mobile',
    platform: 'Mobile / App',
    stack: 'Mobile App / React',
    render: () => <LiveMpSwipeCell />,
    code: `支持触控左滑平滑露出右侧删除/置顶操作按钮，点击其他区域自动归位`,
    behaviorEn: 'Touch swipeable list cell smoothly revealing trailing delete/pin action buttons with snap-back',
  },
  {
    id: 'live-mp-coupon',
    zhTitle: '小程序优惠券领取卡片',
    title: 'Mini-Program Coupon Card',
    category: 'mobile',
    platform: '微信小程序',
    stack: '微信小程序 / React',
    render: () => <LiveMpCoupon />,
    code: `高亮金额面值区搭配点击即时切换「领取 / 已领取」状态的票券卡片`,
    behaviorEn: 'Highlighted discount coupon card toggling cleanly between Claim and Claimed states',
  },
  {
    id: 'live-mp-keyboard',
    zhTitle: '移动端安全数字键盘',
    title: 'Mobile Numeric Keyboard',
    category: 'mobile',
    platform: 'Mobile / App',
    stack: 'Mobile App / 微信小程序',
    render: () => <LiveMpNumberKeyboard />,
    code: `支付与充值场景自定义数字键盘，含小数点校验、退格删除与实时金额回显`,
    behaviorEn: 'Custom payment numeric keypad with decimal validation, backspace, and live currency readout',
  },
  {
    id: 'live-mp-noticebar',
    zhTitle: '小程序可关闭通知栏',
    title: 'Mini-Program NoticeBar',
    category: 'mobile',
    platform: '微信小程序',
    stack: '微信小程序 / React',
    render: () => <LiveMpNoticeBar />,
    code: `柔和暖色顶部公告通栏，支持长文本滚动与手动关闭收起`,
    behaviorEn: 'Soft-amber top announcement bar with marquee overflow support and dismiss button',
  },
];
