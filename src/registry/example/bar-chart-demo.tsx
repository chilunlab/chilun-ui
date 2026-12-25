import BarChart from "@/registry/chilun/bar-chart"

export default function BarChartDemo() {
  return (
    <BarChart
      height={140}
      items={[
        { progress: 45, label: "Q1", className: "bg-indigo-500" },
        { progress: 72, label: "Q2", className: "bg-sky-500" },
        { progress: 64, label: "Q3", className: "bg-emerald-500" },
        { progress: 92, label: "Q4", className: "bg-violet-500" },
      ]}
    />
  )
}
