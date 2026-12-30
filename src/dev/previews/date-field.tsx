import { useRef, useState, type ComponentProps } from 'react'
import Button from '../../components/ui/button'
import DateField from '../../components/ui/date-field'
import Field from '../../components/ui/field'
import FullscreenDialog from '../../components/ui/fullscreen-dialog'
import MonthField from '../../components/ui/month-field'
import Sheet from '../../components/ui/sheet'
import Variant from '../variant'

const today = '2026-12-29'

type DateProps = Omit<
  ComponentProps<typeof DateField>,
  'label' | 'value' | 'onValueChange'
> & {
  label?: string
  initial?: string | null
}

function DateReceived({
  label = 'Date received',
  initial = '2026-12-21',
  ...field
}: DateProps) {
  const [date, setDate] = useState(initial)
  return (
    <DateField label={label} value={date} onValueChange={setDate} {...field} />
  )
}

function LeaseEnds({ initial = '2027-12-31' }: { initial?: string | null }) {
  const [date, setDate] = useState(initial)
  return (
    <DateField
      label="Lease ends, optional"
      placeholder="No end date"
      value={date}
      onValueChange={setDate}
      min="2027-01-01"
    />
  )
}

function LeaseDates() {
  const [month, setMonth] = useState('2027-01')
  return (
    <div className="grid grid-cols-2 gap-x-4">
      <MonthField
        label="First month"
        value={month}
        onValueChange={setMonth}
        min="2016-12"
        max="2028-12"
      />
      <LeaseEnds />
    </div>
  )
}

function MissingDate() {
  const [date, setDate] = useState<string | null>(null)
  const [error, setError] = useState<string>()
  const input = useRef<HTMLInputElement>(null)
  return (
    <>
      <DateField
        label="Move-out date"
        placeholder="Choose a date"
        value={date}
        onValueChange={(next) => {
          setDate(next)
          setError(undefined)
        }}
        error={error}
        inputRef={input}
      />
      <Button
        variant="outline"
        onClick={() => {
          if (date) return
          setError('Choose the move-out date')
          input.current?.focus()
        }}
      >
        Move out
      </Button>
    </>
  )
}

function InDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('Maya Brooks')
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        New tenant
      </Button>
      {open && (
        <FullscreenDialog title="New tenant" onClose={() => setOpen(false)}>
          <div className="flex flex-col gap-5 px-4 pt-6">
            <Field label="Name" value={name} onValueChange={setName} />
            <LeaseDates />
            <p className="h-120">Enough below to make the dialog scroll</p>
            <DateReceived label="Near the end" />
          </div>
        </FullscreenDialog>
      )}
    </>
  )
}

function InSheet() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Record payment
      </Button>
      <Sheet title="Record payment" open={open} onOpenChange={setOpen}>
        <LeaseDates />
        <DateReceived max={today} hint="Shown on the statement" />
        <Button>Record payment</Button>
      </Sheet>
    </>
  )
}

export default function DateFieldPreview() {
  return (
    <>
      <Variant name="Filled">
        <DateReceived hint="Shown on the statement" />
      </Variant>
      <Variant name="Empty">
        <DateReceived
          initial={null}
          placeholder="Choose a date"
          hint="Shown on the statement"
        />
      </Variant>
      <Variant name="Error">
        <DateReceived error="Shown on the statement" />
      </Variant>
      <Variant name="Disabled">
        <DateReceived hint="Shown on the statement" disabled />
      </Variant>
      <Variant name="Beside a Month Field, optional">
        <LeaseDates />
      </Variant>
      <Variant name="From December 10 to today">
        <DateReceived label="Limited" min="2026-12-10" max={today} />
      </Variant>
      <Variant name="Missing answer gets the focus">
        <MissingDate />
      </Variant>
      <Variant name="Long texts">
        <DateReceived
          label="The day the tenant handed over the keys to the apartment above the bakery"
          initial={null}
          placeholder="The day on the receipt, or the day you noticed the payment"
          hint="Use the date on the check, even if you put it in the bank later"
        />
      </Variant>
      <Variant name="In a dialog that scrolls">
        <InDialog />
      </Variant>
      <Variant name="In a sheet">
        <InSheet />
      </Variant>
    </>
  )
}
