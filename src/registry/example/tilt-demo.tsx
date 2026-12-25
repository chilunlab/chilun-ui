import { Tilt } from "@/registry/chilun/tilt"

export default function TiltDemo() {
  return (
    <Tilt rotationFactor={10} isRevese>
      <div className="flex w-64 flex-col overflow-hidden rounded-xl border border-border bg-card p-5 shadow-md">
        <div className="mb-3 h-24 rounded-lg bg-gradient-to-br from-zinc-800 via-zinc-700 to-zinc-900 dark:from-zinc-100/15 dark:to-zinc-900" />
        <div className="text-sm font-semibold">Chilun 3D 立体卡片</div>
        <p className="text-muted-foreground mt-1 text-xs">移动鼠标体验真实 3D 透视倾斜反馈</p>
      </div>
    </Tilt>
  )
}