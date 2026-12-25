import { Typewriter } from "@/registry/chilun/multi-typewriter"

export default function MultiTypewriterDemo() {
  return (
    <div className="text-xl font-semibold tracking-tight">
      <Typewriter
        baseText="齿轮科技助力构建 "
        texts={["极简动效库", "AI 提示词工程", "现代设计系统"]}
        delay={0.6}
      />
    </div>
  )
}