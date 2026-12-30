import { formatDay } from '../../../utils/date'
import type { CancelReason } from './cancel-reason'

export type Actor = {
  // null when it isn't known who it was
  name: string | null
  // "2026-12-05"
  on: string
}

export type PaymentLog = {
  added: Actor
  edited: Actor | null
  // null for a payment that still counts, or when it isn't known
  cancelled: (Actor & { reason: CancelReason }) | null
}

// a row of details: "Added by" with "Ana Lopez, Dec 5", or "Added" with "Dec 5"
export const actorDetail = (
  done: string,
  { name, on }: Actor,
  today: string,
) => {
  const day = formatDay(on, today)
  return name
    ? { label: `${done} by`, value: `${name}, ${day}` }
    : { label: done, value: day }
}
