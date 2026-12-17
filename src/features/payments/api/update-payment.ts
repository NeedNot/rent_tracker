import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { InferRequestType } from 'hono/client'
import client from '../../../lib/api'
import { ledgerKey } from '../../ledger/api/get-ledger'

type UpdatePaymentInput = InferRequestType<
  (typeof client.api.payments)[':id']['$patch']
>['json']

const updatePayment = async (id: string, input: UpdatePaymentInput) => {
  const response = await client.api.payments[':id'].$patch({
    param: { id },
    json: input,
  })
  if (!response.ok) {
    throw new Error(`Failed to update payment: ${response.status}`)
  }
  return response.json()
}

export const useUpdatePayment = (tenantId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...input }: UpdatePaymentInput & { id: string }) =>
      updatePayment(id, input),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ledgerKey(tenantId) }),
  })
}
