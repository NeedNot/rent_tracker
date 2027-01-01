import { useState, type FormEvent } from 'react'
import Button from '../../../components/ui/button'
import Sheet from '../../../components/ui/sheet'
import { useActionSheet } from '../../../hooks/use-action-sheet'
import { useFieldErrors } from '../../../hooks/use-field-errors'
import type { Tenant } from '../../tenants/types/tenant'
import { useCreateLease } from '../api/create-lease'
import {
  emptyLeaseDraft,
  firstCharge,
  leaseErrors,
  toNewLease,
} from '../types/new-lease'
import LeaseFields from './lease-fields'

type SetUpRentSheetProps = {
  tenant: Tenant
  // once it has slid away
  onClosed: () => void
}

// the first lease of a tenant who was added without one
export default function SetUpRentSheet({
  tenant,
  onClosed,
}: SetUpRentSheetProps) {
  const { id, name, unit, rules, today } = tenant
  const [draft, setDraft] = useState(() => emptyLeaseDraft(today))
  const { errors, control, check } = useFieldErrors(leaseErrors(draft))
  const createLease = useCreateLease(id)
  const { sheet, close } = useActionSheet(createLease.isPending, onClosed)
  const charge = firstCharge(draft, rules.gracePeriodDays)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!createLease.isPending && check())
      createLease.mutate(toNewLease(draft), { onSuccess: () => close() })
  }

  return (
    <Sheet title="Set up rent" description={`${name}, ${unit}`} {...sheet}>
      <form onSubmit={submit} noValidate className="flex flex-col gap-4.5">
        <LeaseFields
          {...draft}
          onChange={(changes) =>
            setDraft((current) => ({ ...current, ...changes }))
          }
          today={today}
          lastDayLabel="Ends, optional"
          rentError={errors.rent}
          lastDayError={errors.lastDay}
          rentRef={control('rent')}
          lastDayRef={control('lastDay')}
        />
        {charge && <p className="text-secondary">{charge}</p>}
        <Button type="submit" loading={createLease.isPending}>
          Start charging rent
        </Button>
      </form>
    </Sheet>
  )
}
