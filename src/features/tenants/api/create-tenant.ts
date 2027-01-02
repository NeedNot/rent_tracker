// STUB: see UI_STUBS.md
import { useQueryClient } from '@tanstack/react-query'
import { useSave } from '../../../hooks/use-save'
import client from '../../../lib/api'
import type { NewTenant } from '../types/tenant-draft'

// Two requests for now. The API's tenant has only a unit's name, so the person's goes with the contact.
const createTenant = async (
  groupId: string,
  { unit, name, contact, rules, depositCents, lease }: NewTenant,
) => {
  const response = await client.api.tenants.$post({
    json: {
      groupId,
      name: unit,
      contact: {
        name,
        email: contact.email ?? undefined,
        phone: contact.phone ?? undefined,
      },
      rules,
      depositCents,
    },
  })
  if (!response.ok) {
    throw new Error(`Failed to create tenant: ${response.status}`)
  }
  const tenant = await response.json()

  const leaseResponse = await client.api.leases
    .$post({ json: { tenantId: tenant.id, ...lease } })
    .catch(() => undefined)
  if (!leaseResponse?.ok) {
    // or trying again would add the tenant twice
    await client.api.tenants[':tenantId'].$delete({
      param: { tenantId: tenant.id },
    })
    throw new Error(`Failed to create lease: ${leaseResponse?.status}`)
  }
  return tenant
}

export const useCreateTenant = (groupId: string) => {
  const queryClient = useQueryClient()
  return useSave({
    mutationFn: (tenant: NewTenant) => createTenant(groupId, tenant),
    failure: {
      title: 'This tenant wasn’t added',
      reassurance: 'What you filled in is still here.',
    },
    // not returned: the new tenant's page doesn't wait for the lists
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenants'] })
      queryClient.invalidateQueries({ queryKey: ['groups', 'summaries'] })
    },
  })
}
