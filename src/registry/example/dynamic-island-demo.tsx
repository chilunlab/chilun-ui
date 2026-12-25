import {
  DynamicContainer,
  DynamicDescription,
  DynamicIsland,
  DynamicIslandProvider,
  DynamicTitle,
  useDynamicIslandSize,
} from "@/registry/chilun/dynamic-island"

function IslandInner() {
  const { state, setSize } = useDynamicIslandSize()
  const cycle = () => {
    setSize(state.size === "default" ? "large" : state.size === "large" ? "long" : "default")
  }
  return (
    <div className="flex flex-col items-center gap-3">
      <DynamicIsland id="chilun-island">
        {state.size === "large" ? (
          <DynamicContainer className="flex size-full flex-col justify-center px-6 text-white">
            <DynamicTitle className="text-lg font-semibold">齿轮科技实时同步</DynamicTitle>
            <DynamicDescription className="text-xs text-zinc-400">
              已同步 100+ 动效提示词与组件源码
            </DynamicDescription>
          </DynamicContainer>
        ) : (
          <DynamicContainer className="flex size-full items-center justify-between px-4 text-xs font-medium text-white">
            <span>⚙ Chilun</span>
            <span className="text-emerald-400">在线</span>
          </DynamicContainer>
        )}
      </DynamicIsland>
      <button
        type="button"
        onClick={cycle}
        className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:text-foreground"
      >
        点击切换灵动岛形态
      </button>
    </div>
  )
}

export default function DynamicIslandDemo() {
  return (
    <DynamicIslandProvider initialSize="default">
      <IslandInner />
    </DynamicIslandProvider>
  )
}