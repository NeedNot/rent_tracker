import type { Ref } from 'react'
import CurrencyField from '../../../components/ui/currency-field'
import DateField from '../../../components/ui/date-field'
import MonthField from '../../../components/ui/month-field'
import Picker from '../../../components/ui/picker'
import { cn } from '../../../lib/utils'
import { addMonths } from '../../../utils/date'
import {
  dueDayOptions,
  firstDayOf,
  type NewLeaseDraft,
} from '../types/new-lease'

type LeaseFieldsProps = NewLeaseDraft & {
  onChange: (changes: Partial<NewLeaseDraft>) => void
  today: string
  lastDayLabel?: string
  datesFirst?: boolean
  rentError?: string
  lastDayError?: string
  rentRef?: Ref<HTMLInputElement>
  lastDayRef?: Ref<HTMLInputElement>
  className?: string
}

export default function LeaseFields({
  rentCents,
  dueDay,
  firstMonth,
  lastDay,
  onChange,
  today,
  lastDayLabel = 'Lease ends, optional',
  datesFirst = false,
  rentError,
  lastDayError,
  rentRef,
  lastDayRef,
  className,
}: LeaseFieldsProps) {
  const thisMonth = today.slice(0, 7)

  const rentAndDueDay = (
    <div className="grid grid-cols-2 gap-x-4">
      <CurrencyField
        label="Monthly rent"
        placeholder="$0"
        valueCents={rentCents}
        onValueChange={(rentCents) => onChange({ rentCents })}
        error={rentError}
        inputRef={rentRef}
      />
      <Picker
        label="Due day"
        options={dueDayOptions}
        value={dueDay}
        onValueChange={(dueDay) => onChange({ dueDay })}
      />
    </div>
  )
  const dates = (
    <div className="grid grid-cols-2 gap-x-4">
      <MonthField
        label="First month"
        value={firstMonth}
        onValueChange={(firstMonth) => onChange({ firstMonth })}
        min={addMonths(thisMonth, -120)}
        max={addMonths(thisMonth, 24)}
      />
      <DateField
        label={lastDayLabel}
        placeholder="No end date"
        value={lastDay}
        onValueChange={(lastDay) => onChange({ lastDay })}
        min={firstDayOf(firstMonth)}
        error={lastDayError}
        inputRef={lastDayRef}
      />
    </div>
  )

  return (
    <div className={cn('flex flex-col gap-5', className)}>
      {datesFirst ? dates : rentAndDueDay}
      {datesFirst ? rentAndDueDay : dates}
    </div>
  )
}
