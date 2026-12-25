import { GradientAnimation } from "@/registry/chilun/bg-animated-gradient"

const GRADIENTS = [
  { centerX: 25, centerY: 30, stops: [{ color: "#312e81", position: 0 }, { color: "#09090b", position: 75 }] },
  { centerX: 75, centerY: 65, stops: [{ color: "#0c4a6e", position: 0 }, { color: "#09090b", position: 75 }] },
  { centerX: 50, centerY: 20, stops: [{ color: "#581c87", position: 0 }, { color: "#09090b", position: 75 }] },
]

export default function BgAnimatedGradientDemo() {
  return (
    <div className="relative flex h-[420px] w-full items-center justify-center overflow-hidden rounded-xl border border-border">
      <GradientAnimation gradients={GRADIENTS} animationDuration={8} className="absolute inset-0" />
      <span className="relative z-10 text-4xl font-bold tracking-tight text-white">
        Ambient Gradient
      </span>
    </div>
  )
}