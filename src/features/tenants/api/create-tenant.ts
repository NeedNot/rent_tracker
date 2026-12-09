import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { InferRequestType } from 'hono/client'
import client from '../../../lib/api'

type CreateTenantInput = InferRequestType<
  typeof client.api.tenants.$post
>['json']

const createTenant = async (input: CreateTenantInput) => {
  const response = await client.api.tenants.$post({ json: input })
  if (!response.ok) {
    throw new Error(`Failed to create tenant: ${response.status}`)
  }
  return response.json()
}

export const useCreateTenant = (groupId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createTenant,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ['tenants', { groupId }] }),
  })
}
