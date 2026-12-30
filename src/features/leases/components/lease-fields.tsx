import type { Ref } from 'react'
import CurrencyField from '../../../components/ui/currency-field'
import DateField from '../../../components/ui/date-field'
import MonthField from '../../../components/ui/month-field'
import Picker from '../../../components/ui/picker'
import { addMonths } from '../../../utils/date'
import {
  dueDayOptions,
  firstDayOf,
  type NewLeaseDraft,
} from '../types/new-lease'

type LeaseFieldsProps = NewLeaseDraft & {
  onChange: (changes: Partial<NewLeaseDraft>) => void
  today: string
  rentError?: string
  lastDayError?: string
  rentRef?: Ref<HTMLInputElement>
  lastDayRef?: Ref<HTMLInputElement>
}

export default function LeaseFields({
  rentCents,
  dueDay,
  firstMonth,
  lastDay,
  onChange,
  today,
  rentError,
  lastDayError,
  rentRef,
  lastDayRef,
}: LeaseFieldsProps) {
  const thisMonth = today.slice(0, 7)

  return (
    <div className="flex flex-col gap-5">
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
      <div className="grid grid-cols-2 gap-x-4">
        <MonthField
          label="First month"
          value={firstMonth}
          onValueChange={(firstMonth) => onChange({ firstMonth })}
          min={addMonths(thisMonth, -120)}
          max={addMonths(thisMonth, 24)}
        />
        <DateField
          label="Lease ends, optional"
          placeholder="No end date"
          value={lastDay}
          onValueChange={(lastDay) => onChange({ lastDay })}
          min={firstDayOf(firstMonth)}
          error={lastDayError}
          inputRef={lastDayRef}
        />
      </div>
    </div>
  )
}
