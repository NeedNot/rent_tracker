import { useId, useState, type FormEvent } from 'react'
import type { Lease } from '../../../../worker/api/schemas/leases'
import BottomSheet from '../../../components/ui/bottom-sheet'
import SubmitFooter from '../../../components/ui/submit-footer'
import { formatDate } from '../../../utils/date'
import { useCreateLease } from '../api/create-lease'
import { toLeaseDraft, toLeaseTerms, toSlotDraft } from '../types/lease-draft'
import type { LeaseSlot } from '../types/lease-slot'
import DatesSection from './dates-section'
import RentSection from './rent-section'

type CreateLeaseSheetProps = {
  tenantId: string
  tenantName: string
  contactName?: string
  // the newest terms, current or scheduled; changing them starts a new lease from the chosen day
  lease: Lease | null
  // the group's date; a new lease starts here by default
  today: string
  // set instead of lease to add a lease into the history: before the oldest lease or into a gap
  slot?: LeaseSlot
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function CreateLeaseSheet({
  tenantId,
  tenantName,
  contactName,
  lease,
  today,
  slot,
  open,
  onOpenChange,
}: CreateLeaseSheetProps) {
  const ids = useId()
  const createLease = useCreateLease(tenantId)
  const initialDraft = () =>
    slot ? toSlotDraft(slot) : toLeaseDraft(lease, today)
  const [draft, setDraft] = useState(initialDraft)
  const [wasOpen, setWasOpen] = useState(open)

  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setDraft(initialDraft())
  }

  const close = () => {
    onOpenChange(false)
    createLease.reset()
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const terms = toLeaseTerms(draft)
    const unchanged =
      lease &&
      terms.rentCents === lease.rentCents &&
      terms.dueDay === lease.dueDay &&
      terms.lastDay === lease.lastDay
    if (unchanged) return close()
    createLease.mutate({ tenantId, ...terms }, { onSuccess: close })
  }

  return (
    <BottomSheet
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) createLease.reset()
      }}
      title={title(lease, slot)}
      subtitle={[tenantName, contactName].filter(Boolean).join(' · ')}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <RentSection
          id={`${ids}-rent`}
          value={draft}
          onChange={setDraft}
          lease={lease}
        />
        <DatesSection
          id={`${ids}-dates`}
          value={draft}
          onChange={setDraft}
          lease={lease}
          slot={slot}
        />
        <SubmitFooter
          label={lease ? 'Save changes' : 'Add lease'}
          pendingLabel={lease ? 'Saving…' : 'Adding…'}
          hint={
            lease && draft.firstDay
              ? `Changes apply from ${formatDate(draft.firstDay)}.`
              : slot
                ? slotHint(slot)
                : 'You can change the terms later.'
          }
          error={
            createLease.isError
              ? "Couldn't save the lease. Check that it doesn't overlap another lease."
              : undefined
          }
          pending={createLease.isPending}
        />
      </form>
    </BottomSheet>
  )
}

const title = (lease: Lease | null, slot: LeaseSlot | undefined) => {
  if (lease) return 'Change lease'
  if (!slot) return 'New lease'
  return slot.firstDay ? 'Fill gap' : 'Earlier lease'
}

const slotHint = ({ firstDay, lastDay, next }: LeaseSlot) =>
  firstDay
    ? `No lease covers ${formatDate(firstDay)} – ${formatDate(lastDay)}.`
    : `For a lease that ended before ${formatDate(next.firstDay)}.`
