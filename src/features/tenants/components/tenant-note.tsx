import { useState } from 'react'
import NoteField from '../../../components/ui/note-field'
import SectionHead from '../../../components/ui/section-head'
import { useUpdateTenant } from '../api/update-tenant'

// the API's limit
const MAX_LENGTH = 1000

type TenantNoteProps = {
  tenantId: string
  note: string | null
}

// saves when you leave the field
export default function TenantNote({ tenantId, note }: TenantNoteProps) {
  const [draft, setDraft] = useState(note ?? '')
  const updateTenant = useUpdateTenant(tenantId, {
    failure: {
      title: 'This note wasn’t saved',
      reassurance: 'What you wrote is still here.',
    },
    canRetry: true,
  })
  const save = () => {
    const notes = draft.trim()
    if (notes !== (note ?? '')) updateTenant.mutate({ notes: notes || null })
  }

  return (
    <section className="flex flex-col gap-2">
      <SectionHead>Note</SectionHead>
      <NoteField
        label="Note"
        value={draft}
        onValueChange={setDraft}
        onBlur={save}
        maxLength={MAX_LENGTH}
      />
    </section>
  )
}
