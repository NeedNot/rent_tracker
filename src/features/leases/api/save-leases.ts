// STUB: see UI_STUBS.md
import { useQueryClient } from '@tanstack/react-query'
import type { Lease } from '../../../../worker/api/schemas/leases'
import { useSave } from '../../../hooks/use-save'
import type { LeaseToSave } from '../types/lease-plan'
import { createLease } from './create-lease'
import { deleteLease } from './delete-lease'
import { getLeases, invalidateLeases } from './get-leases'
import { updateLease } from './update-lease'

const endOf = ({ lastDay }: { lastDay: string | null }) =>
  lastDay ?? '9999-12-31'

// The API saves one lease at a time and refuses two that overlap, also halfway. So what goes
// away goes first, and only then does the rest move into its place.
const replaceLeases = async (
  tenantId: string,
  current: Lease[],
  wanted: LeaseToSave[],
) => {
  // the API can only change a lease's dates; any other change makes it a new one
  const kept = wanted.flatMap((to) => {
    const from = current.find(({ id }) => id === to.id)
    return from &&
      from.rentCents === to.rentCents &&
      from.dueDay === to.dueDay &&
      from.firstDay <= endOf(to) &&
      to.firstDay <= endOf(from)
      ? [{ from, to }]
      : []
  })

  for (const { from, to } of kept)
    // saving its last day also keeps the API from moving it along with the next lease
    if (from.closedByLeaseId || endOf(to) < endOf(from))
      await updateLease(from.id, {
        lastDay: endOf(to) < endOf(from) ? to.lastDay : from.lastDay,
      })
  for (const lease of current)
    if (!kept.some(({ from }) => from === lease)) await deleteLease(lease.id)
  for (const { from, to } of kept)
    if (to.firstDay > from.firstDay)
      await updateLease(from.id, { firstDay: to.firstDay })

  for (const lease of wanted) {
    const old = kept.find(({ to }) => to === lease)?.from
    const { rentCents, dueDay, firstDay, lastDay } = lease
    if (!old)
      await createLease({ tenantId, rentCents, dueDay, firstDay, lastDay })
    else if (firstDay < old.firstDay || endOf(lease) > endOf(old))
      await updateLease(old.id, { firstDay, lastDay })
  }
}

const saveLeases = async (tenantId: string, leases: LeaseToSave[]) => {
  const before = await getLeases(tenantId)
  try {
    await replaceLeases(tenantId, before, leases)
  } catch (error) {
    // some of it may have been saved
    await getLeases(tenantId)
      .then((now) =>
        replaceLeases(
          tenantId,
          now,
          before.toSorted((a, b) => a.firstDay.localeCompare(b.firstDay)),
        ),
      )
      .catch(() => {})
    throw error
  }
}

// all of a tenant's leases at once, oldest first
export const useSaveLeases = (tenantId: string) => {
  const queryClient = useQueryClient()
  return useSave({
    mutationFn: (leases: LeaseToSave[]) => saveLeases(tenantId, leases),
    failure: {
      title: 'Your changes weren’t saved',
      reassurance: 'What you changed is still here.',
    },
    onSettled: () => invalidateLeases(queryClient, tenantId),
  })
}
