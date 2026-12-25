import { BrowserWindow } from "@/registry/chilun/mock-browser-window"

export default function MockBrowserWindowDemo() {
  return (
    <BrowserWindow variant="safari" headerStyle="full" url="https://chilun.tech" className="w-full max-w-md">
      <div className="flex h-32 items-center justify-center bg-muted/20 text-sm font-medium text-muted-foreground">
        齿轮科技 · Chilun UI 预览窗口
      </div>
    </BrowserWindow>
  )
}