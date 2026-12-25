import { Magnetic } from "@/registry/chilun/magnetic"

export default function MagneticDemo() {
  return (
    <Magnetic intensity={0.28} springOptions={{ bounce: 0.1 }} actionArea="global" range={160}>
      <button
        type="button"
        className="inline-flex items-center rounded-full border border-border bg-card px-5 py-2.5 text-sm font-medium text-foreground shadow-sm transition-colors hover:bg-accent"
      >
        靠近体验磁吸 · Chilun
      </button>
    </Magnetic>
  )
}