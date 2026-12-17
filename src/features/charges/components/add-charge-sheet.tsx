import { useId, useState, type FormEvent } from 'react'
import AmountField from '../../../components/ui/amount-field'
import BottomSheet from '../../../components/ui/bottom-sheet'
import ChipGroup from '../../../components/ui/chip-group'
import DateRow from '../../../components/ui/date-row'
import { FieldGroup } from '../../../components/ui/field'
import SectionHeading from '../../../components/ui/section-heading'
import SelectRow from '../../../components/ui/select-row'
import SubmitFooter from '../../../components/ui/submit-footer'
import TextareaRow from '../../../components/ui/textarea-row'
import { formatCents } from '../../../utils/currency'
import { formatMonthYear, recentMonths } from '../../../utils/date'
import { toHundredths } from '../../../utils/hundredths'
import { balanceHint } from '../../tenants/types/balance-hint'
import { useCreateCharge } from '../api/create-charge'
import { chargeTypes, type ChargeType } from '../types/charge-type'

type AddChargeSheetProps = {
  tenantId: string
  tenantName: string
  balanceCents: number
  today: string
  open: boolean
  onOpenChange: (open: boolean) => void
}

const submitLabels: Record<ChargeType, string> = {
  charge: 'Add charge',
  lateFee: 'Add late fee',
}

const notePlaceholders: Record<ChargeType, string> = {
  charge: 'Repair, utilities…',
  lateFee: 'Optional',
}

export default function AddChargeSheet({
  tenantId,
  tenantName,
  balanceCents,
  today,
  open,
  onOpenChange,
}: AddChargeSheetProps) {
  const ids = useId()
  const createCharge = useCreateCharge(tenantId)
  const [type, setType] = useState<ChargeType>('charge')
  const [amount, setAmount] = useState('')
  const [chargedOn, setChargedOn] = useState(today)
  const [forMonth, setForMonth] = useState(today.slice(0, 7))
  const [note, setNote] = useState('')

  const amountCents = toHundredths(amount)
  const canSubmit =
    amountCents > 0 &&
    chargedOn !== '' &&
    chargedOn <= today &&
    !createCharge.isPending
  const monthOptions = recentMonths(today, 12).map((month) => ({
    value: month,
    label: formatMonthYear(month),
  }))

  const [wasOpen, setWasOpen] = useState(open)

  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setType('charge')
      setAmount('')
      setChargedOn(today)
      setForMonth(today.slice(0, 7))
      setNote('')
    }
  }

  const handleOpenChange = (next: boolean) => {
    onOpenChange(next)
    if (!next) createCharge.reset()
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!canSubmit) return
    createCharge.mutate(
      {
        tenantId,
        type,
        amountCents,
        chargedOn,
        forMonth: type === 'lateFee' ? forMonth : undefined,
        note: note.trim() || undefined,
      },
      { onSuccess: () => handleOpenChange(false) },
    )
  }

  return (
    <BottomSheet
      open={open}
      onOpenChange={handleOpenChange}
      title="Add charge"
      subtitle={[
        tenantName,
        balanceCents > 0 && `Owes ${formatCents(balanceCents)}`,
      ]
        .filter(Boolean)
        .join(' · ')}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <section className="flex flex-col gap-2.5">
          <SectionHeading id={`${ids}-type`}>Type</SectionHeading>
          <ChipGroup
            labelledBy={`${ids}-type`}
            value={type}
            onChange={setType}
            options={chargeTypes}
          />
        </section>
        <AmountField
          id={`${ids}-amount`}
          label="Amount"
          value={amount}
          onChange={setAmount}
        />
        <FieldGroup>
          <DateRow
            id={`${ids}-date`}
            label="Date"
            required
            max={today}
            value={chargedOn}
            onChange={setChargedOn}
          />
          {type === 'lateFee' && (
            <SelectRow
              id={`${ids}-for-month`}
              label="For month"
              value={forMonth}
              onChange={setForMonth}
              options={monthOptions}
            />
          )}
          <TextareaRow
            id={`${ids}-note`}
            label="Note"
            maxLength={256}
            placeholder={notePlaceholders[type]}
            value={note}
            onChange={setNote}
          />
        </FieldGroup>
        <SubmitFooter
          label={submitLabels[type]}
          pendingLabel="Adding…"
          hint={balanceHint(tenantName, balanceCents + amountCents)}
          error={
            createCharge.isError
              ? "Couldn't add the charge. Try again."
              : undefined
          }
          pending={createCharge.isPending}
          disabled={!canSubmit}
        />
      </form>
    </BottomSheet>
  )
}
