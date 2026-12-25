import DonutChart from "@/registry/chilun/donut-chart"

export default function DonutChartDemo() {
  return (
    <DonutChart size={140} progress={78} progressClassName="text-indigo-500" trackClassName="text-muted">
      <span className="font-mono text-2xl font-bold">78%</span>
    </DonutChart>
  )
}
