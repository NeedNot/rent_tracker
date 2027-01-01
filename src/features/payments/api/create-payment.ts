import client from '../../../lib/api'
import { useLedgerSave } from '../../ledger/api/use-ledger-save'
import type { NewPayment } from '../types/payment-draft'
import { withSavedMethod } from './saved-method'

const createPayment = async (tenantId: string, payment: NewPayment) => {
  const response = await client.api.payments.$post({
    json: { tenantId, ...withSavedMethod(payment) },
  })
  if (!response.ok) {
    throw new Error(`Failed to record payment: ${response.status}`)
  }
  return response.json()
}

export const useCreatePayment = (tenantId: string) =>
  useLedgerSave(tenantId, {
    mutationFn: (payment: NewPayment) => createPayment(tenantId, payment),
    failure: {
      title: 'This payment wasn’t saved',
      reassurance: 'Nothing changed on the statement.',
    },
  })
