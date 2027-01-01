import type { Ref } from 'react'
import Button from '../../../components/ui/button'
import { cn } from '../../../lib/utils'
import { leaseColors } from '../types/lease-color'
import { planHeading, type PlannedLease } from '../types/lease-plan'
import type { leaseErrors, NewLeaseDraft } from '../types/new-lease'
import LeaseFields from './lease-fields'

type EditLeaseFormProps = {
  lease: PlannedLease
  errors: Partial<ReturnType<typeof leaseErrors>>
  onChange: (changes: Partial<NewLeaseDraft>) => void
  onDelete: () => void
  today: string
  rentRef: Ref<HTMLInputElement>
  lastDayRef: Ref<HTMLInputElement>
}

export default function EditLeaseForm({
  lease,
  errors,
  onChange,
  onDelete,
  today,
  rentRef,
  lastDayRef,
}: EditLeaseFormProps) {
  const { months, length } = planHeading(lease)

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <span
          aria-hidden
          className={cn('size-4 shrink-0', leaseColors[lease.color])}
        />
        <h2 className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-2">
          <span className="type-body-strong">{months}</span>{' '}
          <span className="type-caption text-secondary">{length}</span>
        </h2>
        <Button
          variant="text-danger"
          aria-label="Delete this lease"
          onClick={onDelete}
        >
          Delete
        </Button>
      </div>
      <LeaseFields
        rentCents={lease.rentCents}
        dueDay={lease.dueDay}
        firstMonth={lease.firstMonth}
        lastDay={lease.lastDay}
        onChange={onChange}
        today={today}
        datesFirst
        lastDayLabel={lease.lastDay ? 'Last day' : 'Last day, optional'}
        rentError={errors.rent}
        lastDayError={errors.lastDay}
        rentRef={rentRef}
        lastDayRef={lastDayRef}
        className="gap-3.5"
      />
    </div>
  )
}
