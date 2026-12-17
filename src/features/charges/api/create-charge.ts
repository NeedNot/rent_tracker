import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { InferRequestType } from 'hono/client'
import client from '../../../lib/api'
import { ledgerKey } from '../../ledger/api/get-ledger'

type CreateChargeInput = InferRequestType<
  typeof client.api.charges.$post
>['json']

const createCharge = async (input: CreateChargeInput) => {
  const response = await client.api.charges.$post({ json: input })
  if (!response.ok) {
    throw new Error(`Failed to add charge: ${response.status}`)
  }
  return response.json()
}

export const useCreateCharge = (tenantId: string) => {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createCharge,
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: ledgerKey(tenantId) }),
  })
}
