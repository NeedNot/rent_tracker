import type { Lease } from '../../../../worker/api/schemas/leases'
import {
  addDays,
  addMonths,
  formatMonthDay,
  formatShortMonthYear,
  monthsBetween,
} from '../../../utils/date'
import { formatCount } from '../../../utils/format-count'
import { isSameList } from '../../../utils/is-same'
import type { LeaseColor } from './lease-color'
import type { GridLease } from './lease-grid'
import {
  chargedUntil,
  firstMonthOf,
  lastDayOf,
  lastMonthOf,
  type LeaseTerms,
} from './lease-months'
import { firstDayOf, type NewLeaseDraft } from './new-lease'

export type SavedLease = LeaseTerms & Pick<Lease, 'id'>

export type PlannedLease = NewLeaseDraft & {
  key: number
  color: LeaseColor
  // null for a new one
  saved: SavedLease | null
}

// The leases while they are edited. They can overlap here, and then the last one in the list wins:
// a lease that is moved away again gives the others their months back.
export type LeasePlan = PlannedLease[]

const NEVER = '9999-12'

const endOf = (lease: PlannedLease) => {
  const last = lastMonthOf(lease) ?? NEVER
  // with an end before its start it still shows, so that it can be corrected
  return last < lease.firstMonth ? lease.firstMonth : last
}

const oldestFirst = (a: PlannedLease, b: PlannedLease) =>
  a.firstMonth.localeCompare(b.firstMonth)

export const toPlan = (leases: SavedLease[]): LeasePlan =>
  leases
    .toSorted((a, b) => a.firstDay.localeCompare(b.firstDay))
    .map((lease, i) => ({
      key: i + 1,
      color: ((i % 4) + 1) as LeaseColor,
      saved: lease,
      rentCents: lease.rentCents,
      dueDay: lease.dueDay,
      firstMonth: firstMonthOf(lease),
      lastDay: lease.lastDay,
    }))

// what is left of each lease once the ones over it have cut it short, oldest first
export const laidOut = (plan: LeasePlan): PlannedLease[] => {
  const placed: PlannedLease[] = []
  for (const lease of plan.toReversed()) {
    let { firstMonth, lastDay } = lease
    let last = endOf(lease)
    for (const over of placed.toSorted(oldestFirst)) {
      const overLast = endOf(over)
      if (overLast < firstMonth || over.firstMonth > last) continue
      if (over.firstMonth > firstMonth) {
        last = addMonths(over.firstMonth, -1)
        lastDay = lastDayOf(last)
        break
      }
      if (overLast >= last) {
        last = ''
        break
      }
      firstMonth = addMonths(overLast, 1)
    }
    if (firstMonth <= last) placed.push({ ...lease, firstMonth, lastDay })
  }
  return placed.sort(oldestFirst)
}

// "to 20", or "to Jan 5" when rent due the 10th covers that day too
const endNote = (last: string, lastDay: string) => {
  if (lastDay === lastDayOf(last)) return undefined
  return lastDay.startsWith(last)
    ? `to ${Number(lastDay.slice(8))}`
    : `to ${formatMonthDay(lastDay)}`
}

export const toGridLease = (lease: PlannedLease): GridLease => {
  const { key, firstMonth, lastDay, rentCents, color } = lease
  const last = endOf(lease)
  return {
    key,
    firstMonth,
    lastMonth: lastDay ? last : null,
    endNote:
      lastDay && lastDay >= firstMonth ? endNote(last, lastDay) : undefined,
    rentCents,
    color,
  }
}

// "Mar 2025 to Feb 2027" with "24 months"
export const planHeading = (lease: PlannedLease) => {
  const first = formatShortMonthYear(lease.firstMonth)
  if (!lease.lastDay) return { months: `From ${first}`, length: 'no end date' }
  const last = endOf(lease)
  return {
    months:
      last === lease.firstMonth
        ? first
        : `${first} to ${formatShortMonthYear(last)}`,
    length: formatCount(monthsBetween(lease.firstMonth, last).length, 'month'),
  }
}

const newColor = (
  shown: PlannedLease[],
  neighbors: (PlannedLease | undefined)[],
) => {
  const colors: LeaseColor[] = [1, 2, 3, 4]
  const unusedBy = (leases: (PlannedLease | undefined)[]) =>
    colors.find((color) => leases.every((lease) => lease?.color !== color))
  return unusedBy(shown) ?? unusedBy(neighbors) ?? 1
}

// The lease that starts in a month, a new one if need be. A new one fills the gap between two
// leases, takes over the rest of a lease it lands on, and otherwise has no end. It starts with
// the terms of the lease before it.
export const leaseFrom = (plan: LeasePlan, month: string) => {
  const shown = laidOut(plan)
  const under = shown.find(
    (lease) => lease.firstMonth <= month && endOf(lease) >= month,
  )
  if (under?.firstMonth === month) return { plan, key: under.key }

  const before = shown.findLast((lease) => lease.firstMonth < month)
  const after = shown.find((lease) => lease.firstMonth > month)
  const fillsGap = !under && before && after
  const key = Math.max(0, ...plan.map((lease) => lease.key)) + 1
  const lease: PlannedLease = {
    key,
    color: newColor(shown, [before, after]),
    saved: null,
    rentCents: before?.rentCents ?? null,
    dueDay: (before ?? after)?.dueDay ?? 1,
    firstMonth: fillsGap ? addMonths(endOf(before), 1) : month,
    lastDay: under
      ? under.lastDay
      : after
        ? lastDayOf(addMonths(after.firstMonth, -1))
        : null,
  }
  return { plan: [...plan, lease], key }
}

// where the button for another lease puts it: after the last one, or into it from next month
export const nextLeaseMonth = (plan: LeasePlan, thisMonth: string) => {
  const nextMonth = addMonths(thisMonth, 1)
  const last = laidOut(plan).at(-1)
  if (!last) return nextMonth
  if (last.lastDay) return addMonths(endOf(last), 1)
  return last.firstMonth < nextMonth ? nextMonth : addMonths(last.firstMonth, 1)
}

// what is changed goes over the others
export const changeLease = (
  plan: LeasePlan,
  key: number,
  changes: Partial<NewLeaseDraft>,
): LeasePlan => {
  const lease = laidOut(plan).find((l) => l.key === key)
  if (!lease) return plan
  return [...plan.filter((l) => l.key !== key), { ...lease, ...changes }]
}

export const removeLease = (plan: LeasePlan, key: number): LeasePlan =>
  plan.filter((lease) => lease.key !== key)

export type LeaseToSave = LeaseTerms & { id: string | null }

// oldest first
export const toLeases = (plan: LeasePlan): LeaseToSave[] => {
  const leases = laidOut(plan).map((lease, i, shown) => {
    const { saved, dueDay } = lease
    const before = shown[i - 1]?.lastDay
    // a lease from before this editor can start in the middle of a month
    const keepsFirstDay =
      saved &&
      firstMonthOf({ firstDay: saved.firstDay, dueDay }) === lease.firstMonth &&
      (!before || saved.firstDay > before)
    return {
      id: saved?.id ?? null,
      rentCents: lease.rentCents ?? 0,
      dueDay,
      firstDay: keepsFirstDay ? saved.firstDay : firstDayOf(lease.firstMonth),
      lastDay: lease.lastDay,
    }
  })
  // rent due the 10th covers days of the next month, which a next lease can start in
  return leases.map((lease, i) => {
    const next = leases[i + 1]
    return next && (!lease.lastDay || lease.lastDay >= next.firstDay)
      ? { ...lease, lastDay: addDays(next.firstDay, -1) }
      : lease
  })
}

const terms = (leases: LeaseToSave[]) =>
  leases
    .map(({ id, rentCents, dueDay, firstDay, lastDay }) => ({
      id,
      rentCents,
      dueDay,
      firstDay,
      lastDay,
    }))
    .sort((a, b) => a.firstDay.localeCompare(b.firstDay))

export const hasChanges = (saved: SavedLease[], leases: LeaseToSave[]) =>
  !isSameList(terms(saved), terms(leases))

// rent that is already on the statement
export const changesPast = (
  saved: SavedLease[],
  leases: LeaseToSave[],
  today: string,
) => !isSameList(chargedUntil(saved, today), chargedUntil(leases, today))
