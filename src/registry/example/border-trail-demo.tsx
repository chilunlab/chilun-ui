import { BorderTrail } from "@/registry/chilun/border-trail"

export default function BorderTrailDemo() {
  return (
    <div className="relative flex h-36 w-64 flex-col justify-between overflow-hidden rounded-xl border border-border bg-card p-4">
      <BorderTrail className="bg-gradient-to-l from-sky-400 via-indigo-500 to-transparent" size={80} />
      <span className="text-xs text-muted-foreground">CHILUN TRAIL</span>
      <div className="text-sm font-semibold">极细边框游走光迹卡片</div>
    </div>
  )
}