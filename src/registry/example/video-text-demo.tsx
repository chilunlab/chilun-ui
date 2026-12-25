import { VideoText } from "@/registry/chilun/video-text"

export default function VideoTextDemo() {
  return (
    <div className="relative h-[200px] w-full overflow-hidden">
      <VideoText src="/ocean-demo.webm">
        CHILUN
      </VideoText>
    </div>
  )
}
