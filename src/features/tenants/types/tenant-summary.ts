import type { TenantStatus } from './tenant-status'

export type TenantSummary = {
  id: string
  name: string
  contactName?: string
  status: TenantStatus
  balanceCents: number
  dueDate?: string
}
