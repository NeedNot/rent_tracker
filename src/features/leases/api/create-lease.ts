import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { InferRequestType } from 'hono/client'
import client from '../../../lib/api'

type CreateLeaseInput = InferRequestType<typeof client.api.leases.$post>['json']

const createLease = async (input: CreateLeaseInput) => {
  const response = await client.api.leases.$post({ json: input })
  if (!response.ok) {
    throw new Error(`Failed to create lease: ${response.status}`)
  }
  return response.json()
}

export const useCreateLease = (tenantId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createLease,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['tenants', tenantId] }),
        queryClient.invalidateQueries({ queryKey: ['leases', { tenantId }] }),
      ]),
  })
}
