import { useState } from "react"
import { Disclosure, DisclosureTrigger, DisclosureContent } from "@/registry/chilun/disclosure"

export default function DisclosureDemo() {
  const [open, setOpen] = useState(true)
  return (
    <div className="w-72 rounded-xl border border-border bg-card p-4">
      <Disclosure open={open} onOpenChange={setOpen}>
        <DisclosureTrigger>
          <button type="button" className="w-full text-left text-xs font-semibold">
            {open ? "收起组件参数说明 ▲" : "展开组件参数说明 ▼"}
          </button>
        </DisclosureTrigger>
        <DisclosureContent>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
            渐进披露面板有助于保持界面极简克制，仅在需要时平滑展现次级信息。
          </p>
        </DisclosureContent>
      </Disclosure>
    </div>
  )
}