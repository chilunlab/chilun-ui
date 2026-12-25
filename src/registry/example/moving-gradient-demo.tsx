import MovingGradient from "@/registry/chilun/moving-gradient"

export default function MovingGradientDemo() {
  return (
    <MovingGradient className="rounded-xl p-6 text-white shadow-lg">
      <div className="text-sm font-semibold">Chilun AI 极光渐变容器</div>
      <div className="mt-1 text-xs text-white/80">平滑循环流光背景动效</div>
    </MovingGradient>
  )
}
