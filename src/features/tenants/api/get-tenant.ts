// STUB: see UI_STUBS.md
import { useQuery } from '@tanstack/react-query'
import client from '../../../lib/api'
import type { Tenant } from '../types/tenant'

// null when there is no such tenant for you
export const getTenant = async (id: string) => {
  const response = await client.api.tenants[':tenantId'].$get({
    param: { tenantId: id },
  })
  // someone who was removed gets 403
  if ([403, 404].includes(response.status)) return null
  if (!response.ok) {
    throw new Error(`Failed to fetch tenant: ${response.status}`)
  }
  return response.json()
}

// the API's tenant has only a unit's name, so the person's is with the contact
const toTenant = (
  tenant: Awaited<ReturnType<typeof getTenant>>,
): Tenant | null =>
  tenant && {
    id: tenant.id,
    groupId: tenant.groupId,
    unit: tenant.name,
    name: tenant.contact?.name ?? tenant.name,
    email: tenant.contact?.email ?? null,
    phone: tenant.contact?.phone ?? null,
    note: tenant.notes,
    depositCents: tenant.depositCents,
    rules: tenant.rules,
    today: tenant.today,
  }

export const useTenant = (id: string) => {
  return useQuery({
    queryKey: ['tenants', id],
    queryFn: () => getTenant(id),
    enabled: id !== '',
    select: toTenant,
  })
}
