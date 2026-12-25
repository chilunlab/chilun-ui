import { CanvasFractalGrid } from "@/registry/chilun/canvas-fractal-grid"

export default function CanvasFractalGridDemo() {
  return (
    <div className="relative flex h-[400px] w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-background">
      <CanvasFractalGrid dotSize={3} dotSpacing={20} dotOpacity={0.35} />
      <span className="pointer-events-none relative z-10 text-3xl font-bold tracking-tight">Fractal Grid</span>
    </div>
  )
}