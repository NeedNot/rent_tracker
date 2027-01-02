import { useQueryClient } from '@tanstack/react-query'
import type { InferRequestType } from 'hono/client'
import { useSave, type SaveFailure } from '../../../hooks/use-save'
import client from '../../../lib/api'
import { ledgerKey } from '../../ledger/api/get-ledger'

export type UpdateTenantInput = InferRequestType<
  (typeof client.api.tenants)[':tenantId']['$patch']
>['json']

const updateTenant = async (id: string, input: UpdateTenantInput) => {
  const response = await client.api.tenants[':tenantId'].$patch({
    param: { tenantId: id },
    json: input,
  })
  if (!response.ok) {
    throw new Error(`Failed to update tenant: ${response.status}`)
  }
  return response.json()
}

export const useUpdateTenant = (id: string, onFailure: SaveFailure) => {
  const queryClient = useQueryClient()
  return useSave({
    ...onFailure,
    mutationFn: (input: UpdateTenantInput) => updateTenant(id, input),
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
