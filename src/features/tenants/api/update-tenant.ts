import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { InferRequestType } from 'hono/client'
import client from '../../../lib/api'
import { ledgerKey } from '../../ledger/api/get-ledger'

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
    // fail right away when offline, instead of waiting for a connection
    networkMode: 'always',
    onSuccess: (tenant) => {
      // PATCH returns the bare row; keep today and the leases from the GET
      queryClient.setQueryData(['tenants', id], (old: object | undefined) =>
        old ? { ...old, ...tenant } : old,
      )
      return Promise.all([
        queryClient.invalidateQueries({
          queryKey: ['tenants', { groupId: tenant.groupId }],
        }),
        queryClient.invalidateQueries({ queryKey: ledgerKey(id) }),
      ])
    },
  })
}
