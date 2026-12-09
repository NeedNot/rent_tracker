import { useId, useState, type FormEvent } from 'react'
import BottomSheet from '../../../components/ui/bottom-sheet'
import SubmitFooter from '../../../components/ui/submit-footer'
import { fromHundredths, toHundredths } from '../../../utils/hundredths'
import { useUpdateTenant } from '../api/update-tenant'
import DepositSection from './deposit-section'
import NotesSection from './notes-section'

type EditDetailsSheetProps = {
  tenantId: string
  depositCents: number | null
  notes: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

const toDepositDraft = (depositCents: number | null) =>
  depositCents === null ? '' : fromHundredths(depositCents)

export default function EditDetailsSheet({
  tenantId,
  depositCents,
  notes,
  open,
  onOpenChange,
}: EditDetailsSheetProps) {
  const ids = useId()
  const updateTenant = useUpdateTenant(tenantId)
  const [deposit, setDeposit] = useState(() => toDepositDraft(depositCents))
  const [notesDraft, setNotesDraft] = useState(notes ?? '')
  const [wasOpen, setWasOpen] = useState(open)

  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setDeposit(toDepositDraft(depositCents))
      setNotesDraft(notes ?? '')
    }
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    updateTenant.mutate(
      {
        depositCents: deposit ? toHundredths(deposit) : null,
        notes: notesDraft.trim() || null,
      },
      { onSuccess: () => onOpenChange(false) },
    )
  }

  return (
    <BottomSheet
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) updateTenant.reset()
      }}
      title="Edit details"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <DepositSection
          id={`${ids}-deposit`}
          value={deposit}
          onChange={setDeposit}
        />
        <NotesSection
          id={`${ids}-notes`}
          value={notesDraft}
          onChange={setNotesDraft}
        />
        <SubmitFooter
          label="Save details"
          pendingLabel="Saving…"
          hint="Clear a field to remove it."
          error={
            updateTenant.isError
              ? "Couldn't save the details. Try again."
              : undefined
          }
          pending={updateTenant.isPending}
        />
      </form>
    </BottomSheet>
  )
}
