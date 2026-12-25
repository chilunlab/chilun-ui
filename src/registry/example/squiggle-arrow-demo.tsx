import SquigglyArrow from "@/registry/chilun/squiggle-arrow"

export default function SquiggleArrowDemo() {
  return (
    <div className="flex items-center gap-4">
      <span className="text-sm font-medium text-muted-foreground">点这里复制提示词</span>
      <SquigglyArrow width={120} height={60} variant="bouncy" className="text-foreground" />
      <span className="rounded-full bg-foreground px-3.5 py-1.5 text-xs font-medium text-background">
        Chilun CTA
      </span>
    </div>
  )
}