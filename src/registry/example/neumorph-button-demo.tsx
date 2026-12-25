import NeumorphButton from "@/registry/chilun/neumorph-button"

export default function NeumorphButtonDemo() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <NeumorphButton intent="default" size="medium">默认触感</NeumorphButton>
      <NeumorphButton intent="primary" size="medium">主要操作</NeumorphButton>
      <NeumorphButton intent="secondary" size="medium">浅色键帽</NeumorphButton>
    </div>
  )
}