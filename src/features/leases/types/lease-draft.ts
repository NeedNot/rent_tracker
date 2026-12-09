import type { Lease } from '../../../../worker/api/schemas/leases'
import { addDays, today } from '../../../utils/date'
import { fromHundredths, toHundredths } from '../../../utils/hundredths'

export type LeaseTerms = Pick<
  Lease,
  'rentCents' | 'dueDay' | 'firstDay' | 'lastDay'
>

export type LeaseDraft = {
  rent: string
  dueDay: number
  firstDay: string
  lastDay: string
}

// a change starts a new lease; the API only closes an open-ended lease, so one with an end date can only be followed
export const earliestChangeDay = (lease: Lease) =>
  addDays(lease.lastDay ?? lease.firstDay, 1)

export const toLeaseDraft = (
  lease: Lease | null,
  now = today(),
): LeaseDraft => {
  if (!lease) return { rent: '', dueDay: 1, firstDay: now, lastDay: '' }
  const earliest = earliestChangeDay(lease)
  const firstDay = now > earliest ? now : earliest
  return {
    rent: fromHundredths(lease.rentCents),
    dueDay: lease.dueDay,
    firstDay,
    lastDay: '',
  }
}

export const toLeaseTerms = (draft: LeaseDraft): LeaseTerms => ({
  rentCents: toHundredths(draft.rent),
  dueDay: draft.dueDay,
  firstDay: draft.firstDay,
  lastDay: draft.lastDay || null,
})
