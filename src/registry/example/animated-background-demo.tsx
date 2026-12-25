import { AnimatedBackground } from "@/registry/chilun/animated-background"

const TABS = ["界面规范", "AI 提示词", "动效源码", "矢量图标"]

export default function AnimatedBackgroundDemo() {
  return (
    <div className="inline-flex rounded-xl border border-border bg-muted/40 p-1">
      <AnimatedBackground
        defaultValue={TABS[0]}
        className="rounded-lg bg-foreground shadow-xs"
        transition={{ type: "spring", bounce: 0.2, duration: 0.35 }}
        enableHover
      >
        {TABS.map((tab) => (
          <button
            key={tab}
            data-id={tab}
            type="button"
            className="px-3.5 py-1.5 text-xs font-medium text-muted-foreground transition-colors data-[checked=true]:text-background"
          >
            {tab}
          </button>
        ))}
      </AnimatedBackground>
    </div>
  )
}