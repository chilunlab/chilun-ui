import { useEffect, useState } from "react"
import { TextMorph } from "@/registry/chilun/text-morph"

export default function TextMorphDemo() {
  const words = ["Continue", "Confirm", "Completed"]
  const [idx, setIdx] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % words.length), 2200)
    return () => clearInterval(t)
  }, [])
  return <TextMorph className="text-3xl font-bold tracking-tight">{words[idx]}</TextMorph>
}
