import { X } from 'lucide-react'
import type { ComponentProps } from 'react'
import type { Lease } from '../../../../worker/api/schemas/leases'
import FormSection, {
  formRowClassName,
} from '../../../components/ui/form-section'
import { formatDate } from '../../../utils/date'
import { earliestChangeDay, type LeaseDraft } from '../types/lease-draft'
import FieldLabel from './field-label'

type DatesSectionProps = {
  id: string
  value: LeaseDraft
  onChange: (value: LeaseDraft) => void
  current: Lease | null
}

export default function DatesSection({
  id,
  value,
  onChange,
  current,
}: DatesSectionProps) {
  const update = (changes: Partial<LeaseDraft>) =>
    onChange({ ...value, ...changes })
  const lastDayChanged = current && (value.lastDay || null) !== current.lastDay

  return (
    <FormSection id={id} title="Dates">
      <div className={`${formRowClassName} flex items-center gap-3`}>
        <FieldLabel
          htmlFor={`${id}-first-day`}
          label={current ? 'Takes effect' : 'Start'}
          note={current ? 'Earlier months keep the old terms' : undefined}
        />
        <DateInput
          id={`${id}-first-day`}
          required
          min={current ? earliestChangeDay(current) : undefined}
          value={value.firstDay}
          onChange={(event) => update({ firstDay: event.target.value })}
        />
      </div>

      <div className={`${formRowClassName} flex items-center gap-3`}>
        <FieldLabel
          htmlFor={`${id}-last-day`}
          label="Until"
          note="Leave empty if ongoing"
          previous={
            lastDayChanged
              ? current.lastDay
                ? formatDate(current.lastDay)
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
          min={value.firstDay || undefined}
          value={value.lastDay}
          onChange={(event) => update({ lastDay: event.target.value })}
        />
      </div>
    </FormSection>
  )
}

function DateInput(props: Omit<ComponentProps<'input'>, 'type' | 'className'>) {
  return (
    <div className="border-line focus-within:border-brand flex h-12 w-40 shrink-0 items-center rounded-xl border px-3">
      <input
        type="date"
        className="user-invalid:text-danger w-full min-w-0 bg-transparent font-semibold tabular-nums outline-none"
        {...props}
      />
    </div>
  )
}
