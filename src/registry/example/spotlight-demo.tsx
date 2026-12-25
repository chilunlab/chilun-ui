import { Spotlight } from "@/registry/chilun/spotlight"

export default function SpotlightDemo() {
  return (
    <div className="relative flex h-44 w-72 flex-col justify-between overflow-hidden rounded-xl border border-border bg-card p-5">
      <Spotlight className="from-sky-400/40 via-indigo-400/25 to-transparent blur-2xl" size={180} />
      <div className="relative z-10 text-xs font-medium text-muted-foreground">CHILUN STUDIO</div>
      <div className="relative z-10">
        <div className="text-base font-semibold">柔光聚光灯卡片</div>
        <p className="text-muted-foreground mt-1 text-xs">滑过卡片查看柔和跟随光晕</p>
      </div>
    </div>
  )
}