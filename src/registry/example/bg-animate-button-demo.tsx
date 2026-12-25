import { BgAnimateButton } from "@/registry/chilun/bg-animate-button"

export default function BgAnimateButtonDemo() {
  return (
    <div className="flex items-center gap-3">
      <BgAnimateButton gradient="nebula" rounded="full" size="default">星云流光按钮</BgAnimateButton>
      <BgAnimateButton gradient="ocean" rounded="xl" size="default">深海流光</BgAnimateButton>
    </div>
  )
}