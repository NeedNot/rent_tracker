import { useId, useState, type FormEvent } from 'react'
import BottomSheet from '../../../components/ui/bottom-sheet'
import ChipGroup from '../../../components/ui/chip-group'
import SectionHeading from '../../../components/ui/section-heading'
import SubmitFooter from '../../../components/ui/submit-footer'
import { formatCents } from '../../../utils/currency'
import { fromHundredths, toHundredths } from '../../../utils/hundredths'
import { useCreatePayment } from '../api/create-payment'
import { paymentMethods, type PaymentMethod } from '../types/payment-method'
import AmountField from './amount-field'
import DetailsSection from './details-section'
import LateFeeSection from './late-fee-section'

type LateFeeDue = { month: string; feeCents: number }

type LogPaymentSheetProps = {
  tenantId: string
  tenantName: string
  balanceCents: number
  lateFeeDue: LateFeeDue | null
  gracePeriodDays: number
  today: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function LogPaymentSheet({
  tenantId,
  tenantName,
  balanceCents,
  lateFeeDue,
  gracePeriodDays,
  today,
  open,
  onOpenChange,
}: LogPaymentSheetProps) {
  const ids = useId()
  const createPayment = useCreatePayment(tenantId)
  const [amount, setAmount] = useState('')
  const [paidOn, setPaidOn] = useState(today)
  const [note, setNote] = useState('')
  const [method, setMethod] = useState<PaymentMethod>('zelle')
  const [addLateFee, setAddLateFee] = useState(lateFeeDue !== null)
  const [lateFee, setLateFee] = useState(() => toLateFeeDraft(lateFeeDue))

  const amountCents = toHundredths(amount)
  const lateFeeCents = addLateFee ? toHundredths(lateFee) : 0
  const canSubmit =
    amountCents > 0 &&
    paidOn !== '' &&
    paidOn <= today &&
    (!addLateFee || lateFeeCents > 0) &&
    !createPayment.isPending

  const [wasOpen, setWasOpen] = useState(open)

  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setAmount('')
      setPaidOn(today)
      setNote('')
      setMethod('zelle')
      setAddLateFee(lateFeeDue !== null)
      setLateFee(toLateFeeDraft(lateFeeDue))
    }
  }

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next)
    if (!next) createPayment.reset()
  }

  // method and late fee aren't sent yet: the payments API has no fields for them
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!canSubmit) return
    createPayment.mutate(
      { tenantId, amountCents, paidOn, note: note.trim() || undefined },
      { onSuccess: () => handleOpenChange(false) },
    )
  }

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleOpenChange}
      title="Log payment"
      subtitle={[
        tenantName,
        balanceCents > 0 && `Owes ${formatCents(balanceCents)}`,
      ]
        .filter(Boolean)
        .join(' · ')}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <AmountField id={`${ids}-amount`} value={amount} onChange={setAmount} />
        <DetailsSection
          id={`${ids}-details`}
          paidOn={paidOn}
          onPaidOnChange={setPaidOn}
          today={today}
          note={note}
          onNoteChange={setNote}
        />
        <section className="flex flex-col gap-2.5">
          <SectionHeading id={`${ids}-method`}>Method</SectionHeading>
          <ChipGroup
            labelledBy={`${ids}-method`}
            value={method}
            onChange={setMethod}
            options={paymentMethods}
          />
        </section>
        {lateFeeDue && (
          <LateFeeSection
            id={`${ids}-late-fee`}
            month={lateFeeDue.month}
            gracePeriodDays={gracePeriodDays}
            enabled={addLateFee}
            onEnabledChange={setAddLateFee}
            fee={lateFee}
            onFeeChange={setLateFee}
          />
        )}
        <SubmitFooter
          label="Log payment"
          pendingLabel="Logging…"
          hint={balanceHint(
            tenantName,
            balanceCents - amountCents + lateFeeCents,
          )}
          error={
            createPayment.isError
              ? "Couldn't log the payment. Try again."
              : undefined
          }
          pending={createPayment.isPending}
          disabled={!canSubmit}
        />
      </form>
    </BottomSheet>
  )
}

const toLateFeeDraft = (lateFeeDue: LateFeeDue | null) =>
  lateFeeDue ? fromHundredths(lateFeeDue.feeCents) : ''

const balanceHint = (tenantName: string, balanceCents: number) => {
  if (balanceCents > 0)
    return `After this, ${tenantName} owes ${formatCents(balanceCents)}.`
  if (balanceCents < 0)
    return `After this, ${tenantName} has ${formatCents(-balanceCents)} in credit.`
  return `After this, ${tenantName} is paid up.`
}
