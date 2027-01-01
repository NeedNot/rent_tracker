import type { InferRequestType } from 'hono/client'
import client from '../../../lib/api'

type UpdateLeaseInput = InferRequestType<
  (typeof client.api.leases)[':id']['$patch']
>['json']

export const updateLease = async (id: string, input: UpdateLeaseInput) => {
  const response = await client.api.leases[':id'].$patch({
    param: { id },
    json: input,
  })
  if (!response.ok) {
    throw new Error(`Failed to update lease: ${response.status}`)
  }
}
