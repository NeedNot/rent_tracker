export type TenantStatus =
  'paid' | 'partPaid' | 'late' | 'due' | 'paidAhead' | 'startsLater' | 'noRent'

// how a tenant stands this month; a negative balance is credit
export type Standing = {
  // null until their rent is set
  rentCents: number | null
  // the first day of their first lease, until it is there
  startsOn: string | null
  paidCents: number
  balanceCents: number
  isLate: boolean
}

export const tenantStatus = ({
  rentCents,
  startsOn,
  paidCents,
  balanceCents,
  isLate,
}: Standing): TenantStatus => {
  if (balanceCents < 0) return 'paidAhead'
  if (balanceCents === 0) {
    if (rentCents === null) return 'noRent'
    return startsOn ? 'startsLater' : 'paid'
  }
  if (paidCents > 0) return 'partPaid'
  return isLate ? 'late' : 'due'
}

// owes more than rent that was only just due
export const isBehind = ({
  paidCents,
  balanceCents,
  isLate,
}: Pick<Standing, 'paidCents' | 'balanceCents' | 'isLate'>) =>
  balanceCents > 0 && (paidCents > 0 || isLate)
