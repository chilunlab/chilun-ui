import { TextureButton } from "@/registry/chilun/texture-button"

export default function TextureButtonDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <TextureButton variant="accent">质感主按钮</TextureButton>
      <TextureButton variant="primary">深邃按键</TextureButton>
      <TextureButton variant="secondary">次级按钮</TextureButton>
    </div>
  )
}