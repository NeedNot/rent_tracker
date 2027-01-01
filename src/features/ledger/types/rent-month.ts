import { formatCents } from '../../../utils/currency'
import {
  daysBetween,
  formatDay,
  formatMonthDay,
  formatShortMonthYear,
} from '../../../utils/date'
import { formatCount } from '../../../utils/format-count'
import { ordinal } from '../../../utils/ordinal'

export type RentMonthStatus =
  | 'paid'
  | 'paidLate'
  | 'partPaid'
  | 'late'
  | 'due'
  | 'paidAhead'
  | 'upcoming'
  | 'noRent'

// the word and the mark for each
export const statusLook = {
  paid: { word: 'Paid', mark: 'paid' },
  paidLate: { word: 'Paid late', mark: 'paid' },
  partPaid: { word: 'Part paid', mark: 'part' },
  late: { word: 'Late', mark: 'late' },
  due: { word: 'Due', mark: 'due' },
  paidAhead: { word: 'Paid ahead', mark: 'paid' },
  upcoming: { word: 'Upcoming', mark: 'upcoming' },
  noRent: { word: 'No rent', mark: 'none' },
} as const satisfies Record<RentMonthStatus, { word: string; mark: string }>

export type LateFeeStatus = 'due' | 'paid'

// a month that rent is charged for, up to the end of next year
export type RentMonth = {
  // "2026-12"
  month: string
  rentCents: number
  paidCents: number
  // how much of that was credits, which is no money that came in
  creditCents: number
  dueOn: string
  // the first day after its days of grace
  lateOn: string
  // the last payment that went to it
  paidOn: string | null
  lateFee: { status: LateFeeStatus; amountCents: number } | null
}

export const rentMonthStatus = (
  { rentCents, paidCents, dueOn, lateOn, paidOn }: RentMonth,
  today: string,
): RentMonthStatus => {
  if (paidOn && paidCents >= rentCents) {
    if (dueOn > today) return 'paidAhead'
    return paidOn >= lateOn ? 'paidLate' : 'paid'
  }
  if (paidCents > 0) return 'partPaid'
  if (dueOn > today) return 'upcoming'
  return today >= lateOn ? 'late' : 'due'
}

// paid after its days of grace, or not paid in full by then
export const wasLate = (rent: RentMonth, today: string) => {
  const status = rentMonthStatus(rent, today)
  return (
    status === 'paidLate' ||
    status === 'late' ||
    (status === 'partPaid' && today >= rent.lateOn)
  )
}

const yearOf = (month: string) => Number(month.slice(0, 4))

const caption = (rent: RentMonth, status: RentMonthStatus) => {
  const { month, dueOn, paidOn } = rent
  switch (status) {
    case 'paid':
      return formatMonthDay(paidOn!)
    case 'paidLate':
      return paidOn!.startsWith(month)
        ? `Late ${ordinal(Number(paidOn!.slice(8)))}`
        : `Late ${formatShortMonthYear(paidOn!.slice(0, 7)).split(' ')[0]}`
    case 'partPaid':
      return 'Part'
    case 'late':
      return 'Late'
    case 'paidAhead':
      return 'Ahead'
    default:
      return `Due ${ordinal(Number(dueOn.slice(8)))}`
  }
}

// the 12 months of a year, as the calendar shows them
export const calendarYear = (
  year: number,
  rentMonths: RentMonth[],
  today: string,
) =>
  Array.from({ length: 12 }, (_, i) => {
    const month = `${year}-${String(i + 1).padStart(2, '0')}`
    const rent = rentMonths.find((r) => r.month === month)
    if (!rent)
      return { month, status: 'noRent' as const, caption: 'No rent', fee: null }
    const status = rentMonthStatus(rent, today)
    return {
      month,
      status,
      caption: caption(rent, status),
      fee: rent.lateFee?.status ?? null,
    }
  })

// "9 of 12 on time"; a month that can still be paid on time doesn't count yet
export const yearSummary = (
  year: number,
  rentMonths: RentMonth[],
  today: string,
) => {
  const inYear = rentMonths.filter(({ month }) => yearOf(month) === year)
  const statuses = inYear
    .filter(
      ({ dueOn, lateOn, rentCents, paidCents }) =>
        dueOn <= today && (paidCents >= rentCents || lateOn <= today),
    )
    .map((rent) => rentMonthStatus(rent, today))
  if (statuses.length > 0) {
    const onTime = statuses.filter((status) => status === 'paid').length
    return `${onTime} of ${statuses.length} on time`
  }
  const ahead = inYear.filter(
    (rent) => rentMonthStatus(rent, today) === 'paidAhead',
  ).length
  return ahead > 0 ? `${ahead} paid ahead` : undefined
}

// The month to read first: where the credit starts, or else this month. Before
// the first rent and after the last one that is the nearest month with rent.
export const firstMonthToShow = (rentMonths: RentMonth[], today: string) => {
  const ahead = rentMonths.find(
    ({ dueOn, paidCents }) => dueOn > today && paidCents > 0,
  )
  const current = today.slice(0, 7)
  return (
    ahead?.month ??
    rentMonths.find(({ month }) => month >= current)?.month ??
    rentMonths.at(-1)?.month ??
    current
  )
}

export const monthToShowIn = (
  year: number,
  rentMonths: RentMonth[],
  today: string,
) => {
  if (year === yearOf(today)) return today.slice(0, 7)
  const inYear = rentMonths.filter(({ month }) => yearOf(month) === year)
  const month = year < yearOf(today) ? inYear.at(-1) : inYear[0]
  return month?.month ?? `${year}-01`
}

const paidInFull = (paidOn: string, dueOn: string, today: string) => {
  const early = daysBetween(paidOn, dueOn)
  const on = `Paid in full on ${formatDay(paidOn, today)}`
  if (early === 0) return `${on}, the day it was due.`
  return early > 0
    ? `${on}, ${formatCount(early, 'day')} early.`
    : `${on}, ${formatCount(-early, 'day')} after it was due.`
}

const rentStory = (rent: RentMonth, today: string) => {
  const { dueOn, lateOn, rentCents, paidCents } = rent
  const paidOn = rent.paidOn!
  const amount = `${formatCents(rentCents)} rent`
  switch (rentMonthStatus(rent, today)) {
    case 'paid':
      return paidInFull(paidOn, dueOn, today)
    case 'paidLate':
      return `Paid in full on ${formatDay(paidOn, today)}, ${formatCount(daysBetween(dueOn, paidOn), 'day')} late.`
    case 'partPaid':
      return `${formatCents(paidCents)} of ${amount} paid, ${formatCents(rentCents - paidCents)} left.`
    case 'paidAhead':
      return `Already covered by the payment on ${formatDay(paidOn, today)}.`
    case 'late':
      return `Nothing paid of ${amount}, ${formatCount(daysBetween(dueOn, today), 'day')} late.`
    case 'due':
      return `${amount} was due ${dueOn === today ? 'today' : formatDay(dueOn, today)}. It turns late on ${formatDay(lateOn, today)} if it isn’t paid.`
    default:
      return `${amount} is due on ${formatDay(dueOn, today)}.`
  }
}

const feeStory = ({ status, amountCents }: NonNullable<RentMonth['lateFee']>) =>
  `Separate late fee: ${formatCents(amountCents)} ${status}.`

// what happened to one month's rent, in words
export const monthStory = (rent: RentMonth | undefined, today: string) => {
  if (!rent) return 'No rent for this month.'
  const story = rentStory(rent, today)
  return rent.lateFee ? `${story} ${feeStory(rent.lateFee)}` : story
}
