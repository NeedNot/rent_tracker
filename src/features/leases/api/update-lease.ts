import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { InferRequestType } from 'hono/client'
import client from '../../../lib/api'

type UpdateLeaseInput = InferRequestType<
  (typeof client.api.leases)[':id']['$patch']
>['json']

const updateLease = async (id: string, input: UpdateLeaseInput) => {
  const response = await client.api.leases[':id'].$patch({
    param: { id },
    json: input,
  })
  if (!response.ok) {
    throw new Error(`Failed to update lease: ${response.status}`)
  }
  return response.json()
}

export const useUpdateLease = (tenantId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...input }: UpdateLeaseInput & { id: string }) =>
      updateLease(id, input),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tenants', tenantId] }),
        queryClient.invalidateQueries({ queryKey: ['leases', { tenantId }] }),
      ]),
  })
}
