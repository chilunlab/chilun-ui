import {
  TextureCardStyled,
  TextureCardHeader,
  TextureCardTitle,
  TextureCardDescription,
  TextureCardContent,
  TextureSeparator,
} from "@/registry/chilun/texture-card"

export default function TextureCardDemo() {
  return (
    <TextureCardStyled className="w-72">
      <TextureCardHeader className="p-4">
        <TextureCardTitle className="text-base">齿轮工业质感卡片</TextureCardTitle>
        <TextureCardDescription className="text-xs">双层精密嵌套边框与凹槽分隔</TextureCardDescription>
      </TextureCardHeader>
      <TextureSeparator />
      <TextureCardContent className="p-4 text-xs text-muted-foreground">
        适用于定价方案、AI 工具配置面板与精致数据摘要展示。
      </TextureCardContent>
    </TextureCardStyled>
  )
}