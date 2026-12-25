import { NeumorphEyebrow } from "@/registry/chilun/neumorph-eyebrow"

export default function NeumorphEyebrowDemo() {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <NeumorphEyebrow intent="default">Chilun Design</NeumorphEyebrow>
      <NeumorphEyebrow intent="primary">AI 提示词就绪</NeumorphEyebrow>
      <NeumorphEyebrow intent="secondary">齿轮科技</NeumorphEyebrow>
    </div>
  )
}