import { X } from 'lucide-react'
import type { Lease } from '../../../../worker/api/schemas/leases'
import DateInput from '../../../components/ui/date-input'
import FormSection, {
  formRowClassName,
} from '../../../components/ui/form-section'
import { formatDate } from '../../../utils/date'
import { earliestChangeDay, type LeaseDraft } from '../types/lease-draft'
import type { LeaseSlot } from '../types/lease-slot'
import FieldLabel from './field-label'

type DatesSectionProps = {
  id: string
  value: LeaseDraft
  onChange: (value: LeaseDraft) => void
  lease: Lease | null
  slot?: LeaseSlot
}

export default function DatesSection({
  id,
  value,
  onChange,
  lease,
  slot,
}: DatesSectionProps) {
  const update = (changes: Partial<LeaseDraft>) =>
    onChange({ ...value, ...changes })
  const lastDayChanged = lease && (value.lastDay || null) !== lease.lastDay
  const earliestDay = lease
    ? earliestChangeDay(lease)
    : (slot?.firstDay ?? undefined)
  const latestDay = slot?.lastDay

  return (
    <FormSection id={id} title="Dates">
      <div className={`${formRowClassName} flex items-center gap-3`}>
        <FieldLabel
          htmlFor={`${id}-first-day`}
          label={lease ? 'Takes effect' : 'Start'}
          note={lease ? 'Earlier months keep the old terms' : undefined}
        />
        <DateInput
          id={`${id}-first-day`}
          required
          min={earliestDay}
          max={latestDay}
          value={value.firstDay}
          onChange={(event) => update({ firstDay: event.target.value })}
        />
      </div>

      <div className={`${formRowClassName} flex items-center gap-3`}>
        <FieldLabel
          htmlFor={`${id}-last-day`}
          label="Until"
          note={
            latestDay
              ? `Leave empty to end ${formatDate(latestDay)}`
              : 'Leave empty if ongoing'
          }
          previous={
            lastDayChanged
              ? lease.lastDay
                ? formatDate(lease.lastDay)
                : 'ongoing'
              : undefined
          }
        />
        {value.lastDay && (
          <button
            type="button"
            aria-label="Clear until date"
            onClick={() => update({ lastDay: '' })}
            className="focus-visible:outline-brand -mx-1 flex size-10 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 active:bg-black/5"
          >
            <X aria-hidden className="text-ink-muted size-5" />
          </button>
        )}
        <DateInput
          id={`${id}-last-day`}
          min={value.firstDay || earliestDay}
          max={latestDay}
          value={value.lastDay}
          onChange={(event) => update({ lastDay: event.target.value })}
        />
      </div>
    </FormSection>
  )
}
