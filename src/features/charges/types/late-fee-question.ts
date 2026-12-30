import type { TenantRules } from '../../../../worker/db/schema'
import { formatCents } from '../../../utils/currency'
import { daysBetween, formatMonthName } from '../../../utils/date'
import { formatCount } from '../../../utils/format-count'
import { lateFeeCents } from '../../../utils/late-fee'
import type { LedgerEntry } from '../../ledger/types/ledger-entry'
import { rentMonthStatus, type RentMonth } from '../../ledger/types/rent-month'

// a question that was answered with no
export type LateFeeAnswer = { kind: 'add' | 'remove'; month: string }

export type LateFeeQuestion = {
  month: string
  amountCents: number
  text: string
} & ({ kind: 'add' } | { kind: 'remove'; chargeId: string; chargedOn: string })

type LateFeeInput = {
  // oldest first
  rows: LedgerEntry[]
  months: RentMonth[]
  rules: TenantRules
  answers: LateFeeAnswer[]
  today: string
}

const isAnswered = (
  answers: LateFeeAnswer[],
  kind: LateFeeAnswer['kind'],
  month: string,
) => answers.some((a) => a.kind === kind && a.month === month)

// late fees for rent that turned out to be paid on time, such as after a payment's date was corrected
export const lateFeesInDoubt = ({
  rows,
  months,
  answers,
  today,
}: Omit<LateFeeInput, 'rules'>) => {
  const onTime = new Set(
    months
      .filter((rent) => rentMonthStatus(rent, today) === 'paid')
      .map(({ month }) => month),
  )
  return rows.filter(
    ({ type, month }) =>
      type === 'lateFee' &&
      onTime.has(month) &&
      !isAnswered(answers, 'remove', month),
  )
}

// a late month that has no late fee yet
const lateMonth = ({ months, answers, today }: LateFeeInput) =>
  months.find(
    ({ month, rentCents, paidCents, lateOn, lateFee }) =>
      paidCents < rentCents &&
      lateOn <= today &&
      !lateFee &&
      !isAnswered(answers, 'add', month),
  )

// one at a time, the oldest first
export const lateFeeQuestion = (
  input: LateFeeInput,
): LateFeeQuestion | undefined => {
  const { rules, today } = input
  const [doubt] = lateFeesInDoubt(input)
  if (doubt?.id)
    return {
      kind: 'remove',
      month: doubt.month,
      amountCents: doubt.amountCents,
      chargeId: doubt.id,
      chargedOn: doubt.date,
      text: `${formatMonthName(doubt.month, today)} rent was paid on time. Remove the ${formatCents(doubt.amountCents)} late fee?`,
    }

  const late = lateMonth(input)
  const amountCents = late ? lateFeeCents(rules, late.rentCents) : 0
  if (!late || amountCents === 0) return undefined
  const days = formatCount(daysBetween(late.dueOn, today), 'day')
  return {
    kind: 'add',
    month: late.month,
    amountCents,
    text: `${formatMonthName(late.month, today)} is ${days} late. Add the ${formatCents(amountCents)} late fee?`,
  }
}
