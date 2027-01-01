import { useQueryClient } from '@tanstack/react-query'
import type { InferRequestType } from 'hono/client'
import { useSave } from '../../../hooks/use-save'
import client from '../../../lib/api'
import { invalidateLeases } from './get-leases'

type CreateLeaseInput = InferRequestType<typeof client.api.leases.$post>['json']

export const createLease = async (input: CreateLeaseInput) => {
  const response = await client.api.leases.$post({ json: input })
  if (!response.ok) {
    throw new Error(`Failed to create lease: ${response.status}`)
  }
  return response.json()
}

export const useCreateLease = (tenantId: string) => {
  const queryClient = useQueryClient()
  return useSave({
    mutationFn: (lease: Omit<CreateLeaseInput, 'tenantId'>) =>
      createLease({ tenantId, ...lease }),
    failure: {
      title: 'The rent wasn’t set up',
      reassurance: 'What you filled in is still here.',
    },
    onSuccess: () => invalidateLeases(queryClient, tenantId),
  })
}
