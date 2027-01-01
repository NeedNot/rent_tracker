// STUB: see UI_STUBS.md
import { queryOptions, useQuery } from '@tanstack/react-query'
import client from '../../../lib/api'
import { getStatement } from '../../ledger/api/get-rent-history'
import { compareUnits, type UnitStatement } from '../types/unit'

const getTenants = async (groupId: string) => {
  const response = await client.api.tenants.$get({ query: { groupId } })
  if (!response.ok) throw new Error(`Failed to fetch units: ${response.status}`)
  return response.json()
}

// adds up one tenant's statement
const getUnit = async ({
  id,
  name,
  contact,
}: Awaited<ReturnType<typeof getTenants>>[number]): Promise<UnitStatement> => {
  const { ledger, leases, history } = await getStatement(id)
  const { balanceCents, isLate, lateFeesOwedCents } = ledger.summary
  const { months, openCharges } = history
  const thisMonth = months.find((m) => m.month === ledger.today.slice(0, 7))
  const oldest = openCharges[0]
  const firstDay = leases.map((lease) => lease.firstDay).sort()[0]
  return {
    unit: name,
    tenant: {
      id,
      name: contact?.name ?? name,
      rentCents: leases.length > 0 ? (thisMonth?.rentCents ?? 0) : null,
      startsOn: firstDay && firstDay > ledger.today ? firstDay : null,
      paidCents: thisMonth ? thisMonth.paidCents - thisMonth.creditCents : 0,
      balanceCents,
      isLate,
    },
    lateFeeCents: lateFeesOwedCents,
    unpaid: oldest
      ? {
          dueOn: oldest.date,
          paidCents:
            months.find((m) => m.month === oldest.month)?.paidCents ?? 0,
        }
      : null,
  }
}

export const unitsQuery = (groupId: string) =>
  queryOptions({
    queryKey: ['tenants', 'units', { groupId }],
    queryFn: async () => {
      const units = await Promise.all((await getTenants(groupId)).map(getUnit))
      return units.sort((a, b) => compareUnits(a.unit, b.unit))
    },
  })

export const useUnits = (groupId: string) => useQuery(unitsQuery(groupId))
