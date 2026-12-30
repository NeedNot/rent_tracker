export type TenantStatus =
  'paid' | 'partPaid' | 'late' | 'due' | 'paidAhead' | 'noRent'

// how a tenant stands this month; a negative balance is credit
export type Standing = {
  // null until their rent is set
  rentCents: number | null
  paidCents: number
  balanceCents: number
  isLate: boolean
}

export const tenantStatus = ({
  rentCents,
  paidCents,
  balanceCents,
  isLate,
}: Standing): TenantStatus => {
  if (balanceCents < 0) return 'paidAhead'
  if (balanceCents === 0) return rentCents === null ? 'noRent' : 'paid'
  if (paidCents > 0) return 'partPaid'
  return isLate ? 'late' : 'due'
}
