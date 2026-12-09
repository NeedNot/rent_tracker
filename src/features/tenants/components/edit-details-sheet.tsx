import { useId, useState, type FormEvent } from 'react'
import type { TenantRules } from '../../../../worker/db/schema'
import BottomSheet from '../../../components/ui/bottom-sheet'
import NameField from '../../../components/ui/name-field'
import SubmitFooter from '../../../components/ui/submit-footer'
import { changedFields } from '../../../utils/changed-fields'
import { fromHundredths, toHundredths } from '../../../utils/hundredths'
import { useUpdateTenant } from '../api/update-tenant'
import { toRulesDraft, toTenantRules } from '../types/rules-draft'
import DepositSection from './deposit-section'
import NotesSection from './notes-section'
import RulesSection from './rules-section'

type EditDetailsSheetProps = {
  tenantId: string
  name: string
  depositCents: number | null
  rules: TenantRules
  notes: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

const toDepositDraft = (depositCents: number | null) =>
  depositCents === null ? '' : fromHundredths(depositCents)

export default function EditDetailsSheet({
  tenantId,
  name,
  depositCents,
  rules,
  notes,
  open,
  onOpenChange,
}: EditDetailsSheetProps) {
  const ids = useId()
  const updateTenant = useUpdateTenant(tenantId)
  const [nameDraft, setNameDraft] = useState(name)
  const [deposit, setDeposit] = useState(() => toDepositDraft(depositCents))
  const [rulesDraft, setRulesDraft] = useState(() => toRulesDraft(rules))
  const [notesDraft, setNotesDraft] = useState(notes ?? '')
  const [wasOpen, setWasOpen] = useState(open)

  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) {
      setNameDraft(name)
      setDeposit(toDepositDraft(depositCents))
      setRulesDraft(toRulesDraft(rules))
      setNotesDraft(notes ?? '')
    }
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const changes = changedFields(
      { name, depositCents, rules, notes },
      {
        name: nameDraft.trim(),
        depositCents: deposit ? toHundredths(deposit) : null,
        rules: toTenantRules(rulesDraft),
        notes: notesDraft.trim() || null,
      },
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
      title="Edit details"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <NameField
          id={`${ids}-name`}
          maxLength={32}
          placeholder="e.g. Unit 4"
          value={nameDraft}
          onChange={setNameDraft}
        />
        <DepositSection
          id={`${ids}-deposit`}
          value={deposit}
          onChange={setDeposit}
        />
        <RulesSection
          id={`${ids}-rules`}
          title="Rules"
          hint="Only affects this tenant"
          value={rulesDraft}
          onChange={setRulesDraft}
        />
        <NotesSection
          id={`${ids}-notes`}
          value={notesDraft}
          onChange={setNotesDraft}
        />
        <SubmitFooter
          label="Save details"
          pendingLabel="Saving…"
          hint="Clear deposit or notes to remove them."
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
