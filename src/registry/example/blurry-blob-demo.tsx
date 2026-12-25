import BlurryBlob from "@/registry/chilun/blurry-blob"

export default function BlurryBlobDemo() {
  return (
    <div className="relative flex h-56 w-full items-center justify-center overflow-hidden rounded-xl">
      <BlurryBlob firstBlobColor="bg-indigo-500/70" secondBlobColor="bg-emerald-400/70" />
      <span className="relative z-10 text-sm font-semibold tracking-tight">齿轮科技 · Chilun UI</span>
    </div>
  )
}
