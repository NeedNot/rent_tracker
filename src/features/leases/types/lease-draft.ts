import type { Lease } from '../../../../worker/api/schemas/leases'
import { addDays } from '../../../utils/date'
import { fromHundredths, toHundredths } from '../../../utils/hundredths'
import type { LeaseSlot } from './lease-slot'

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

// today is the group's date, so the draft starts on the day the lease card counts from
export const toLeaseDraft = (
  lease: Lease | null,
  today: string,
): LeaseDraft => {
  if (!lease) return { rent: '', dueDay: 1, firstDay: today, lastDay: '' }
  const earliest = earliestChangeDay(lease)
  const firstDay = today > earliest ? today : earliest
  return {
    rent: fromHundredths(lease.rentCents),
    dueDay: lease.dueDay,
    firstDay,
    lastDay: '',
  }
}

// a gap continues the terms of the lease before it; a lease before the oldest only keeps its due day
export const toSlotDraft = ({
  firstDay,
  previous,
  next,
}: LeaseSlot): LeaseDraft => ({
  rent: previous ? fromHundredths(previous.rentCents) : '',
  dueDay: (previous ?? next).dueDay,
  firstDay: firstDay ?? '',
  lastDay: '',
})

export const toLeaseTerms = (draft: LeaseDraft): LeaseTerms => ({
  rentCents: toHundredths(draft.rent),
  dueDay: draft.dueDay,
  firstDay: draft.firstDay,
  lastDay: draft.lastDay || null,
})
