import { ShiftCard } from "@/registry/chilun/shift-card"

export default function ShiftCardDemo() {
  return (
    <ShiftCard
      className="bg-card"
      topContent={
        <div className="p-4 text-xs font-semibold tracking-tight">Chilun AI 工作流</div>
      }
      middleContent={
        <div className="flex flex-col items-center gap-2 p-6 text-center">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-foreground text-background text-lg font-bold">
            ⚙
          </div>
          <span className="text-xs text-muted-foreground">悬停展开详情</span>
        </div>
      }
      bottomContent={
        <div className="flex h-full flex-col justify-end gap-2 bg-card/95 p-4">
          <div className="text-sm font-semibold">一键生成完整组件</div>
          <p className="text-xs text-muted-foreground">
            包含视觉描述、底层动画机制、Props 类型与 CSS 关键帧，直接发给大模型复刻。
          </p>
        </div>
      }
    />
  )
}