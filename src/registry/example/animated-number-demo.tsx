import { useEffect, useState } from "react"
import { AnimatedNumber } from "@/registry/chilun/animated-number"

export default function AnimatedNumberDemo() {
  const [val, setVal] = useState(1280)
  useEffect(() => {
    const id = setInterval(() => setVal((v) => (v > 9000 ? 1280 : v + 1370)), 2200)
    return () => clearInterval(id)
  }, [])
  return (
    <div className="flex items-baseline gap-2">
      <AnimatedNumber className="font-mono text-4xl font-bold tabular-nums" value={val} springOptions={{ bounce: 0, duration: 900 }} />
      <span className="text-xs text-muted-foreground">次复刻</span>
    </div>
  )
}