// STUB: see UI_STUBS.md
import { useQuery } from '@tanstack/react-query'
import type { PastTenant } from '../types/past-tenant'

const pastTenants: PastTenant[] = [
  {
    id: 'ten_owen',
    name: 'Owen Fields',
    unit: '3A',
    leftOn: '2026-11-30',
    owedCents: 25000,
  },
  {
    id: 'ten_nia',
    name: 'Nia Grant',
    unit: '2B',
    leftOn: '2025-03-31',
    owedCents: 0,
  },
]

const getPastTenants = async () => pastTenants

export const usePastTenants = (groupId: string) => {
  return useQuery({
    queryKey: ['tenants', 'past', { groupId }],
    queryFn: getPastTenants,
  })
}
