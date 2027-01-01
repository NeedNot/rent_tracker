import {
  addDays,
  addMonths,
  formatDate,
  formatDay,
  formatMonthDay,
} from '../../../utils/date'
import { formatCents } from '../../../utils/currency'
import { ordinal } from '../../../utils/ordinal'

export type NewLeaseDraft = {
  rentCents: number | null
  dueDay: number
  // "2027-01"
  firstMonth: string
  // null has no end
  lastDay: string | null
}

export const emptyLeaseDraft = (today: string): NewLeaseDraft => ({
  rentCents: null,
  dueDay: 1,
  // this month could charge rent that was already due
  firstMonth: addMonths(today.slice(0, 7), 1),
  lastDay: null,
})

export const firstDayOf = (month: string) => `${month}-01`

export const leaseErrors = ({
  rentCents,
  dueDay,
  firstMonth,
  lastDay,
}: NewLeaseDraft) => ({
  rent: rentCents === null ? 'Enter the rent' : undefined,
  lastDay:
    lastDay && lastDay < firstDayOf(firstMonth)
      ? 'Ends before it starts'
      : lastDay && lastDay < dueDateIn(firstMonth, dueDay)
        ? 'Ends before rent is due'
        : undefined,
})

export const toNewLease = (draft: NewLeaseDraft) => ({
  rentCents: draft.rentCents ?? 0,
  dueDay: draft.dueDay,
  firstDay: firstDayOf(draft.firstMonth),
  lastDay: draft.lastDay,
})

// the 31st is the last day in shorter months
export const dueDateIn = (month: string, dueDay: number) => {
  const lastDay = addDays(firstDayOf(addMonths(month, 1)), -1)
  const due = `${month}-${String(dueDay).padStart(2, '0')}`
  return due < lastDay ? due : lastDay
}

// a day of grace is a full day after the due date, like in the ledger
export const lateFrom = (dueDate: string, gracePeriodDays: number) =>
  addDays(dueDate, gracePeriodDays + 1)

// undefined while nothing would be charged
export const whatHappensNext = (
  { rentCents, dueDay, firstMonth, lastDay }: NewLeaseDraft,
  gracePeriodDays: number,
  today: string,
) => {
  const due = dueDateIn(firstMonth, dueDay)
  if (!rentCents || (lastDay && lastDay < due)) return undefined
  const late = lateFrom(due, gracePeriodDays)
  const charged = `${formatCents(rentCents)} is charged on ${formatDate(due)} and every month after.`
  return late > today
    ? `${charged} It turns late on ${formatMonthDay(late)} if it isn’t paid.`
    : `${charged} It’s already late if it isn’t paid.`
}

// "First charge: $1,525 on Jan 1, 2027. Late from Jan 7."
export const firstCharge = (
  { rentCents, dueDay, firstMonth }: NewLeaseDraft,
  gracePeriodDays: number,
) => {
  if (!rentCents) return undefined
  const due = dueDateIn(firstMonth, dueDay)
  const late = lateFrom(due, gracePeriodDays)
  return `First charge: ${formatCents(rentCents)} on ${formatDate(due)}. Late from ${formatDay(late, due)}.`
}

export const dueDayOptions = Array.from({ length: 31 }, (_, i) => ({
  value: i + 1,
  label: `The ${ordinal(i + 1)}`,
}))
