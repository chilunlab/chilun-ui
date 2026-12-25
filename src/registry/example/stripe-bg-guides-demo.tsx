import { StripeBgGuides } from "@/registry/chilun/stripe-bg-guides"

export default function StripeBgGuidesDemo() {
  return (
    <div className="relative flex h-[400px] w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-background">
      <StripeBgGuides columnCount={6} animated glowColor="#6366f1" />
      <span className="relative z-10 text-3xl font-bold tracking-tight">Stripe Guides</span>
    </div>
  )
}