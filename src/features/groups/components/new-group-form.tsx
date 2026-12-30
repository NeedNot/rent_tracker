import { useRef, useState, type FormEvent } from 'react'
import Button from '../../../components/ui/button'
import ChoiceList from '../../../components/ui/choice-list'
import Field from '../../../components/ui/field'
import LateFeeFields from '../../../components/ui/late-fee-fields'
import Message from '../../../components/ui/message'
import Picker from '../../../components/ui/picker'
import SectionHead from '../../../components/ui/section-head'
import {
  MAX_NAME_LENGTH,
  paymentOrderOptions,
  type GroupDraft,
} from '../types/group-draft'
import { localTimeZone, timeZoneOptions } from '../types/time-zone'

type NewGroupFormProps = {
  draft: GroupDraft
  onChange: (changes: Partial<GroupDraft>) => void
  onSubmit: () => void
  saving: boolean
  // why the last try failed
  error?: string
}

export default function NewGroupForm({
  draft,
  onChange,
  onSubmit,
  saving,
  error,
}: NewGroupFormProps) {
  const [submitted, setSubmitted] = useState(false)
  const nameInput = useRef<HTMLInputElement>(null)
  const nameMissing = draft.name.trim() === ''

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (saving) return
    setSubmitted(true)
    if (nameMissing) nameInput.current?.focus()
    else onSubmit()
  }

  return (
    <form onSubmit={submit} className="px-4">
      <div className="flex flex-col gap-5 pt-6">
        <Field
          label="Name"
          value={draft.name}
          onValueChange={(name) => onChange({ name })}
          error={submitted && nameMissing ? 'Enter a name' : undefined}
          inputRef={nameInput}
          maxLength={MAX_NAME_LENGTH}
          autoComplete="off"
          autoCapitalize="words"
        />
        <Field
          label="Address, optional"
          value={draft.address}
          onValueChange={(address) => onChange({ address })}
          autoComplete="off"
          autoCapitalize="words"
        />
        <Picker
          label="Time zone"
          hint="Decides when rent turns late"
          options={timeZoneOptions(localTimeZone())}
          value={draft.timeZone}
          onValueChange={(timeZone) => onChange({ timeZone })}
        />
      </div>
      <div className="flex flex-col gap-1 pt-7.5">
        <SectionHead>Late rent</SectionHead>
        <p className="text-secondary">New tenants start with these rules.</p>
      </div>
      <div className="flex flex-col gap-5 pt-4">
        <LateFeeFields
          lateFeeUnit={draft.lateFeeUnit}
          lateFeeAmount={draft.lateFeeAmount}
          gracePeriodDays={draft.gracePeriodDays}
          onChange={onChange}
          // a group has no rent of its own
          rentCents={100_000}
          showCaption={false}
        />
        <ChoiceList
          label="What payments cover first"
          options={paymentOrderOptions}
          value={draft.paymentOrder}
          onValueChange={(paymentOrder) => onChange({ paymentOrder })}
        />
      </div>
      <div className="flex flex-col gap-4.5 pt-6.5">
        {error && (
          <Message tone="alert" title="This group wasn’t created">
            {error}
          </Message>
        )}
        <Button type="submit" loading={saving}>
          {error ? 'Try again' : 'Create group'}
        </Button>
      </div>
    </form>
  )
}
