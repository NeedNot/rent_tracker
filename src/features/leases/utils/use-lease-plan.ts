import { useState } from 'react'
import { isSameList } from '../../../utils/is-same'
import {
  hasChanges,
  laidOut,
  leaseFrom,
  toLeases,
  toPlan,
  type LeasePlan,
  type SavedLease,
} from '../types/lease-plan'

// the lease to begin with, or the month to begin a new one in
export type PlanStart = { leaseId: string } | { month: string } | null

const openPlan = (leases: SavedLease[], start: PlanStart) => {
  const plan = toPlan(leases)
  if (start && 'month' in start) {
    const { plan: withNew, key } = leaseFrom(plan, start.month)
    return { plan: withNew, selected: key }
  }
  const lease = plan.find(({ saved }) => saved?.id === start?.leaseId)
  return { plan, selected: lease?.key ?? null }
}

// the leases while they are edited, and which one is selected
export const useLeasePlan = (leases: SavedLease[], start: PlanStart) => {
  // as they were, also once the saved ones have arrived
  const [saved] = useState(leases)
  const [opened] = useState(() => openPlan(saved, start))
  const [{ plan, selected }, setEditor] = useState<{
    plan: LeasePlan
    selected: number | null
  }>(opened)
  const toSave = toLeases(plan)

  return {
    saved,
    plan,
    selected,
    change: (plan: LeasePlan, selected: number | null) =>
      setEditor({ plan, selected }),
    // oldest first, as they show
    shown: laidOut(plan),
    toSave,
    canSave: hasChanges(saved, toSave),
    // a new lease that Change rent began isn't a loss yet
    canLose: !isSameList(toSave, toLeases(opened.plan)),
  }
}
