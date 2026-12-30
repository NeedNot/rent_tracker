import type { FormEvent } from 'react'
import Button from '../../../components/ui/button'
import CurrencyField from '../../../components/ui/currency-field'
import Field from '../../../components/ui/field'
import LateFeeFields from '../../../components/ui/late-fee-fields'
import Message from '../../../components/ui/message'
import SectionHead from '../../../components/ui/section-head'
import { useFieldErrors } from '../../../hooks/use-field-errors'
import LeaseFields from '../../leases/components/lease-fields'
import { whatHappensNext } from '../../leases/types/new-lease'
import {
  addTenantLabel,
  MAX_UNIT_LENGTH,
  tenantErrors,
  tidyPhone,
  type TenantDraft,
} from '../types/tenant-draft'

type NewTenantFormProps = {
  draft: TenantDraft
  onChange: (changes: Partial<TenantDraft>) => void
  onSubmit: () => void
  // the group's date
  today: string
  saving: boolean
}

export default function NewTenantForm({
  draft,
  onChange,
  onSubmit,
  today,
  saving,
}: NewTenantFormProps) {
  const { errors, control, check } = useFieldErrors(tenantErrors(draft))
  const next = whatHappensNext(draft, draft.gracePeriodDays, today)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!saving && check()) onSubmit()
  }

  return (
    <form onSubmit={submit} noValidate className="px-4">
      <div className="grid grid-cols-[--spacing(24)_minmax(0,1fr)] gap-x-4 pt-5">
        <Field
          label="Unit"
          value={draft.unit}
          onValueChange={(unit) => onChange({ unit })}
          error={errors.unit}
          inputRef={control('unit')}
          maxLength={MAX_UNIT_LENGTH}
          autoComplete="off"
          autoCapitalize="words"
        />
        <Field
          label="Name"
          value={draft.name}
          onValueChange={(name) => onChange({ name })}
          error={errors.name}
          inputRef={control('name')}
          autoComplete="off"
          autoCapitalize="words"
        />
      </div>
      <div className="flex flex-col gap-2 pt-7.5">
        <SectionHead>Rent</SectionHead>
        <div className="flex flex-col gap-5">
          <LeaseFields
            rentCents={draft.rentCents}
            dueDay={draft.dueDay}
            firstMonth={draft.firstMonth}
            lastDay={draft.lastDay}
            onChange={onChange}
            today={today}
            rentError={errors.rent}
            lastDayError={errors.lastDay}
            rentRef={control('rent')}
            lastDayRef={control('lastDay')}
          />
          <LateFeeFields
            lateFeeUnit={draft.lateFeeUnit}
            lateFeeAmount={draft.lateFeeAmount}
            gracePeriodDays={draft.gracePeriodDays}
            onChange={onChange}
            // an example until there is a rent
            rentCents={draft.rentCents || 100_000}
          />
          <CurrencyField
            label="Deposit held, optional"
            placeholder="$0"
            valueCents={draft.depositCents}
            onValueChange={(depositCents) => onChange({ depositCents })}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2 pt-7.5">
        <SectionHead>Contact, optional</SectionHead>
        <div className="flex flex-col gap-5">
          <Field
            label="Email"
            type="email"
            placeholder="name@example.com"
            value={draft.email}
            onValueChange={(email) => onChange({ email })}
            error={errors.email}
            inputRef={control('email')}
            autoComplete="off"
          />
          <Field
            label="Phone"
            type="tel"
            placeholder="(312) 555-0100"
            value={draft.phone}
            onValueChange={(phone) => onChange({ phone })}
            onBlur={() => onChange({ phone: tidyPhone(draft.phone) })}
            error={errors.phone}
            inputRef={control('phone')}
            autoComplete="off"
          />
        </div>
      </div>
      <div className="flex flex-col gap-3.5 pt-6.5">
        {next && (
          <Message tone="info" title="What happens next">
            {next}
          </Message>
        )}
        <Button type="submit" loading={saving}>
          {addTenantLabel(draft)}
        </Button>
      </div>
    </form>
  )
}
