import type { FormEvent } from 'react'
import Button from '../../../components/ui/button'
import ChoiceList from '../../../components/ui/choice-list'
import Field from '../../../components/ui/field'
import LateFeeFields from '../../../components/ui/late-fee-fields'
import Picker from '../../../components/ui/picker'
import SectionHead from '../../../components/ui/section-head'
import { useFieldErrors } from '../../../hooks/use-field-errors'
import {
  MAX_NAME_LENGTH,
  paymentOrderOptions,
  type GroupDraft,
} from '../types/group-draft'
import { timeZoneOptions } from '../types/time-zone'

type NewGroupFormProps = {
  draft: GroupDraft
  onChange: (changes: Partial<GroupDraft>) => void
  onSubmit: () => void
  saving: boolean
}

export default function NewGroupForm({
  draft,
  onChange,
  onSubmit,
  saving,
}: NewGroupFormProps) {
  const { errors, control, check } = useFieldErrors({
    name: draft.name.trim() ? undefined : 'Enter a name',
  })

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!saving && check()) onSubmit()
  }

  return (
    <form onSubmit={submit} className="px-4">
      <div className="flex flex-col gap-5 pt-6">
        <Field
          label="Name"
          value={draft.name}
          onValueChange={(name) => onChange({ name })}
          error={errors.name}
          inputRef={control('name')}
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
          options={timeZoneOptions(draft.timeZone)}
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
      <div className="pt-6.5">
        <Button type="submit" loading={saving}>
          Create group
        </Button>
      </div>
    </form>
  )
}
