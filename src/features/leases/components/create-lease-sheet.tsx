import { useId, useState, type FormEvent } from 'react'
import type { Lease } from '../../../../worker/api/schemas/leases'
import BottomSheet from '../../../components/ui/bottom-sheet'
import SubmitFooter from '../../../components/ui/submit-footer'
import { formatDate } from '../../../utils/date'
import { toHundredths } from '../../../utils/hundredths'
import { useCreateLease } from '../api/create-lease'
import {
  earliestChangeDay,
  toLeaseDraft,
  toLeaseTerms,
  toSlotDraft,
} from '../types/lease-draft'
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
  // opens the edit sheet for lease, where an end date belongs
  onEditLease?: () => void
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
  onEditLease,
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

  // the API only closes an ongoing lease, so one with an end date can only be renewed after it ends
  const renews = Boolean(lease?.lastDay)
  const sameTerms =
    lease !== null &&
    toHundredths(draft.rent) === lease.rentCents &&
    draft.dueDay === lease.dueDay
  // the same terms on an ongoing lease would only split it in two
  const unchanged = sameTerms && !renews

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (unchanged) return
    createLease.mutate(
      { tenantId, ...toLeaseTerms(draft) },
      { onSuccess: close },
    )
  }

  const hint = () => {
    if (slot) return slotHint(slot)
    if (!lease) return 'You can change the terms later.'
    if (unchanged && draft.lastDay)
      return (
        <>
          Same terms as now. To end this lease,{' '}
          {onEditLease ? (
            <button
              type="button"
              onClick={() => {
                close()
                onEditLease()
              }}
              className="text-brand font-semibold underline underline-offset-2"
            >
              edit it
            </button>
          ) : (
            'edit it'
          )}{' '}
          instead.
        </>
      )
    if (unchanged) return 'Change the rent or due day to start new terms.'
    if (!draft.firstDay)
      return renews
        ? 'Pick the day the renewal starts.'
        : 'Pick the day the changes apply.'
    if (renews && sameTerms)
      return `Continues on the same terms from ${formatDate(draft.firstDay)}.`
    return renews
      ? `New terms start ${formatDate(draft.firstDay)}.`
      : `Changes apply from ${formatDate(draft.firstDay)}.`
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
          onChange={(changes) => setDraft({ ...draft, ...changes })}
          earliestDay={
            lease ? earliestChangeDay(lease) : (slot?.firstDay ?? undefined)
          }
          latestDay={slot?.lastDay}
          startLabel={lease && !lease.lastDay ? 'Takes effect' : 'Start'}
          startNote={
            lease
              ? lease.lastDay
                ? `Current lease ends ${formatDate(lease.lastDay)}`
                : 'Earlier months keep the old terms'
              : undefined
          }
          untilNote={
            slot
              ? `Leave empty to end ${formatDate(slot.lastDay)}`
              : 'Leave empty if ongoing'
          }
        />
        <SubmitFooter
          label={renews ? 'Renew lease' : lease ? 'Save changes' : 'Add lease'}
          pendingLabel={renews ? 'Renewing…' : lease ? 'Saving…' : 'Adding…'}
          hint={hint()}
          error={
            createLease.isError
              ? "Couldn't save the lease. Check that it doesn't overlap another lease."
              : undefined
          }
          pending={createLease.isPending}
          disabled={unchanged}
        />
      </form>
    </BottomSheet>
  )
}

const title = (lease: Lease | null, slot: LeaseSlot | undefined) => {
  if (lease) return lease.lastDay ? 'Renew lease' : 'Change lease'
  if (!slot) return 'New lease'
  return slot.firstDay ? 'Fill gap' : 'Earlier lease'
}

const slotHint = ({ firstDay, lastDay, next }: LeaseSlot) =>
  firstDay
    ? `No lease covers ${formatDate(firstDay)} – ${formatDate(lastDay)}.`
    : `For a lease that ended before ${formatDate(next.firstDay)}.`
