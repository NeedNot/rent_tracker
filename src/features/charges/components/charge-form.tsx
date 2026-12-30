import { useState, type FormEvent } from 'react'
import Button from '../../../components/ui/button'
import ChipGroup from '../../../components/ui/chip-group'
import DateField from '../../../components/ui/date-field'
import Field from '../../../components/ui/field'
import MoneyField from '../../../components/ui/money-field'
import { useFieldErrors } from '../../../hooks/use-field-errors'
import { formatCents } from '../../../utils/currency'
import { isInFuture } from '../../../utils/day-error'
import type { Statement } from '../../ledger/types/statement'
import BalanceEffect from '../../tenants/components/balance-effect'
import { newBalance } from '../../tenants/types/balance-words'
import {
  chargeAmount,
  chargeErrors,
  chargeKinds,
  lateFeeMonths,
  MAX_NOTE_LENGTH,
  newChargeDraft,
  toNewCharge,
  type ChargeDraft,
  type NewCharge,
} from '../types/charge-draft'
import LateFeeMonthField from './late-fee-month-field'

type ChargeFormProps = {
  statement: Statement
  saving: boolean
  onSave: (charge: NewCharge) => void
}

export default function ChargeForm({
  statement: { tenant, balanceCents, months },
  saving,
  onSave,
}: ChargeFormProps) {
  const { name, rules, today } = tenant
  const [draft, setDraft] = useState(() => newChargeDraft(months, today))
  const change = (changes: Partial<ChargeDraft>) =>
    setDraft((current) => ({ ...current, ...changes }))

  const { kind, note, chargedOn, month } = draft
  const isLateFee = kind === 'lateFee'
  const lateMonths = lateFeeMonths(months, today)
  const amountCents = chargeAmount(draft, months, rules)
  const found = chargeErrors(draft, amountCents, today)
  const { errors, control, check } = useFieldErrors(found)
  const inFuture = !isLateFee && isInFuture(chargedOn, today)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (saving || !check()) return
    const charge = toNewCharge(draft, amountCents, today)
    if (charge) onSave(charge)
  }

  const amount = amountCents ? `${formatCents(amountCents)} ` : ''

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4.5">
      {lateMonths.length > 0 && (
        <ChipGroup
          label="Kind of charge"
          columns={2}
          options={chargeKinds}
          value={kind}
          onValueChange={(kind) => change({ kind })}
        />
      )}
      {isLateFee && month ? (
        <LateFeeMonthField
          months={lateMonths}
          today={today}
          value={month}
          onValueChange={(month) => change({ month })}
        />
      ) : (
        <Field
          label="What for"
          value={note}
          onValueChange={(note) => change({ note })}
          error={errors.note}
          inputRef={control('note')}
          maxLength={MAX_NOTE_LENGTH}
          autoComplete="off"
        />
      )}
      <MoneyField
        // so that the amount of one isn't typed on in the other
        key={kind}
        label="Amount"
        valueCents={amountCents}
        onValueChange={(cents) =>
          change(isLateFee ? { feeCents: cents } : { amountCents: cents })
        }
        error={errors.amount}
        inputRef={control('amount')}
      />
      {!isLateFee && (
        <>
          <DateField
            label="Date"
            value={chargedOn}
            onValueChange={(chargedOn) => change({ chargedOn })}
            max={today}
            error={inFuture ? found.chargedOn : errors.chargedOn}
            inputRef={control('chargedOn')}
          />
          <div role="status">
            <BalanceEffect
              effect={newBalance(name, balanceCents + (amountCents ?? 0))}
            />
          </div>
        </>
      )}
      <Button type="submit" loading={saving} disabled={inFuture}>
        {isLateFee ? `Add ${amount}late fee` : `Add ${amount}charge`}
      </Button>
    </form>
  )
}
