import client from '../../../lib/api'
import { useLedgerSave } from '../../ledger/api/use-ledger-save'

export const deleteCharge = async (id: string) => {
  const response = await client.api.charges[':id'].$delete({ param: { id } })
  if (!response.ok) {
    throw new Error(`Failed to delete charge: ${response.status}`)
  }
}

export const useDeleteLateFee = (tenantId: string) =>
  useLedgerSave(tenantId, {
    mutationFn: deleteCharge,
    failure: { title: 'The late fee wasn’t removed' },
    canRetry: true,
  })
