import WaterTracker from "@/registry/chilun/water-tracker"

export default function WaterTrackerDemo() {
  return <WaterTracker dailyGoal={2000} defaultIntake={1000} />
}
