import type { Tweet } from "react-tweet/api"

import { ChilunTweet } from "@/registry/chilun/tweet-card"

const CHILUN_AVATAR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='32' fill='%2318181b'/%3E%3Cpath fill-rule='evenodd' clip-rule='evenodd' fill='%23ffffff' d='M29.4 13.8a2.6 2.6 0 0 1 5.2 0l.4 2.7a12.8 12.8 0 0 1 3.2 1.3l2.2-1.6a2.6 2.6 0 0 1 3.7 3.7l-1.6 2.2c.6 1 1 2.1 1.3 3.2l2.7.4a2.6 2.6 0 0 1 0 5.2l-2.7.4a12.8 12.8 0 0 1-1.3 3.2l1.6 2.2a2.6 2.6 0 0 1-3.7 3.7l-2.2-1.6a12.8 12.8 0 0 1-3.2 1.3l-.4 2.7a2.6 2.6 0 0 1-5.2 0l-.4-2.7a12.8 12.8 0 0 1-3.2-1.3l-2.2 1.6a2.6 2.6 0 0 1-3.7-3.7l1.6-2.2a12.8 12.8 0 0 1-1.3-3.2l-2.7-.4a2.6 2.6 0 0 1 0-5.2l2.7-.4c.3-1.1.7-2.2 1.3-3.2l-1.6-2.2a2.6 2.6 0 0 1 3.7-3.7l2.2 1.6c1-.6 2.1-1 3.2-1.3l.4-2.7ZM32 26.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11Z'/%3E%3C/svg%3E"

const sampleImageTweet = {
  __typename: "Tweet",
  id_str: "2026000000000000002",
  lang: "zh",
  created_at: "2026-12-22T09:00:00.000Z",
  favorite_count: 860,
  conversation_count: 32,
  display_text_range: [0, 56],
  text: "郑州驰轮科技 Chilun UI 视觉实验室全新上线，支持图文卡片与深浅主题自适应展示。",
  entities: { hashtags: [], urls: [], user_mentions: [], symbols: [] },
  photos: [
    {
      url: "/pixel-image-demo.jpg",
      width: 800,
      height: 500,
      backgroundColor: { red: 24, green: 24, blue: 27 },
      cropCandidates: [],
      expandedUrl: "#",
    },
  ],
  user: {
    id_str: "10001",
    name: "齿轮科技 Chilun",
    screen_name: "chilun_tech",
    profile_image_url_https: CHILUN_AVATAR,
    profile_image_shape: "Circle",
    verified: true,
    is_blue_verified: true,
  },
  edit_control: {
    edit_tweet_ids: ["2026000000000000002"],
    editable_until_msecs: "0",
    is_edit_eligible: false,
    edits_remaining: "0",
  },
  isEdited: false,
  isStaleEdit: false,
} as unknown as Tweet

export default function TweetImages() {
  return <ChilunTweet tweet={sampleImageTweet} logo="x" className="shadow-xl" />
}
