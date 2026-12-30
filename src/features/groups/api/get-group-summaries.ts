// STUB: see UI_STUBS.md
import { useQuery, type QueryClient } from '@tanstack/react-query'
import client from '../../../lib/api'
import { unitsQuery } from '../../tenants/api/get-units'
import { sumUnits } from '../../tenants/types/unit'
import type { GroupSummary } from '../types/group-summary'

const getGroupSummaries = async (
  queryClient: QueryClient,
): Promise<GroupSummary[]> => {
  const response = await client.api.groups.$get()
  if (!response.ok) {
    throw new Error(`Failed to fetch group summaries: ${response.status}`)
  }
  const groups = await response.json()
  return Promise.all(
    groups.map(async ({ id }) => {
      const units = await queryClient.fetchQuery(unitsQuery(id))
      const { paidCents, owedCents } = sumUnits(units)
      return {
        groupId: id,
        unitCount: units.length,
        rentCents: units.reduce((n, u) => n + (u.tenant.rentCents ?? 0), 0),
        collectedCents: paidCents,
        owedCents,
        lateFeeCents: units.reduce((n, u) => n + u.lateFeeCents, 0),
      }
    }),
  )
}

export const useGroupSummaries = () => {
  return useQuery({
    queryKey: ['groups', 'summaries'],
    queryFn: ({ client: queryClient }) => getGroupSummaries(queryClient),
  })
}
