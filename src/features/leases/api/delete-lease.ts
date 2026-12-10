import { useMutation, useQueryClient } from '@tanstack/react-query'
import client from '../../../lib/api'
import { invalidateLeases } from './get-leases'

const deleteLease = async (id: string) => {
  const response = await client.api.leases[':id'].$delete({ param: { id } })
  if (!response.ok) {
    throw new Error(`Failed to delete lease: ${response.status}`)
  }
}

export const useDeleteLease = (tenantId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: deleteLease,
    onSuccess: () => invalidateLeases(queryClient, tenantId),
  })
}
