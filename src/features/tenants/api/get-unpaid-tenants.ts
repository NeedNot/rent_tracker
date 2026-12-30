// STUB: see UI_STUBS.md
import { useQuery, type QueryClient } from '@tanstack/react-query'
import client from '../../../lib/api'
import type { UnpaidTenant } from '../types/unpaid-tenant'
import { unitsQuery } from './get-units'

const getUnpaidTenants = async (
  queryClient: QueryClient,
): Promise<UnpaidTenant[]> => {
  const response = await client.api.groups.$get()
  if (!response.ok) {
    throw new Error(`Failed to fetch unpaid tenants: ${response.status}`)
  }
  const groups = await response.json()
  const unpaid = await Promise.all(
    groups.map(async (group) =>
      (await queryClient.fetchQuery(unitsQuery(group.id))).flatMap(
        ({ unit, tenant, unpaid }) =>
          unpaid
            ? {
                id: tenant.id,
                name: tenant.name,
                unit: `Unit ${unit}`,
                groupName: group.name,
                owedCents: tenant.balanceCents,
                ...unpaid,
              }
            : [],
      ),
    ),
  )
  return unpaid.flat().sort((a, b) => a.dueOn.localeCompare(b.dueOn))
}

export const useUnpaidTenants = () => {
  return useQuery({
    queryKey: ['tenants', 'unpaid'],
    queryFn: ({ client: queryClient }) => getUnpaidTenants(queryClient),
  })
}
