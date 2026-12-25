import EnhancedGlowingButton from "@/registry/chilun/glow-button"

export default function GlowButtonDemo() {
  return (
    <div onClick={(e) => e.preventDefault()}>
      <EnhancedGlowingButton href="#glow-demo" text="探索齿轮动效" glowColor="#818cf8" backgroundColor="#18181b" textColor="#fafafa" />
    </div>
  )
}
