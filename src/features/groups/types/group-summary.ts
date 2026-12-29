// one group's current month
export type GroupSummary = {
  groupId: string
  unitCount: number
  vacantCount: number
  rentCents: number
  collectedCents: number
  owedCents: number
  lateFeeCents: number
}

export type GroupWithSummary = Omit<GroupSummary, 'groupId'> & {
  id: string
  name: string
}

const empty = {
  unitCount: 0,
  vacantCount: 0,
  rentCents: 0,
  collectedCents: 0,
  owedCents: 0,
  lateFeeCents: 0,
}

// a group without a summary has nothing in it yet
export const joinSummaries = (
  groups: { id: string; name: string }[],
  summaries: GroupSummary[],
): GroupWithSummary[] => {
  const byGroup = new Map(
    summaries.map(({ groupId, ...summary }) => [groupId, summary]),
  )
  return groups.map(({ id, name }) => ({
    id,
    name,
    ...(byGroup.get(id) ?? empty),
  }))
}

type Totals = Pick<
  GroupSummary,
  'rentCents' | 'collectedCents' | 'owedCents' | 'lateFeeCents'
>

export const sumGroups = (groups: Totals[]) => {
  const total = (key: keyof Totals) =>
    groups.reduce((sum, group) => sum + group[key], 0)

  return {
    rentCents: total('rentCents'),
    collectedCents: total('collectedCents'),
    owedCents: total('owedCents'),
    lateFeeCents: total('lateFeeCents'),
  }
}
