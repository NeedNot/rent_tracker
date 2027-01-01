import { formatCents } from '../../../utils/currency'
import { addMonths, formatShortMonthYear } from '../../../utils/date'
import type { LeaseColor } from './lease-color'

export type GridLease = {
  key: number
  // "2025-03"
  firstMonth: string
  // null: no end
  lastMonth: string | null
  // set when the lease ends partway through its last month: "to 20"
  endNote?: string
  // null while it isn't filled in yet
  rentCents: number | null
  color: LeaseColor
}

// the API's earliest
export const FIRST_YEAR = 2000

export const yearOf = (month: string) => Number(month.slice(0, 4))

const leaseIn = (leases: GridLease[], month: string) =>
  leases.find(
    ({ firstMonth, lastMonth }) =>
      firstMonth <= month && (lastMonth === null || month <= lastMonth),
  ) ?? null

// the leases a year's months depend on: December's too, since a "+" can follow it in January
export const leasesAround = (leases: GridLease[], year: number) =>
  leases.filter(
    ({ firstMonth, lastMonth }) =>
      firstMonth <= `${year}-12` &&
      (lastMonth === null || lastMonth >= `${year - 1}-12`),
  )

// cuts a row of months where a lease or an empty run ends
export const gridPieces = (months: string[], leases: GridLease[]) => {
  const pieces: { lease: GridLease | null; months: string[] }[] = []
  for (const month of months) {
    const lease = leaseIn(leases, month)
    const piece = pieces.at(-1)
    if (piece && piece.lease === lease) piece.months.push(month)
    else pieces.push({ lease, months: [month] })
  }
  return pieces
}

// where the "+" goes before the first lease: close to it, not back in 2000
export const firstAddMonth = (leases: GridLease[], thisMonth: string) => {
  if (!leases.length) return thisMonth
  const year = yearOf(addMonths(leases[0].firstMonth, -12))
  return `${Math.max(year, FIRST_YEAR)}-01`
}

export const followsLease = (month: string, leases: GridLease[]) =>
  leases.some(
    ({ lastMonth }) => lastMonth !== null && addMonths(lastMonth, 1) === month,
  )

// up to "$9,999", which fits under one month
const isShort = (rent: string) => rent.length <= 6

// The line under each month's name. A rent has to stay in its own month (tight) unless the
// lease has a next month in this row to run into, and then loses its cents.
export const monthNotes = (
  months: string[],
  leases: GridLease[],
  thisMonth: string,
) => {
  let covered = false
  return months.map((month, i) => {
    const lease = leaseIn(leases, month)
    const wasCovered = covered
    covered = false
    if (lease && lease.firstMonth === month && lease.rentCents !== null) {
      const rent = formatCents(lease.rentCents)
      const next = months[i + 1]
      const hasRoom =
        next !== undefined &&
        leaseIn(leases, next) === lease &&
        !(next === lease.lastMonth && lease.endNote) &&
        !(next === thisMonth && isShort(rent))
      covered = hasRoom && !isShort(rent)
      return hasRoom
        ? { text: rent }
        : {
            text: formatCents(Math.trunc(lease.rentCents / 100) * 100),
            tight: true,
          }
    }
    if (lease?.lastMonth === month && lease.endNote)
      return { text: lease.endNote }
    return month === thisMonth && !wasCovered ? { text: 'Now' } : null
  })
}

// "Lease Mar 2025 to Feb 2027, $1,550"
export const leaseName = ({
  firstMonth,
  lastMonth,
  endNote,
  rentCents,
}: GridLease) => {
  const first = formatShortMonthYear(firstMonth)
  const months =
    lastMonth === null
      ? `from ${first}`
      : lastMonth === firstMonth
        ? first
        : `${first} to ${formatShortMonthYear(lastMonth)}`
  return [
    `Lease ${months}${endNote ? ` (${endNote})` : ''}`,
    rentCents !== null && formatCents(rentCents),
  ]
    .filter(Boolean)
    .join(', ')
}
