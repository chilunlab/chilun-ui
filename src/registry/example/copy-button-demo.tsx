import { CopyButton } from "@/registry/chilun/copy-button"

export default function CopyButtonDemo() {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-2.5">
      <code className="font-mono text-xs text-muted-foreground">npx chilun-ui init</code>
      <CopyButton value="npx chilun-ui init" />
    </div>
  )
}