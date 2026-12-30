import type { TenantRules } from '../../../../worker/db/schema'
import { dayError } from '../../../utils/day-error'
import { lateFeeCents } from '../../../utils/late-fee'
import { wasLate, type RentMonth } from '../../ledger/types/rent-month'

// the API's limit
export const MAX_NOTE_LENGTH = 256

export type ChargeDraft = {
  kind: 'lateFee' | 'charge'
  // what a charge is for
  note: string
  amountCents: number | null
  // null while it is empty or half typed
  chargedOn: string | null
  // the late fee's, "2026-12"; null when no month can have one
  month: string | null
  // undefined until it is changed: it follows the tenant's rules
  feeCents: number | null | undefined
}

export const chargeKinds = [
  { value: 'lateFee', label: 'Late fee' },
  { value: 'charge', label: 'Other' },
] satisfies { value: ChargeDraft['kind']; label: string }[]

// the months that were late and have no fee yet, the newest first
export const lateFeeMonths = (months: RentMonth[], today: string) =>
  months
    .filter((rent) => !rent.lateFee && wasLate(rent, today))
    .map(({ month }) => month)
    .toReversed()

export const newChargeDraft = (
  months: RentMonth[],
  today: string,
): ChargeDraft => ({
  kind: 'charge',
  note: '',
  amountCents: null,
  chargedOn: today,
  month: lateFeeMonths(months, today)[0] ?? null,
  feeCents: undefined,
})

export const chargeAmount = (
  { kind, amountCents, month, feeCents }: ChargeDraft,
  months: RentMonth[],
  rules: TenantRules,
) => {
  if (kind === 'charge') return amountCents
  if (feeCents !== undefined) return feeCents
  const rent = months.find((r) => r.month === month)
  return (rent && lateFeeCents(rules, rent.rentCents)) || null
}

// in the order of the fields
export const chargeErrors = (
  { kind, note, chargedOn }: ChargeDraft,
  amountCents: number | null,
  today: string,
) => {
  const isOther = kind === 'charge'
  return {
    note: isOther && !note.trim() ? 'Enter what it’s for' : undefined,
    amount: amountCents ? undefined : 'Enter an amount',
    chargedOn: isOther ? dayError(chargedOn, today) : undefined,
  }
}

// null until everything is filled in
export const toNewCharge = (
  { kind, note, chargedOn, month }: ChargeDraft,
  amountCents: number | null,
  today: string,
) => {
  if (!amountCents) return null
  if (kind === 'lateFee')
    return (
      month && { type: kind, amountCents, chargedOn: today, forMonth: month }
    )
  return (
    chargedOn &&
    note.trim() && { type: kind, amountCents, chargedOn, note: note.trim() }
  )
}

export type NewCharge = Exclude<ReturnType<typeof toNewCharge>, null | ''>
