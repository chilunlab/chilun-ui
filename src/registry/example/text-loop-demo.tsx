import { TextLoop } from "@/registry/chilun/text-loop"

export default function TextLoopDemo() {
  return (
    <div className="inline-flex items-center gap-1.5 text-lg font-medium whitespace-pre-wrap">
      <span>用齿轮提示词快速构建</span>
      <TextLoop className="font-bold text-foreground">
        <span>丝滑动效</span>
        <span>极简组件</span>
        <span>产品界面</span>
        <span>设计系统</span>
      </TextLoop>
    </div>
  )
}