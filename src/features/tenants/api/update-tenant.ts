import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { InferRequestType } from 'hono/client'
import client from '../../../lib/api'

export type UpdateTenantInput = InferRequestType<
  (typeof client.api.tenants)[':id']['$patch']
>['json']

const updateTenant = async (id: string, input: UpdateTenantInput) => {
  const response = await client.api.tenants[':id'].$patch({
    param: { id },
    json: input,
  })
  if (!response.ok) {
    throw new Error(`Failed to update tenant: ${response.status}`)
  }
  return response.json()
}

export const useUpdateTenant = (id: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateTenantInput) => updateTenant(id, input),
    onSuccess: (tenant) => {
      queryClient.setQueryData(
        ['tenants', id],
        (old: object | undefined) => old && { ...old, ...tenant },
      )
      return queryClient.invalidateQueries({
        queryKey: ['tenants', { groupId: tenant.groupId }],
      })
    },
  })
}
