import Progress from "@/registry/chilun/progress-bar"

export default function ProgressBarDemo() {
  return (
    <div className="w-64">
      <Progress progress={72} filledClassName="bg-indigo-500" emptyClassName="bg-muted" />
    </div>
  )
}
