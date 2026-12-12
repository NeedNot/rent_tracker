import { useId, useState, type FormEvent } from 'react'
import BottomSheet from '../../../components/ui/bottom-sheet'
import { sanitizeHundredths, toHundredths } from '../../../utils/hundredths'
import { useCreatePayment } from '../api/create-payment'
import { paymentMethods, type PaymentMethod } from '../types/payment-method'

type LogPaymentSheetProps = {
  tenantId: string
  tenantName: string
  today: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function LogPaymentSheet({
  tenantId,
  tenantName,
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
  const [addLateFee, setAddLateFee] = useState(false)
  const [lateFee, setLateFee] = useState('')

  const amountCents = toHundredths(amount)
  const lateFeeCents = toHundredths(lateFee)
  const canSubmit =
    amountCents > 0 &&
    paidOn !== '' &&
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
      setAddLateFee(false)
      setLateFee('')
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
      subtitle={tenantName}
    >
      <form onSubmit={handleSubmit}>
        <p>
          <label htmlFor={`${ids}-amount`}>Amount ($)</label>
          <br />
          <input
            id={`${ids}-amount`}
            required
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            value={amount}
            onChange={(event) =>
              setAmount(sanitizeHundredths(event.target.value))
            }
          />
        </p>
        <p>
          <label htmlFor={`${ids}-date`}>Date</label>
          <br />
          <input
            id={`${ids}-date`}
            type="date"
            required
            value={paidOn}
            onChange={(event) => setPaidOn(event.target.value)}
          />
        </p>
        <p>
          <label htmlFor={`${ids}-method`}>Method</label>
          <br />
          <select
            id={`${ids}-method`}
            value={method}
            onChange={(event) => setMethod(event.target.value as PaymentMethod)}
          >
            {paymentMethods.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </p>
        <p>
          <label htmlFor={`${ids}-note`}>Note</label>
          <br />
          <textarea
            id={`${ids}-note`}
            maxLength={256}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </p>
        <p>
          <label>
            <input
              type="checkbox"
              checked={addLateFee}
              onChange={(event) => setAddLateFee(event.target.checked)}
            />{' '}
            Add late fee
          </label>
        </p>
        <p>
          <label htmlFor={`${ids}-late-fee`}>Late fee amount ($)</label>
          <br />
          <input
            id={`${ids}-late-fee`}
            required={addLateFee}
            disabled={!addLateFee}
            inputMode="decimal"
            autoComplete="off"
            placeholder="0.00"
            value={lateFee}
            onChange={(event) =>
              setLateFee(sanitizeHundredths(event.target.value))
            }
          />
        </p>
        {createPayment.isError && (
          <p role="alert">{createPayment.error.message}</p>
        )}
        <button type="submit" disabled={!canSubmit}>
          {createPayment.isPending ? 'Logging…' : 'Log payment'}
        </button>
      </form>
    </BottomSheet>
  )
}
