import { useId, useState, type FormEvent } from 'react'
import type { TenantRules } from '../../../../worker/db/schema'
import BottomSheet from '../../../components/ui/bottom-sheet'
import NameField from '../../../components/ui/name-field'
import SubmitFooter from '../../../components/ui/submit-footer'
import { useCreateTenant } from '../api/create-tenant'
import { toHundredths } from '../../../utils/hundredths'
import { emptyContactDraft, toTenantContact } from '../types/contact-draft'
import { toRulesDraft, toTenantRules } from '../types/rules-draft'
import ContactSection from './contact-section'
import DepositSection from './deposit-section'
import NotesSection from './notes-section'
import RulesSection from './rules-section'

type CreateTenantSheetProps = {
  groupId: string
  defaultRules: TenantRules
  open: boolean
  onOpenChange: (open: boolean) => void
}

export default function CreateTenantSheet({
  groupId,
  defaultRules,
  open,
  onOpenChange,
}: CreateTenantSheetProps) {
  const ids = useId()
  const createTenant = useCreateTenant(groupId)
  const [name, setName] = useState('')
  const [rules, setRules] = useState(() => toRulesDraft(defaultRules))
  const [contact, setContact] = useState(emptyContactDraft)
  const [notes, setNotes] = useState('')
  const [deposit, setDeposit] = useState('')

  const reset = () => {
    setName('')
    setRules(toRulesDraft(defaultRules))
    setContact(emptyContactDraft)
    setNotes('')
    setDeposit('')
    createTenant.reset()
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    createTenant.mutate(
      {
        groupId,
        name: name.trim(),
        rules: toTenantRules(rules),
        contact: toTenantContact(contact),
        notes: notes.trim() || undefined,
        depositCents: deposit ? toHundredths(deposit) : undefined,
      },
      {
        onSuccess: () => {
          onOpenChange(false)
          reset()
        },
      },
    )
  }

  return (
    <BottomSheet
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) reset()
      }}
      title="New tenant"
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <NameField
          id={`${ids}-name`}
          maxLength={32}
          placeholder="e.g. Unit 4"
          value={name}
          onChange={setName}
        />

        <DepositSection
          id={`${ids}-deposit`}
          value={deposit}
          onChange={setDeposit}
        />

        <RulesSection
          id={`${ids}-rules`}
          title="Rules"
          hint="Prefilled from the group"
          value={rules}
          onChange={setRules}
        />

        <ContactSection
          id={`${ids}-contact`}
          value={contact}
          onChange={setContact}
        />

        <NotesSection id={`${ids}-notes`} value={notes} onChange={setNotes} />

        <SubmitFooter
          label="Create tenant"
          pendingLabel="Creating…"
          hint="Add a lease next to start tracking rent."
          error={
            createTenant.isError
              ? "Couldn't create the tenant. Try again."
              : undefined
          }
          pending={createTenant.isPending}
        />
      </form>
    </BottomSheet>
  )
}
