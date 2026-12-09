import { useId, useState, type FormEvent } from 'react'
import type { TenantContact } from '../../../../worker/db/schema'
import BottomSheet from '../../../components/ui/bottom-sheet'
import SubmitFooter from '../../../components/ui/submit-footer'
import { changedFields } from '../../../utils/changed-fields'
import { useUpdateTenant } from '../api/update-tenant'
import { toContactDraft, toTenantContact } from '../types/contact-draft'
import ContactSection from './contact-section'

type EditContactSheetProps = {
  tenantId: string
  contact: TenantContact | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function EditContactSheet({
  tenantId,
  contact,
  open,
  onOpenChange,
}: EditContactSheetProps) {
  const ids = useId()
  const updateTenant = useUpdateTenant(tenantId)
  const [draft, setDraft] = useState(() => toContactDraft(contact))
  const [wasOpen, setWasOpen] = useState(open)

  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setDraft(toContactDraft(contact))
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const changes = changedFields(
      { contact },
      { contact: toTenantContact(draft) ?? null },
    )
    if (Object.keys(changes).length === 0) {
      onOpenChange(false)
      updateTenant.reset()
      return
    }
    updateTenant.mutate(changes, { onSuccess: () => onOpenChange(false) })
  }

  return (
    <BottomSheet
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) updateTenant.reset()
      }}
      title="Edit contact"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <ContactSection
          id={`${ids}-contact`}
          value={draft}
          onChange={setDraft}
        />
        <SubmitFooter
          label="Save contact"
          pendingLabel="Saving…"
          hint="Clear every field to remove the contact."
          error={
            updateTenant.isError
              ? "Couldn't save the contact. Try again."
              : undefined
          }
          pending={updateTenant.isPending}
        />
      </form>
    </BottomSheet>
  )
}
