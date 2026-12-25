import { ShadowCard, ShadowCardBevel, ShadowCardFooter } from "@/registry/chilun/shadow-card"

export default function ShadowCardDemo() {
  return (
    <ShadowCard className="h-44 w-64 p-4">
      <ShadowCardBevel />
      <div className="relative z-10 flex h-full flex-col justify-between">
        <span className="text-[11px] font-mono text-muted-foreground">01 / CHILUN</span>
        <ShadowCardFooter>
          <div className="text-sm font-semibold">立体光影展陈卡片</div>
        </ShadowCardFooter>
      </div>
    </ShadowCard>
  )
}