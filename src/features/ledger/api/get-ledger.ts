import { useQuery, type QueryClient } from '@tanstack/react-query'
import client from '../../../lib/api'

// under ['tenants', tenantId] so lease invalidations refresh it; tenant, payment and charge mutations invalidate it directly
export const ledgerKey = (tenantId: string) => ['tenants', tenantId, 'ledger']

export const getLedger = async (tenantId: string) => {
  const response = await client.api.ledger.$get({ query: { tenantId } })
  if (!response.ok) {
    throw new Error(`Failed to fetch ledger: ${response.status}`)
  }
  return response.json()
}

export const useLedger = (tenantId: string) => {
  return useQuery({
    queryKey: ledgerKey(tenantId),
    queryFn: () => getLedger(tenantId),
  })
}

// for a new, changed or deleted entry: the lists that show balances change too
export const invalidateLedger = (queryClient: QueryClient, tenantId: string) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ledgerKey(tenantId) }),
    queryClient.invalidateQueries({ queryKey: ['tenants', 'units'] }),
    queryClient.invalidateQueries({ queryKey: ['tenants', 'unpaid'] }),
    queryClient.invalidateQueries({ queryKey: ['groups', 'summaries'] }),
  ])
