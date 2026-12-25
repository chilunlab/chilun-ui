import { useEffect, useState } from "react"
import { RollingNumber } from "@/registry/chilun/rolling-number"

export default function RollingNumberDemo() {
  const [n, setN] = useState(299)
  useEffect(() => {
    const t = setInterval(() => setN((v) => (v === 299 ? 1499 : 299)), 2400)
    return () => clearInterval(t)
  }, [])
  return (
    <div className="text-4xl font-bold tracking-tight tabular-nums">
      ¥<RollingNumber value={n} />
    </div>
  )
}