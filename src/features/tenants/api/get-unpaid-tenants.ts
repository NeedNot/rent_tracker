// STUB: see UI_STUBS.md
import { useQuery } from '@tanstack/react-query'
import type { UnpaidTenant } from '../types/unpaid-tenant'

const unpaidTenants: UnpaidTenant[] = [
  {
    id: 'ten_leo',
    name: 'Leo Marsh',
    unit: 'Unit B',
    groupName: '1st Street Duplex',
    paidCents: 0,
    owedCents: 185000,
    dueOn: '2026-12-01',
  },
  {
    id: 'ten_priya',
    name: 'Priya Nair',
    unit: 'Unit 1A',
    groupName: 'Maple Court',
    paidCents: 0,
    owedCents: 160000,
    dueOn: '2026-12-01',
  },
  {
    id: 'ten_dana',
    name: 'Dana Whitfield',
    unit: 'Unit 3B',
    groupName: 'Maple Court',
    paidCents: 95000,
    owedCents: 65000,
    dueOn: '2026-12-01',
  },
  {
    id: 'ten_omar',
    name: 'Omar Haddad',
    unit: 'Unit 2C',
    groupName: 'Maple Court',
    paidCents: 100000,
    owedCents: 50000,
    dueOn: '2026-12-01',
  },
  {
    id: 'ten_ruth',
    name: 'Ruth Okafor',
    unit: 'Unit 4',
    groupName: 'Alder House',
    paidCents: 80000,
    owedCents: 50000,
    dueOn: '2026-12-05',
  },
]

const getUnpaidTenants = async () => unpaidTenants

export const useUnpaidTenants = () => {
  return useQuery({
    queryKey: ['tenants', 'unpaid'],
    queryFn: getUnpaidTenants,
  })
}
