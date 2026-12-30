import { useMutation, useQueryClient } from '@tanstack/react-query'
import type { InferRequestType } from 'hono/client'
import client from '../../../lib/api'
import { invalidateLedger } from '../../ledger/api/get-ledger'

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
    // fail right away when offline, instead of waiting for a connection
    networkMode: 'always',
    onSuccess: () => invalidateLedger(queryClient, tenantId),
  })
}
