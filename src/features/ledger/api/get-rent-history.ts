// STUB: see UI_STUBS.md
import { useQuery } from '@tanstack/react-query'
import { getLeases } from '../../leases/api/get-leases'
import { getTenant } from '../../tenants/api/get-tenant'
import { rentHistory } from '../types/rent-history'
import { getLedger, ledgerKey } from './get-ledger'

export const getStatement = async (tenantId: string) => {
  const [tenant, leases, ledger] = await Promise.all([
    getTenant(tenantId),
    getLeases(tenantId),
    getLedger(tenantId),
  ])
  if (!tenant) throw new Error('Failed to fetch rent history: no such tenant')
  const { rows, today } = ledger
  const history = rentHistory({ rows, leases, rules: tenant.rules, today })
  return { ledger, leases, history }
}

export const useRentHistory = (tenantId: string) => {
  return useQuery({
    queryKey: [...ledgerKey(tenantId), 'rent-history'],
    queryFn: async () => (await getStatement(tenantId)).history,
    enabled: tenantId !== '',
  })
}
