// STUB: see UI_STUBS.md
import { useQuery } from '@tanstack/react-query'
import client from '../../../lib/api'
import type { GroupSummary } from '../types/group-summary'

const samples: Omit<GroupSummary, 'groupId'>[] = [
  {
    unitCount: 8,
    vacantCount: 1,
    rentCents: 1065000,
    collectedCents: 800000,
    owedCents: 275000,
    lateFeeCents: 10000,
  },
  {
    unitCount: 6,
    vacantCount: 0,
    rentCents: 1140000,
    collectedCents: 1140000,
    owedCents: 0,
    lateFeeCents: 0,
  },
  {
    unitCount: 2,
    vacantCount: 0,
    rentCents: 370000,
    collectedCents: 185000,
    owedCents: 185000,
    lateFeeCents: 0,
  },
  {
    unitCount: 4,
    vacantCount: 0,
    rentCents: 520000,
    collectedCents: 470000,
    owedCents: 50000,
    lateFeeCents: 0,
  },
  {
    unitCount: 4,
    vacantCount: 1,
    rentCents: 54000,
    collectedCents: 54000,
    owedCents: 0,
    lateFeeCents: 0,
  },
]

// hands the sample numbers to the user's own groups, in order
const getGroupSummaries = async (): Promise<GroupSummary[]> => {
  const response = await client.api.groups.$get()
  if (!response.ok) {
    throw new Error(`Failed to fetch group summaries: ${response.status}`)
  }
  const groups = await response.json()
  return groups.map(({ id }, i) => ({
    groupId: id,
    ...samples[i % samples.length]!,
  }))
}

export const useGroupSummaries = () => {
  return useQuery({
    queryKey: ['groups', 'summaries'],
    queryFn: getGroupSummaries,
  })
}
