import { useQueryClient } from '@tanstack/react-query'
import { useSave, type SaveFailure } from '../../../hooks/use-save'
import { invalidateLedger } from './get-ledger'

type LedgerSaveOptions<Data, Input> = SaveFailure & {
  mutationFn: (input: Input) => Promise<Data>
}

// for everything that changes a tenant's ledger
export const useLedgerSave = <Data, Input = void>(
  tenantId: string,
  options: LedgerSaveOptions<Data, Input>,
) => {
  const queryClient = useQueryClient()
  return useSave({
    ...options,
    onSuccess: () => invalidateLedger(queryClient, tenantId),
  })
}
