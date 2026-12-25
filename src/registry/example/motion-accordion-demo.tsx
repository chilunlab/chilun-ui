import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/registry/chilun/motion-accordion"

export default function MotionAccordionDemo() {
  return (
    <Accordion className="w-72 divide-y divide-border rounded-xl border border-border bg-card px-4">
      <AccordionItem value="a" className="py-3">
        <AccordionTrigger className="w-full text-left text-xs font-medium">什么是齿轮 AI 提示词？</AccordionTrigger>
        <AccordionContent className="pt-2 text-xs text-muted-foreground">包含视觉描述、核心实现原理与 CSS 关键帧的工程指令，发给大模型即可精准复刻。</AccordionContent>
      </AccordionItem>
      <AccordionItem value="b" className="py-3">
        <AccordionTrigger className="w-full text-left text-xs font-medium">支持哪些前端技术栈？</AccordionTrigger>
        <AccordionContent className="pt-2 text-xs text-muted-foreground">原生基于 React + TypeScript + Tailwind CSS，亦可让大模型一键改写为 Vue。</AccordionContent>
      </AccordionItem>
    </Accordion>
  )
}