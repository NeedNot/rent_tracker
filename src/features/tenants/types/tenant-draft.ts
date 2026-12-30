import type { TenantRules } from '../../../../worker/db/schema'
import { firstName } from '../../../utils/first-name'
import { formatPhone } from '../../../utils/phone'
import {
  emptyLeaseDraft,
  leaseErrors,
  toNewLease,
  type NewLeaseDraft,
} from '../../leases/types/new-lease'

// the API's limit
export const MAX_UNIT_LENGTH = 32

export type TenantDraft = NewLeaseDraft &
  Omit<TenantRules, 'lateFeeAmount'> & {
    unit: string
    name: string
    // empty is no late fee
    lateFeeAmount: number | null
    depositCents: number | null
    email: string
    phone: string
  }

// late fee rules start with the group's
export const emptyTenantDraft = (
  rules: TenantRules,
  today: string,
): TenantDraft => ({
  ...emptyLeaseDraft(today),
  ...rules,
  unit: '',
  name: '',
  depositCents: null,
  email: '',
  phone: '',
})

const isPhone = (text: string) =>
  /^1?\d{10}$/.test(text.replace(/[\s().+-]/g, ''))

// an unfinished number stays as it was typed
export const tidyPhone = (text: string) =>
  isPhone(text) ? formatPhone(text) : text

// in the order of the fields
export const tenantErrors = (draft: TenantDraft) => ({
  unit: draft.unit.trim() ? undefined : 'Enter a unit',
  name: draft.name.trim() ? undefined : 'Enter a name',
  ...leaseErrors(draft),
  email:
    !draft.email.trim() || /^\S+@\S+\.\S+$/.test(draft.email.trim())
      ? undefined
      : 'Enter a full email address',
  phone:
    !draft.phone.trim() || isPhone(draft.phone)
      ? undefined
      : 'Enter a 10-digit phone number',
})

export type TenantErrors = ReturnType<typeof tenantErrors>

export const toNewTenant = (draft: TenantDraft) => ({
  unit: draft.unit.trim(),
  name: draft.name.trim(),
  contact: {
    email: draft.email.trim() || null,
    phone: draft.phone.trim() ? formatPhone(draft.phone) : null,
  },
  rules: {
    paymentOrder: draft.paymentOrder,
    gracePeriodDays: draft.gracePeriodDays,
    lateFeeAmount: draft.lateFeeAmount ?? 0,
    lateFeeUnit: draft.lateFeeUnit,
  },
  depositCents: draft.depositCents,
  lease: toNewLease(draft),
})

export type NewTenant = ReturnType<typeof toNewTenant>

// "Add Maya to 3A", as far as it is filled in
export const addTenantLabel = ({ unit, name }: TenantDraft) => {
  const who = firstName(name) || 'tenant'
  return unit.trim() ? `Add ${who} to ${unit.trim()}` : `Add ${who}`
}
