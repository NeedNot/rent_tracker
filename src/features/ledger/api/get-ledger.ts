import { useQuery, type QueryClient } from '@tanstack/react-query'
import client from '../../../lib/api'
import { withShownMethod } from '../../payments/api/saved-method'

// under ['tenants', tenantId] so lease invalidations refresh it; tenant, payment and charge mutations invalidate it directly
export const ledgerKey = (tenantId: string) => ['tenants', tenantId, 'ledger']

export const getLedger = async (tenantId: string) => {
  const response = await client.api.ledger.$get({ query: { tenantId } })
  if (!response.ok) {
    throw new Error(`Failed to fetch ledger: ${response.status}`)
  }
  const ledger = await response.json()
  // STUB: see UI_STUBS.md
  // the API already counts a charge that is dated in the future
  const rows = ledger.rows.filter(({ date }) => date <= ledger.today)
  return {
    ...ledger,
    summary: {
      ...ledger.summary,
      balanceCents: rows.at(-1)?.balanceAfterCents ?? 0,
    },
    rows: rows
      // a charge that doesn't apply is as good as deleted; only payments stay, crossed out
      .filter(({ type, status }) => type === 'payment' || status === 'active')
      .map(withShownMethod),
  }
}

export const useLedger = (tenantId: string) => {
  return useQuery({
    queryKey: ledgerKey(tenantId),
    queryFn: () => getLedger(tenantId),
    enabled: tenantId !== '',
  })
}

// the lists that show balances
export const invalidateBalances = (queryClient: QueryClient) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ['tenants', 'units'] }),
    queryClient.invalidateQueries({ queryKey: ['tenants', 'unpaid'] }),
    queryClient.invalidateQueries({ queryKey: ['groups', 'summaries'] }),
  ])

// for a new, changed or deleted entry
export const invalidateLedger = (queryClient: QueryClient, tenantId: string) =>
  Promise.all([
    queryClient.invalidateQueries({ queryKey: ledgerKey(tenantId) }),
    invalidateBalances(queryClient),
  ])
