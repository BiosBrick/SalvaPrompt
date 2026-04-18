import { MaintenanceClient } from "./MaintenanceClient"

export default function MaintenancePage() {
  const until = process.env.MAINTENANCE_UNTIL ?? null
  return <MaintenanceClient until={until} />
}
