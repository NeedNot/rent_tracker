import { useQuery, type QueryClient } from '@tanstack/react-query'
import client from '../../../lib/api'
import { invalidateBalances } from '../../ledger/api/get-ledger'

export const getLeases = async (tenantId: string) => {
  const response = await client.api.leases.$get({ query: { tenantId } })
  if (!response.ok) {
    throw new Error(`Failed to fetch leases: ${response.status}`)
  }
  return response.json()
}

export const useLeases = (tenantId: string) => {
  return useQuery({
    queryKey: ['leases', { tenantId }],
    queryFn: () => getLeases(tenantId),
    enabled: tenantId !== '',
  })
}

export const invalidateLeases = (queryClient: QueryClient, tenantId: string) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ['tenants', tenantId] }),
    queryClient.invalidateQueries({ queryKey: ['leases', { tenantId }] }),
    invalidateBalances(queryClient),
  ])
