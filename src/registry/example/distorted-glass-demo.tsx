import { DistortedGlass } from "@/registry/chilun/distorted-glass"

export default function DistortedGlassDemo() {
  return (
    <div className="relative flex h-44 w-80 items-end justify-center overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-sky-500/30 via-indigo-500/30 to-fuchsia-500/30 p-4">
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-3xl font-black tracking-widest opacity-60">
        CHILUN GLASS
      </div>
      <DistortedGlass className="!block !h-16 !w-full rounded-xl" />
    </div>
  )
}