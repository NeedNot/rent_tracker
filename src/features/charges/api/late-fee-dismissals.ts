// STUB: see UI_STUBS.md
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

// forgotten when the page reloads
const dismissals = new Map<string, string[]>()

const getDismissedMonths = async (tenantId: string) =>
  dismissals.get(tenantId) ?? []

const dismissMonth = async (
  tenantId: string,
  { month, dismissed }: { month: string; dismissed: boolean },
) => {
  const others = (dismissals.get(tenantId) ?? []).filter((m) => m !== month)
  dismissals.set(tenantId, dismissed ? [...others, month] : others)
}

const dismissalsKey = (tenantId: string) => [
  'tenants',
  tenantId,
  'late-fee-dismissals',
]

// the months whose late fee was turned down
export const useDismissedLateFees = (tenantId: string) => {
  return useQuery({
    queryKey: dismissalsKey(tenantId),
    queryFn: () => getDismissedMonths(tenantId),
  })
}

export const useDismissLateFee = (tenantId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: { month: string; dismissed: boolean }) =>
      dismissMonth(tenantId, input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: dismissalsKey(tenantId) }),
  })
}
