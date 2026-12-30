// STUB: see UI_STUBS.md
import { useQuery } from '@tanstack/react-query'
import client from '../../../lib/api'
import type { Unit } from '../types/unit'

const rented = (
  unit: string,
  name: string,
  paidCents: number,
  balanceCents = 0,
): Unit => ({
  unit,
  tenant: {
    id: `ten_${name.split(' ')[0]!.toLowerCase()}`,
    name,
    rentCents: paidCents + Math.max(balanceCents, 0),
    paidCents,
    balanceCents,
    isLate: balanceCents > 0,
  },
})

// in the same order as the samples in get-group-summaries.ts, and adding up to them
const samples: Unit[][] = [
  [
    rented('4A', 'Jun Park', 160000),
    rented('4B', 'Elena Sorokina', 160000),
    rented('3B', 'Dana Whitfield', 95000, 65000),
    rented('2A', 'Priya Nair', 150000),
    rented('2B', 'Tom Okafor', 90000, 60000),
    rented('1A', 'Rosa Delgado', 145000),
    rented('1B', 'Marcus Webb', 0, 150000),
  ],
  [
    rented('6', 'Ingrid Solberg', 190000),
    rented('5', 'Mateo Cruz', 190000, -95000),
    rented('4', 'Hannah Weiss', 190000),
    rented('3', 'Kofi Mensah', 190000),
    rented('2', 'Yuki Tanaka', 190000),
    rented('1', 'Grace Lindqvist', 190000),
  ],
  [rented('A', 'Amira Saleh', 185000), rented('B', 'Leo Marsh', 0, 185000)],
  [
    rented('4', 'Ruth Okafor', 80000, 50000),
    rented('3', 'Ben Castellano', 130000),
    rented('2', 'Sofia Reyes', 130000),
    rented('1', 'Walter Quinn', 130000),
  ],
  [
    rented('G4', 'Isaac Romero', 18000),
    rented('G3', 'Carla Jensen', 18000),
    rented('G1', 'Peter Novak', 18000),
  ],
]

const getUnits = async (groupId: string): Promise<Unit[]> => {
  const response = await client.api.groups.$get()
  if (!response.ok) throw new Error(`Failed to fetch units: ${response.status}`)
  const groups = await response.json()
  const index = groups.findIndex(({ id }) => id === groupId)
  return samples[index % samples.length] ?? []
}

export const useUnits = (groupId: string) => {
  return useQuery({
    queryKey: ['tenants', 'units', { groupId }],
    queryFn: () => getUnits(groupId),
  })
}
