import { LightBoard } from "@/registry/chilun/lightboard"

export default function LightboardDemo() {
  return (
    <div className="w-full max-w-md overflow-hidden rounded-xl border border-border bg-zinc-950 p-3">
      <LightBoard
        rows={12}
        lightSize={4}
        gap={2}
        text="CHILUN UI"
        updateInterval={160}
        colors={{
          background: "#09090b",
          textDim: "#27272a",
          drawLine: "#38bdf8",
          textBright: "#e4e4e7",
        }}
      />
    </div>
  )
}