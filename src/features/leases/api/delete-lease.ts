import { useMutation, useQueryClient } from '@tanstack/react-query'
import client from '../../../lib/api'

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
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tenants', tenantId] }),
        queryClient.invalidateQueries({ queryKey: ['leases', { tenantId }] }),
      ]),
  })
}
