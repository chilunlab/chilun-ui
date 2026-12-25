import SecurityAlert from "@/registry/chilun/security-alert"

export default function SecurityAlertDemo() {
  return <SecurityAlert title="系统安全防护" scanLabel="立即体检" issueCount={2} />
}
