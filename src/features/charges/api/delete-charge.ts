import { useMutation, useQueryClient } from '@tanstack/react-query'
import client from '../../../lib/api'
import { invalidateLedger } from '../../ledger/api/get-ledger'

const deleteCharge = async (id: string) => {
  const response = await client.api.charges[':id'].$delete({ param: { id } })
  if (!response.ok) {
    throw new Error(`Failed to delete charge: ${response.status}`)
  }
}

export const useDeleteCharge = (tenantId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteCharge,
    networkMode: 'always',
    onSuccess: () => invalidateLedger(queryClient, tenantId),
  })
}
