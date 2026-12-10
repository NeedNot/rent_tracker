import { X } from 'lucide-react'
import { useId, useState, type FormEvent } from 'react'
import type { Lease } from '../../../../worker/api/schemas/leases'
import BottomSheet from '../../../components/ui/bottom-sheet'
import DateInput from '../../../components/ui/date-input'
import FormSection, {
  formRowClassName,
} from '../../../components/ui/form-section'
import SubmitFooter from '../../../components/ui/submit-footer'
import { changedFields } from '../../../utils/changed-fields'
import { formatCents } from '../../../utils/currency'
import { addDays, formatDate } from '../../../utils/date'
import { ordinal } from '../../../utils/ordinal'
import { useDeleteLease } from '../api/delete-lease'
import { useUpdateLease } from '../api/update-lease'
import FieldLabel from './field-label'

type EditLeaseSheetProps = {
  tenantId: string
  lease: Lease
  // the leases just before and after it; its dates must stay between them
  previous: Lease | null
  next: Lease | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function EditLeaseSheet({
  tenantId,
  lease,
  previous,
  next,
  open,
  onOpenChange,
}: EditLeaseSheetProps) {
  const ids = useId()
  const updateLease = useUpdateLease(tenantId)
  const deleteLease = useDeleteLease(tenantId)
  const [firstDay, setFirstDay] = useState(lease.firstDay)
  const [lastDay, setLastDay] = useState(lease.lastDay ?? '')
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false)
  const [wasOpen, setWasOpen] = useState(open)

  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setFirstDay(lease.firstDay)
      setLastDay(lease.lastDay ?? '')
      setIsConfirmingDelete(false)
    }
  }

  // the overlap triggers allow only the newest lease to be ongoing, so a lease with a next one needs an end date
  // a previous lease this one closed moves its end along, so it only has to keep its first day
  const earliestDay =
    previous?.closedByLeaseId === lease.id
      ? addDays(previous.firstDay, 1)
      : previous?.lastDay && addDays(previous.lastDay, 1)
  const latestDay = next && addDays(next.firstDay, -1)

  const reset = () => {
    updateLease.reset()
    deleteLease.reset()
  }

  const close = () => {
    onOpenChange(false)
    reset()
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    // a sent lastDay drops the link that lets deleting the next lease reopen this one, so only changes go
    const changes = changedFields(
      { firstDay: lease.firstDay, lastDay: lease.lastDay },
      { firstDay, lastDay: lastDay || null },
    )
    if (Object.keys(changes).length === 0) return close()
    updateLease.mutate({ id: lease.id, ...changes }, { onSuccess: close })
  }

  return (
    <BottomSheet
      open={open}
      onOpenChange={(isOpen) => {
        onOpenChange(isOpen)
        if (!isOpen) reset()
      }}
      title="Edit lease"
      subtitle={`${formatCents(lease.rentCents)} / month · Due the ${ordinal(lease.dueDay)}`}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <FormSection id={`${ids}-dates`} title="Dates">
          <div className={`${formRowClassName} flex items-center gap-3`}>
            <FieldLabel
              htmlFor={`${ids}-first-day`}
              label="Start"
              note={
                earliestDay ? `${formatDate(earliestDay)} or later` : undefined
              }
            />
            <DateInput
              id={`${ids}-first-day`}
              required
              min={earliestDay || undefined}
              max={lastDay || latestDay || undefined}
              value={firstDay}
              onChange={(event) => setFirstDay(event.target.value)}
            />
          </div>
          <div className={`${formRowClassName} flex items-center gap-3`}>
            <FieldLabel
              htmlFor={`${ids}-last-day`}
              label="Until"
              note={
                latestDay
                  ? `${formatDate(latestDay)} or earlier`
                  : 'Leave empty if ongoing'
              }
            />
            {lastDay && !next && (
              <button
                type="button"
                aria-label="Clear until date"
                onClick={() => setLastDay('')}
                className="focus-visible:outline-brand -mx-1 flex size-10 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 active:bg-black/5"
              >
                <X aria-hidden className="text-ink-muted size-5" />
              </button>
            )}
            <DateInput
              id={`${ids}-last-day`}
              required={Boolean(next)}
              min={firstDay || earliestDay || undefined}
              max={latestDay || undefined}
              value={lastDay}
              onChange={(event) => setLastDay(event.target.value)}
            />
          </div>
        </FormSection>
        <SubmitFooter
          label="Save dates"
          pendingLabel="Saving…"
          hint="Rent and due day can't change. To fix them, delete this lease and add it again."
          error={
            updateLease.isError
              ? "Couldn't save the dates. Check that they don't overlap another lease."
              : undefined
          }
          pending={updateLease.isPending}
        />
      </form>
      {isConfirmingDelete ? (
        <div className="rounded-card bg-danger-soft mt-4 flex flex-col gap-3 p-4">
          <p role={deleteLease.isError ? 'alert' : undefined}>
            {deleteLease.isError
              ? "Couldn't delete the lease. Try again."
              : "Delete this lease? This can't be undone."}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setIsConfirmingDelete(false)}
              className="border-line bg-surface focus-visible:outline-brand h-12 flex-1 rounded-full border font-semibold focus-visible:outline-2 active:bg-black/5"
            >
              Keep
            </button>
            <button
              type="button"
              disabled={deleteLease.isPending}
              onClick={() => deleteLease.mutate(lease.id, { onSuccess: close })}
              className="bg-danger focus-visible:outline-danger h-12 flex-1 rounded-full font-semibold text-white focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.98] disabled:opacity-60"
            >
              {deleteLease.isPending ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsConfirmingDelete(true)}
          className="text-danger focus-visible:outline-danger mt-2 h-12 w-full rounded-full font-semibold focus-visible:outline-2 active:bg-black/5"
        >
          Delete lease
        </button>
      )}
    </BottomSheet>
  )
}
