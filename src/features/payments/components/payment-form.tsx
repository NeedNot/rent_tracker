import { useEffect, useRef, type FormEvent, type ReactNode } from 'react'
import Button from '../../../components/ui/button'
import ChipGroup from '../../../components/ui/chip-group'
import DateField from '../../../components/ui/date-field'
import Field from '../../../components/ui/field'
import MonthField from '../../../components/ui/month-field'
import MoneyField from '../../../components/ui/money-field'
import { useFieldErrors } from '../../../hooks/use-field-errors'
import { cn } from '../../../lib/utils'
import { isInFuture } from '../../../utils/day-error'
import type { RentMonth } from '../../ledger/types/rent-month'
import {
  MAX_NOTE_LENGTH,
  paymentErrors,
  toNewPayment,
  type NewPayment,
  type PaymentDraft,
} from '../types/payment-draft'
import { paymentMethods } from '../types/payment-method'

type PaymentFormProps = {
  draft: PaymentDraft
  onChange: (changes: Partial<PaymentDraft>) => void
  today: string
  // the months with rent, oldest first
  months: RentMonth[]
  saving: boolean
  saveLabel: string
  onSave: (payment: NewPayment) => void
  // under the save button
  secondButton?: ReactNode
  // what saving does, above the buttons
  children: ReactNode
}

// a payment's fields, for a new one and for one that is changed
export default function PaymentForm({
  draft,
  onChange,
  today,
  months,
  saving,
  saveLabel,
  onSave,
  secondButton,
  children,
}: PaymentFormProps) {
  const { errors, control, check } = useFieldErrors(paymentErrors(draft, today))
  const buttons = useRef<HTMLDivElement>(null)
  const isCredit = draft.method === 'credit'
  const inFuture = isInFuture(draft.paidOn, today)

  // a second button lands below a small screen
  const hasSecond = Boolean(secondButton)
  useEffect(() => {
    if (hasSecond) buttons.current?.scrollIntoView({ block: 'nearest' })
  }, [hasSecond])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (saving || !check()) return
    const payment = toNewPayment(draft)
    if (payment) onSave(payment)
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4.5">
      <MoneyField
        label="Amount"
        valueCents={draft.amountCents}
        onValueChange={(amountCents) => onChange({ amountCents })}
        error={errors.amount}
        inputRef={control('amount')}
      />
      <ChipGroup
        label="Paid by"
        columns="4+3"
        options={paymentMethods}
        value={draft.method}
        onValueChange={(method) => onChange({ method })}
      />
      <div className={cn(isCredit && 'grid grid-cols-2 gap-x-4')}>
        {isCredit && (
          <MonthField
            label="For which month?"
            value={draft.forMonth}
            onValueChange={(forMonth) => onChange({ forMonth })}
            min={months[0]?.month ?? draft.forMonth}
            max={months.at(-1)?.month ?? draft.forMonth}
          />
        )}
        <DateField
          label={isCredit ? 'Date' : 'Date received'}
          value={draft.paidOn}
          onValueChange={(paidOn) => onChange({ paidOn })}
          max={today}
          error={inFuture ? paymentErrors(draft, today).paidOn : errors.paidOn}
          inputRef={control('paidOn')}
        />
      </div>
      <Field
        label="Note, optional"
        placeholder="Add a note"
        value={draft.note}
        onValueChange={(note) => onChange({ note })}
        maxLength={MAX_NOTE_LENGTH}
        autoComplete="off"
      />
      {/* a new balance or a question is read out */}
      <div role="status">{children}</div>
      {/* the margin is the sheet's space below its contents */}
      <div ref={buttons} className="flex scroll-mb-21 flex-col gap-2.5">
        <Button type="submit" loading={saving} disabled={inFuture}>
          {saveLabel}
        </Button>
        {secondButton}
      </div>
    </form>
  )
}
