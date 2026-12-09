import { useId, useState, type FormEvent } from 'react'
import BottomSheet from '../../../components/ui/bottom-sheet'
import SubmitFooter from '../../../components/ui/submit-footer'
import { useUpdateTenant } from '../api/update-tenant'
import NotesSection from './notes-section'

type EditNotesSheetProps = {
  tenantId: string
  notes: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function EditNotesSheet({
  tenantId,
  notes,
  open,
  onOpenChange,
}: EditNotesSheetProps) {
  const ids = useId()
  const updateTenant = useUpdateTenant(tenantId)
  const [draft, setDraft] = useState(notes ?? '')
  const [wasOpen, setWasOpen] = useState(open)

  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setDraft(notes ?? '')
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    updateTenant.mutate(
      { notes: draft.trim() || null },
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
      title="Edit notes"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <NotesSection id={`${ids}-notes`} value={draft} onChange={setDraft} />
        <SubmitFooter
          label="Save notes"
          pendingLabel="Saving…"
          hint="Clear the field to remove the notes."
          error={
            updateTenant.isError
              ? "Couldn't save the notes. Try again."
              : undefined
          }
          pending={updateTenant.isPending}
        />
      </form>
    </BottomSheet>
  )
}
