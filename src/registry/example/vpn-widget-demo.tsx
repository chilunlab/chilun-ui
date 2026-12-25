import VpnConnection from "@/registry/chilun/vpn-widget"

export default function VpnWidgetDemo() {
  return <VpnConnection serverName="上海高速节点" latency="18 ms" downloadMbps="248.6" defaultConnected />
}
