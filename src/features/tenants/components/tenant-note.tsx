import { useState } from 'react'
import Button from '../../../components/ui/button'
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
  const updateTenant = useUpdateTenant(tenantId)
  const changed = draft.trim() !== (note ?? '')
  const save = () => {
    if (changed) updateTenant.mutate({ notes: draft.trim() || null })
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
        error={
          updateTenant.isError && changed
            ? 'This note wasn’t saved.'
            : undefined
        }
      />
      {updateTenant.isError && changed && (
        <Button variant="text" onClick={save}>
          Try again
        </Button>
      )}
    </section>
  )
}
