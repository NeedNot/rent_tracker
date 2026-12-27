import { useId, useState, type FormEvent } from 'react'
import type { TenantContact } from '../../../../worker/db/schema'
import BottomSheet from '../../../components/ui/bottom-sheet'
import SubmitFooter from '../../../components/ui/submit-footer'
import { useTenantEditSheet } from '../hooks/use-tenant-edit-sheet'
import { toContactDraft } from '../types/contact-draft'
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
  const [draft, setDraft] = useState(() => toContactDraft(contact))
  const sheet = useTenantEditSheet({
    tenantId,
    open,
    onOpenChange,
    onOpen: () => setDraft(toContactDraft(contact)),
  })

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    // blank fields are sent too, since that is how the API clears them
    sheet.save({ contact: toContactDraft(contact) }, { contact: draft })
  }

  return (
    <BottomSheet
      open={open}
      onOpenChange={sheet.handleOpenChange}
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
            sheet.isError ? "Couldn't save the contact. Try again." : undefined
          }
          pending={sheet.isPending}
        />
      </form>
    </BottomSheet>
  )
}
