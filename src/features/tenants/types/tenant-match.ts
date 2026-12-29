// a tenant found by searching; a negative balance is credit
export type TenantMatch = {
  id: string
  name: string
  unit: string
  groupName: string
  balanceCents: number
}
