import { GlowEffect } from "@/registry/chilun/glow-effect"

export default function GlowEffectDemo() {
  return (
    <div className="relative">
      <GlowEffect
        colors={["#38BDF8", "#818CF8", "#C084FC", "#F472B6"]}
        mode="rotate"
        blur="soft"
        duration={5}
        scale={1.04}
      />
      <button
        type="button"
        className="relative inline-flex items-center gap-2 rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-medium text-foreground"
      >
        Chilun Glow Effect
      </button>
    </div>
  )
}