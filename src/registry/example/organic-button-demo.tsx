import { OrganicButton } from "@/registry/chilun/organic-button"

export default function OrganicButtonDemo() {
  return (
    <OrganicButton
      label="探索齿轮组件库"
      href="#organic-demo"
      onClick={(e) => e.preventDefault()}
    />
  )
}