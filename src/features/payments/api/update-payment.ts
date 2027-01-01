import type { InferRequestType } from 'hono/client'
import client from '../../../lib/api'
import { useLedgerSave } from '../../ledger/api/use-ledger-save'
import type { CancelReason } from '../types/cancel-reason'
import type { NewPayment } from '../types/payment-draft'
import { rememberCancel, rememberEdit } from './payment-log'
import { withSavedMethod } from './saved-method'

type UpdatePaymentInput = InferRequestType<
  (typeof client.api.payments)[':id']['$patch']
>['json']

const updatePayment = async (id: string, input: UpdatePaymentInput) => {
  const response = await client.api.payments[':id'].$patch({
    param: { id },
    json: input,
  })
  if (!response.ok) {
    throw new Error(`Failed to update payment: ${response.status}`)
  }
}

export const editPayment = async (id: string, payment: NewPayment) => {
  await updatePayment(id, withSavedMethod(payment))
  rememberEdit(id)
}

export const cancelPayment = async (id: string, reason: CancelReason) => {
  await updatePayment(id, {
    status: reason === 'bounced' ? 'bounced' : 'cancelled',
  })
  rememberCancel(id, reason)
}

export const restorePayment = (id: string) =>
  updatePayment(id, { status: 'active' })

const reassurance = 'Nothing changed on the statement.'

export const useEditPayment = (tenantId: string, id: string) =>
  useLedgerSave(tenantId, {
    mutationFn: (payment: NewPayment) => editPayment(id, payment),
    failure: { title: 'Your changes weren’t saved', reassurance },
  })

export const useCancelPayment = (tenantId: string, id: string) =>
  useLedgerSave(tenantId, {
    mutationFn: (reason: CancelReason) => cancelPayment(id, reason),
    failure: { title: 'This payment wasn’t cancelled', reassurance },
  })

export const useRestorePayment = (tenantId: string, id: string) =>
  useLedgerSave(tenantId, {
    mutationFn: () => restorePayment(id),
    failure: { title: 'This payment wasn’t restored', reassurance },
  })
