import type { Lease } from '../../../../worker/api/schemas/leases'
import { addDays } from '../../../utils/date'

// days no lease covers that a new lease can fill; firstDay is null before the oldest lease
export type LeaseSlot = {
  firstDay: string | null
  lastDay: string
  previous: Lease | null
  next: Lease
}

export const slotBefore = (oldest: Lease): LeaseSlot => ({
  firstDay: null,
  lastDay: addDays(oldest.firstDay, -1),
  previous: null,
  next: oldest,
})

export const gapBetween = (
  previous: Lease,
  next: Lease,
): (LeaseSlot & { firstDay: string }) | null => {
  if (!previous.lastDay) return null
  const firstDay = addDays(previous.lastDay, 1)
  if (firstDay >= next.firstDay) return null
  return { firstDay, lastDay: addDays(next.firstDay, -1), previous, next }
}
