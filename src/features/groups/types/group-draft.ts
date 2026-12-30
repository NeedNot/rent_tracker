import type { TenantRules } from '../../../../worker/db/schema'
import { localTimeZone } from './time-zone'

// the API's limit
export const MAX_NAME_LENGTH = 46

export type GroupDraft = {
  name: string
  address: string
  timeZone: string
  // empty is no late fee
  lateFeeAmount: number | null
  lateFeeUnit: TenantRules['lateFeeUnit']
  gracePeriodDays: number
  paymentOrder: TenantRules['paymentOrder']
}

export const emptyGroupDraft = (): GroupDraft => ({
  name: '',
  address: '',
  timeZone: localTimeZone(),
  // 5% of the rent
  lateFeeAmount: 500,
  lateFeeUnit: 'basisPoints',
  gracePeriodDays: 5,
  paymentOrder: 'rentFirst',
})

export const isUntouched = (draft: GroupDraft) => {
  const empty = emptyGroupDraft()
  return (Object.keys(empty) as (keyof GroupDraft)[]).every(
    (key) => draft[key] === empty[key],
  )
}

export const toNewGroup = (draft: GroupDraft) => ({
  name: draft.name.trim(),
  address: draft.address.trim() || null,
  settings: { timeZone: draft.timeZone },
  defaultRules: {
    paymentOrder: draft.paymentOrder,
    gracePeriodDays: draft.gracePeriodDays,
    lateFeeAmount: draft.lateFeeAmount ?? 0,
    lateFeeUnit: draft.lateFeeUnit,
  },
})

export const paymentOrderOptions: {
  value: TenantRules['paymentOrder']
  label: string
  note: string
}[] = [
  {
    value: 'rentFirst',
    label: 'Pay off rent first',
    note: 'Then late fees, then other charges',
  },
  {
    value: 'oldestFirst',
    label: 'Pay off the oldest first',
    note: 'Whatever was charged earliest',
  },
]
