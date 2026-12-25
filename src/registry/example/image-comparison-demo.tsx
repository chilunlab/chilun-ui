import {
  ImageComparison,
  ImageComparisonImage,
  ImageComparisonSlider,
} from "@/registry/chilun/image-comparison"

export default function ImageComparisonDemo() {
  return (
    <ImageComparison className="aspect-[16/10] w-full max-w-md rounded-xl border border-border" enableHover>
      <ImageComparisonImage
        src="/pixel-image-demo.jpg"
        alt="原图效果"
        position="left"
      />
      <ImageComparisonImage
        src="/pixel-image-demo.jpg"
        alt="灰度滤镜对比"
        position="right"
        className="grayscale contrast-125"
      />
      <ImageComparisonSlider className="w-0.5 bg-white/80">
        <div className="absolute top-1/2 left-1/2 flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-black/70 text-[10px] text-white shadow-md">
          ⇄
        </div>
      </ImageComparisonSlider>
    </ImageComparison>
  )
}