import type { TenantRules } from '../../../../worker/db/schema'

export type Tenant = {
  id: string
  groupId: string
  // "3B" or "Sunset"
  unit: string
  name: string
  email: string | null
  phone: string | null
  note: string | null
  depositCents: number | null
  rules: TenantRules
  // the group's date
  today: string
}
