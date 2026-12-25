import {
  GridBeam,
  GridBeamCanvas,
  GridBeamContent,
  GridBeamDividers,
} from "@/registry/chilun/grid-beam"

export default function GridBeamDemo() {
  return (
    <GridBeam className="relative flex h-[420px] w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-background">
      <GridBeamDividers rows={6} cols={8} />
      <GridBeamCanvas />
      <GridBeamContent className="z-10 text-center">
        <div className="text-4xl font-bold tracking-tight">Grid Beam</div>
        <p className="text-muted-foreground mt-2 text-sm">齿轮科技 · 动态网格光束背景</p>
      </GridBeamContent>
    </GridBeam>
  )
}