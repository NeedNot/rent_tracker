import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { InferRequestType } from 'hono/client'
import client from '../../../lib/api'
import { ledgerKey } from '../../ledger/api/get-ledger'

type CreatePaymentInput = InferRequestType<
  typeof client.api.payments.$post
>['json']

const createPayment = async (input: CreatePaymentInput) => {
  const response = await client.api.payments.$post({ json: input })
  if (!response.ok) {
    throw new Error(`Failed to log payment: ${response.status}`)
  }
  return response.json()
}

export const useCreatePayment = (tenantId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createPayment,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['payments', { tenantId }] }),
        queryClient.invalidateQueries({ queryKey: ledgerKey(tenantId) }),
      ]),
  })
}
