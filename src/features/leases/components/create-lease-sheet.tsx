import { useId, useState, type FormEvent } from 'react'
import type { Lease } from '../../../../worker/api/schemas/leases'
import BottomSheet from '../../../components/ui/bottom-sheet'
import SubmitFooter from '../../../components/ui/submit-footer'
import { formatDate } from '../../../utils/date'
import { useCreateLease } from '../api/create-lease'
import { toLeaseDraft, toLeaseTerms } from '../types/lease-draft'
import DatesSection from './dates-section'
import RentSection from './rent-section'

type CreateLeaseSheetProps = {
  tenantId: string
  tenantName: string
  contactName?: string
  // with a current lease the sheet changes it by starting a new lease from the chosen day
  currentLease: Lease | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function CreateLeaseSheet({
  tenantId,
  tenantName,
  contactName,
  currentLease,
  open,
  onOpenChange,
}: CreateLeaseSheetProps) {
  const ids = useId()
  const createLease = useCreateLease(tenantId)
  const [draft, setDraft] = useState(() => toLeaseDraft(currentLease))
  const [wasOpen, setWasOpen] = useState(open)

  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setDraft(toLeaseDraft(currentLease))
  }

  const close = () => {
    onOpenChange(false)
    createLease.reset()
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const terms = toLeaseTerms(draft)
    const unchanged =
      currentLease &&
      terms.rentCents === currentLease.rentCents &&
      terms.dueDay === currentLease.dueDay &&
      terms.lastDay === currentLease.lastDay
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
      title={currentLease ? 'Change lease' : 'New lease'}
      subtitle={[tenantName, contactName].filter(Boolean).join(' · ')}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <RentSection
          id={`${ids}-rent`}
          value={draft}
          onChange={setDraft}
          current={currentLease}
        />
        <DatesSection
          id={`${ids}-dates`}
          value={draft}
          onChange={setDraft}
          current={currentLease}
        />
        <SubmitFooter
          label={currentLease ? 'Save changes' : 'Add lease'}
          pendingLabel={currentLease ? 'Saving…' : 'Adding…'}
          hint={
            currentLease && draft.firstDay
              ? `Changes apply from ${formatDate(draft.firstDay)}.`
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
